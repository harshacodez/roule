import type { UnoCardProps } from '@/components/boards/board-components/uno/unoCard'
import { cardParser } from '@/helpers/cardParser'
import { SocketSender } from '@/helpers/sockets'
import { game, message } from '@/proto/generated'
import useGameStore from '@/stores/gameStore'
import { useUnoStore } from '@/stores/unoStore'

import { useUserStore } from '@/stores/userStore'
import { toast } from 'sonner'
import playSfx from '@/helpers/sfx'

export function UnoMaster(msg: message.Message) {
  const action = msg.uno?.actionType

  if (msg.uno?.unoWin) {
    const winnerUid = msg.uno.unoWin.playerUid
    // winnerList.length tells us how many players have finished so far.
    const winnerCount = msg.uno.unoWin.winnerList?.length ?? 1
    if (winnerUid) {
      let winnerPlayer
      try {
        winnerPlayer = useGameStore.getState().getPlayerFromUid(winnerUid)
      } catch {
        winnerPlayer = undefined
      }
      if (winnerPlayer) {
        const currentWinners = useGameStore.getState().winners
        if (!currentWinners.some(w => w.uid === winnerUid)) {
          useGameStore.getState().setWinners([...currentWinners, winnerPlayer])
        }
      }
      const winnerIsBot = winnerPlayer?.isBot === true
      const user = useUserStore.getState().user
      const myUid = user?.uid ?? user?.id
      const myId = user?.id
      const host = useGameStore.getState().host
      const isWinner = myUid === winnerUid || myId === winnerUid
      const isHost = myUid === host || myId === host

      if (winnerCount === 1) {
        // First win: ask the winner (or host if winner is a bot).
        const shouldShowModal = (winnerIsBot && isHost) || (!winnerIsBot && isWinner)
        if (shouldShowModal) {
          useGameStore.getState().setWinPromptWinnerCount(1)
          useGameStore.getState().setShowWinModal(true)
        }
      } else {
        // Subsequent win: ask the host to continue or end.
        if (isHost) {
          useGameStore.getState().setWinPromptWinnerCount(winnerCount)
          useGameStore.getState().setShowWinModal(true)
        }
      }
    }
  }

  if (msg.uno?.rotationRequired != null) {
    useUnoStore.getState().setClockWise(msg.uno.rotationRequired)
  }

  if (msg.gameInfo?.showColorGrid != null) {
    useUnoStore.getState().setShowColorGrid(msg.gameInfo.showColorGrid)
    if (msg.gameInfo.showColorGrid) {
      useUnoStore.getState().setOpenColorGrid(true)
    }
  }

  if (action && action == 'PLAY_CARD_RESPONSE') {
    if (msg.uno?.currentColor) {
      useUnoStore.getState().setCurrentColor(msg.uno?.currentColor)
    }

    if (msg.uno?.aggregate != null) {
      useUnoStore.getState().setAggregate(msg.uno?.aggregate)
    }

    // Clear pending play on success (our play was accepted)
    const playedByUid = msg.uno?.playerUid
    const userId = useUserStore.getState().user.id
    if (playedByUid === userId) {
      useUnoStore.getState().setPendingPlayCard(null)
    }

    if (msg.uno?.playedCard) {
      playSfx('uno_play_card')
      const parsedCard = cardParser(msg.uno?.playedCard) as UnoCardProps
      const playerWhoPlayed = msg.uno?.playerUid
      const userId = useUserStore.getState().user.id

      // When an opponent (or bot) plays, trigger fly-from-hand animation
      if (playerWhoPlayed && playerWhoPlayed !== userId) {
        useUnoStore.getState().setLastPlayedCardEvent({
          playerId: playerWhoPlayed,
          card: parsedCard,
          timestamp: Date.now(),
        })
      }

      useUnoStore
        .getState()
        .setDiscardPile([
          ...useUnoStore.getState().discardPile,
          parsedCard,
        ])
      if (playerWhoPlayed) {
        useUnoStore.getState().setTopCardDeckThemeForPlayer(playerWhoPlayed)
      }

      // Only open color grid if the color wasn't already chosen (bot already picks color server-side)
      if (checkColorCard(msg.uno?.playedCard!) && !msg.uno?.currentColor) {
        useUnoStore.getState().setShowColorGrid(true)
        useUnoStore.getState().setOpenColorGrid(true)
      }
    }

    // Decrement hand count for the player who played the card (for other players / bots)
    const playerUidForHandCount = msg.uno?.playerUid
    if (playerUidForHandCount && playerUidForHandCount !== useUserStore.getState().user.id) {
      const otherPlayer = useUnoStore.getState().otherPlayers.find(p => p.playerId === playerUidForHandCount)
      if (otherPlayer) {
        useUnoStore.getState().setOtherPlayerHandLength(playerUidForHandCount, Math.max(0, otherPlayer.handLength - 1))
      }
    }

  }
  // Show "X said Uno!" whenever server tells us someone said UNO (play or SAY_UNO_RESPONSE).
  const saidUnoUid = msg.uno?.saidUnoPlayerUid
  if (saidUnoUid) {
    const saidUnoPlayer = useGameStore.getState().getPlayerFromUid(saidUnoUid)
    const name = saidUnoPlayer?.name ?? 'Someone'
    toast.success(`${name}: Final call!`)
    // Mark this player as having said UNO so the UI can show a badge/tooltip
    useUnoStore.getState().setSaidUnoForPlayer(saidUnoUid, true)
  }
  if (action && action == 'END_TURN_RESPONSE') {
    const lastPlayedPlayer = useGameStore.getState().currentPlayerUid
    useUnoStore.getState().setLastPlayedPlayer(lastPlayedPlayer!)
    const nextPlayer = msg.uno?.nextPlayer
    if (nextPlayer) {
      useGameStore.getState().setCurrentPlayerUid(nextPlayer)
    }
  }
  if (action && action == 'COLOR_CHANGE_RESPONSE') {
    const color = msg.uno?.currentColor
    if (color) {
      useUnoStore.getState().setCurrentColor(color)
    }
    useUnoStore.getState().setShowColorGrid(false)
    useUnoStore.getState().setOpenColorGrid(false)
  }

  if (action && action == 'CARD_DRAW_RESPONSE') {
    const drawnCards = msg.uno?.cardDraw?.drawnCards
    const playerId = msg.uno?.cardDraw?.playerId
    const noOfCards = msg.uno?.cardDraw?.noOfCards

    if (msg.uno?.aggregate != null) {
      useUnoStore.getState().setAggregate(msg.uno?.aggregate)
    }

    if (playerId != "") {
      useUnoStore.getState().setLastDrawnPlayer(playerId!)
    }

    if (playerId) {
      const cardIds = drawnCards ?? []
      // Use actual drawn count for sound (noOfCards from backend = number of cards drawn)
      const drawnCount = cardIds.length > 0 ? cardIds.length : (noOfCards ?? 1)
      if (drawnCount === 1) {
        playSfx('uno_single_card_draw')
      } else {
        playSfx('uno_multiple_cards_draw')
      }

      cardIds.forEach((id) => {
        if (id) useUnoStore.getState().addAnimatingCardId(id)
      })
      let noOfCardsDrawn: number | undefined
      if (playerId !== useUserStore.getState().user.id && noOfCards != null) {
        const prev = useUnoStore.getState().otherPlayers.find((p) => p.playerId === playerId)?.handLength ?? 0
        noOfCardsDrawn = Math.max(1, (noOfCards as number) - prev)
      }
      useUnoStore.getState().setLastDrawEvent({
        playerId,
        timestamp: Date.now(),
        cardIds: cardIds.length > 0 ? cardIds : undefined,
        noOfCards: noOfCards ?? (cardIds.length || 1),
        noOfCardsDrawn,
      })
    }

    if (drawnCards && playerId) {
      if (msg.uno?.aggregate != null) {
        useUnoStore.getState().setAggregate(msg.uno?.aggregate)
      }

      if (playerId == useUserStore.getState().user.id) {
        useUnoStore
          .getState()
          .setHand([
            ...useUnoStore.getState().hand,
            ...drawnCards.map((card) => cardParser(card) as UnoCardProps),
          ])
      } else {
        // noOfCards is number of cards drawn; update other player's hand length (previous + drawn)
        if (noOfCards != null) {
          const prev = useUnoStore.getState().otherPlayers.find((p) => p.playerId === playerId)?.handLength ?? 0
          useUnoStore.getState().setOtherPlayerHandLength(playerId, prev + noOfCards)
        }
      }
    } else if (playerId && noOfCards != null) {
      const prev = useUnoStore.getState().otherPlayers.find((p) => p.playerId === playerId)?.handLength ?? 0
      useUnoStore.getState().setOtherPlayerHandLength(playerId, prev + noOfCards)
    }

    // If a player ends up with more than 1 card in hand after a draw,
    // they should no longer be marked as having said UNO.
    if (playerId && noOfCards && noOfCards > 1) {
      useUnoStore.getState().setSaidUnoForPlayer(playerId, false)
    }
  }

  if (msg.uno?.nextPlayer && action !== 'END_TURN_RESPONSE') {
    const currentPlayerUid = useGameStore.getState().currentPlayerUid
    useUnoStore.getState().setLastPlayedPlayer(currentPlayerUid!)
    useGameStore.getState().setCurrentPlayerUid(msg.uno?.nextPlayer)
  }

  if (action && action == 'CAUGHT_PLAYER_RESPONSE') {
    const drawnCards = msg.uno?.cardDraw?.drawnCards
    const playerId = msg.uno?.cardDraw?.playerId
    const noOfCards = msg.uno?.cardDraw?.noOfCards ?? (drawnCards?.length || 1)
    
    if (noOfCards === 1) {
      playSfx('uno_single_card_draw')
    } else {
      playSfx('uno_multiple_cards_draw')
    }

    if (drawnCards) {
      useUnoStore.getState().addCardsToHand(
        drawnCards.map((card) => cardParser(card) as UnoCardProps),
        playerId!
      )
    }

    if (msg.uno?.cardDraw?.noOfCards) {
      useUnoStore.getState().setOtherPlayerHandLength(playerId!, msg.uno?.cardDraw?.noOfCards)
    }

    if (msg.uno?.cardDraw?.penalty) {
      const player = useGameStore.getState().getPlayerFromUid(playerId!)
      if (player) {
        useUnoStore.getState().setCaughtPlayerName(player.name)
      }
    }

    // Once a player is caught for not saying UNO, clear their UNO badge.
    if (playerId) {
      useUnoStore.getState().setSaidUnoForPlayer(playerId, false)
    }
  }

  if (action && action == 'CAUGHT_PLAYER') {
    const drawnCards = msg.uno?.cardDraw?.drawnCards
    const playerId = msg.uno?.cardDraw?.playerId
    const noOfCards = drawnCards?.length || 1
    
    if (noOfCards === 1) {
      playSfx('uno_single_card_draw')
    } else {
      playSfx('uno_multiple_cards_draw')
    }

    if (drawnCards) {
      useUnoStore.getState().addCardsToHand(
        drawnCards.map((card) => cardParser(card) as UnoCardProps),
        playerId!
      )

      useUnoStore
        .getState()
        .setHand([
          ...useUnoStore.getState().hand,
          ...drawnCards.map((card) => cardParser(card) as UnoCardProps),
        ])
    }

    // Also trigger the "Caught" modal for the player themselves
    useUnoStore.getState().setCaughtPlayerName("You")

    // Clear UNO badge for the caught player on their own client as well.
    if (playerId) {
      useUnoStore.getState().setSaidUnoForPlayer(playerId, false)
    }
  }

  if (action && action == "END_GAME_RESPONSE") {
    const gameId = history.location.pathname.split('/').pop()
    if (gameId) {
      history.push(`/result/crazy-8s/${gameId}`)
    }
  }

  if (msg.uno?.aggregate != null && msg.uno.aggregate < 2) {
    useUnoStore.getState().setAggregate(msg.uno.aggregate)
  }
}

//SENDERS

//SENDERS
import history from '@/history'

export function UnoPlayCardSender(playedCard: string, playerUid: string, color?: string) {
  const unoMessage = game.Uno.create({
    actionType: 'PLAY_CARD_REQUEST',
    playedCard: playedCard,
    playerUid: playerUid,
    currentColor: color,
  })

  const msg = message.Message.create({
    uno: unoMessage,
  })

  SocketSender(msg)
}

export function UnoEndTurnSender() {
  const unoMessage = game.Uno.create({
    actionType: 'END_TURN_REQUEST',
  })

  const msg = message.Message.create({
    uno: unoMessage,
  })

  SocketSender(msg)
}

export function UnoDrawCardSender() {
  const unoMessage = game.Uno.create({
    actionType: 'DRAW_CARD_REQUEST',
  })

  const msg = message.Message.create({
    uno: unoMessage,
  })

  SocketSender(msg)
}

export function UnoColorSender(color: string) {
  const unoMessage = game.Uno.create({
    actionType: 'COLOR_REQUEST',
    currentColor: color,
  })

  const msg = message.Message.create({
    uno: unoMessage,
  })

  SocketSender(msg)
}

export function SayUnoRequest() {
  const unoMessage = game.Uno.create({
    actionType: "SAY_UNO_REQUEST"
  })

  const msg = message.Message.create({
    uno: unoMessage,
  })

  SocketSender(msg);
}

export function ForgotToSayUnoRequest() {
  const unoMessage = game.Uno.create({
    actionType: "FORGOT_TO_SAY_UNO_REQUEST"
  })

  const msg = message.Message.create({
    uno: unoMessage,
  })

  SocketSender(msg)
}

export function EndGameRequest() {
  const unoMessage = game.Uno.create({
    actionType: "END_GAME_REQUEST"
  })

  const msg = message.Message.create({
    uno: unoMessage,
  })

  SocketSender(msg)
}

export function UnoContinePlayingRequest() {
  const unoMessage = game.Uno.create({
    actionType: 'CONTINUE_PLAYING_REQUEST',
  })
  const msg = message.Message.create({
    uno: unoMessage,
  })
  SocketSender(msg)
}

function checkColorCard(cardName: string): boolean {
  if ((cardName.includes("13") || cardName.includes("11")) && cardName.length == 4) {
    return true
  }
  return false
}