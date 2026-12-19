import { isSocketConnected, SocketSender } from '@/helpers/sockets'
import { game, message } from '@/proto/generated'
import useGameStore from '@/stores/gameStore'
import type { Player } from '@/stores/gameStore'
import { useLudoStore } from '@/stores/ludoStore'
import { useUserStore } from '@/stores/userStore'
import playSfx from '@/helpers/sfx'

const queuedTokenUpdates = new Map<string, number>()
let tokenFlushScheduled = false

function flushQueuedTokenUpdates() {
  tokenFlushScheduled = false
  if (queuedTokenUpdates.size === 0) return

  const ludoStore = useLudoStore.getState()
  for (const [tokenId, position] of queuedTokenUpdates) {
    ludoStore.changeTokenPosition(tokenId, position)
  }
  queuedTokenUpdates.clear()
}

function queueTokenPositionUpdate(tokenId: string, position: number) {
  queuedTokenUpdates.set(tokenId, position)
  if (tokenFlushScheduled) return

  tokenFlushScheduled = true
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(flushQueuedTokenUpdates)
    return
  }
  setTimeout(flushQueuedTokenUpdates, 16)
}

//RECEIVERS

function LudoMaster(msg: message.Message) {
  // Avoid main-thread stalls from frequent debug logging on low-end devices.
  if (import.meta.env.DEV) {
    console.log('LUDO LOG: ', msg)
  }

  if (msg.ludo?.actionType == 'WIN_RESPONSE') {
    const winnerUid = msg.ludo?.currentPlayer
    // diceValue is repurposed in WIN_RESPONSE to carry the total winner count.
    const winnerCount = msg.ludo?.diceValue ?? 1
    if (winnerUid) {
      let winnerPlayer: Player | undefined
      try {
        winnerPlayer = useGameStore.getState().getPlayerFromUid(winnerUid)
      } catch {
        winnerPlayer = undefined
      }
      if (winnerPlayer) {
        const currentWinners = useGameStore.getState().winners
        if (!currentWinners.some((w) => w.uid === winnerUid)) {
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
        // First win: ask the winner (or host if the winner is a bot).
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
    return
  }

  if (msg.ludo?.actionType == 'END_GAME_RESPONSE') {
    const pathParts = window.location.pathname.split('/')
    const gameId = pathParts[pathParts.length - 1]
    const gameName = useGameStore.getState().currentGame || 'ludo'
    window.location.href = `/result/${gameName}/${gameId}`
    return
  }

  if (msg.ludo?.actionType == 'MOVE_RESPONSE') {
    const tokenId = msg.ludo?.ludoToken?.tokenId
    const position = msg.ludo?.ludoToken?.position
    const currentPlayer = msg.ludo?.currentPlayer
    const diceValue = msg.ludo?.diceValue

    if (diceValue != null) {
      useLudoStore.getState().setDieValue(diceValue)
    }

    if (tokenId && position != null) {
      queueTokenPositionUpdate(tokenId, position)
    }

    if (msg.ludo?.killedTokens) {
      const killedTokens = msg.ludo?.killedTokens
      for (const tokenId of killedTokens) {
        queueTokenPositionUpdate(tokenId, -1)
      }
    }

    if (msg.ludo?.currentStage) {
      useLudoStore.getState().setCurrentStage(msg.ludo.currentStage)
    }

    // Deactivate token selection after a move is made
    useLudoStore.getState().setActivateTokenSelection(false)

    // Always update currentPlayer — currentPlayer is either the same player
    // (extra turn from rolling a 6 or kill bonus) or the next player.
    if (currentPlayer) {
      useGameStore.getState().setCurrentPlayerUid(currentPlayer)
    }
  }

  if (msg.ludo?.actionType == 'DICE_RESPONSE') {
    const dieValue = msg.ludo?.diceValue
    const msgCurrentPlayer = msg.ludo?.currentPlayer
    const myId = useUserStore.getState().user?.id

    if (dieValue != null) {
      useLudoStore.getState().setDieValue(dieValue)
      // Only trigger the visual roll when we receive an actual roll (DICE_RESPONSE), not on turn change / restore
      useLudoStore.getState().setTriggerDiceAnimation(dieValue)
      playSfx('dice')
    }

    if (msg.ludo?.currentStage) {
      useLudoStore.getState().setCurrentStage(msg.ludo.currentStage)
    }

    const currentStage = msg.ludo?.currentStage || useLudoStore.getState().currentStage

    // Always clear token selection first
    useLudoStore.getState().setActivateTokenSelection(false)

    if (msgCurrentPlayer && msgCurrentPlayer === myId && currentStage === 'MOVE') {
      // It's our turn and the server says we must MOVE
      useLudoStore.getState().setActivateTokenSelection(true)
    } else if (dieValue != null) {
      // Someone else rolled (or our roll resulted in a turn skip)
      useLudoStore.getState().setOtherDice(dieValue)
      // Clear isRolling so the dice button doesn't stay stuck disabled
      useLudoStore.getState().setIsRolling(false)
    }

    if (msg.ludo.ludoToken) {
      const tokenId = msg.ludo.ludoToken.tokenId
      const position = msg.ludo.ludoToken.position
      if (tokenId && position != null) {
        queueTokenPositionUpdate(tokenId, position)
      }
    }

    if (msgCurrentPlayer) {
      useGameStore.getState().setCurrentPlayerUid(msgCurrentPlayer)
    }
  }

  if (msg.ludo?.actionType == 'END_TURN_RESPONSE') {
    const currentPlayer = msg.ludo.currentPlayer

    // Always reset to ROLL stage on an end-turn (the backend now always sends it).
    // Fallback to 'ROLL' ensures the next player's dice button is never stuck disabled
    // even if the message somehow arrives without a stage (e.g. old server build).
    const nextStage = msg.ludo.currentStage || 'ROLL'
    useLudoStore.getState().setCurrentStage(nextStage)

    // Clear rolling state so the dice button is re-enabled for the next player
    useLudoStore.getState().setIsRolling(false)

    // Deactivate token selection when turn ends
    useLudoStore.getState().setActivateTokenSelection(false)

    if (currentPlayer) {
      useGameStore.getState().setCurrentPlayerUid(currentPlayer)
    }
  }

  if (msg.ludo?.actionType == 'MULTITOKEN_RESPONSE') {
    const multiToken = msg.ludo.multiToken
    multiToken?.forEach((token) => {
      if (token.tokenId && token.position != null) {
        queueTokenPositionUpdate(token.tokenId, token.position)
      }
    })

    // Three sixes = turn revoked → clear selection
    if (msg.ludo.currentStage) {
      useLudoStore.getState().setCurrentStage(msg.ludo.currentStage)
    }
    useLudoStore.getState().setActivateTokenSelection(false)

    const currentPlayer = msg.ludo.currentPlayer
    if (currentPlayer) {
      useGameStore.getState().setCurrentPlayerUid(currentPlayer)
    }
  }
}

//SENDERS

function PositionUpdate(tokenId: string) {
  const ludoMessage = game.Ludo.create({
    actionType: 'POSITION_UPDATE_REQUEST',
    ludoToken: {
      tokenId: tokenId,
    },
  })

  const msg = message.Message.create({
    ludo: ludoMessage,
  })

  SocketSender(msg)
}

function DieUpdate(dieValue: number): Promise<boolean> {
  if (!isSocketConnected()) {
    console.warn('Cannot send dice update: socket not connected')
    return Promise.resolve(false)
  }
  const ludoMessage = game.Ludo.create({
    actionType: 'DICE_REQUEST',
    diceValue: dieValue,
  })

  const msg = message.Message.create({
    ludo: ludoMessage,
  })

  return SocketSender(msg)
}

function LudoEndGameRequest() {
  const ludoMessage = game.Ludo.create({
    actionType: 'END_GAME_REQUEST',
  })
  const msg = message.Message.create({
    ludo: ludoMessage,
  })
  SocketSender(msg)
}

function LudoContinuePlayingRequest() {
  const ludoMessage = game.Ludo.create({
    actionType: 'CONTINUE_PLAYING_REQUEST',
  })
  const msg = message.Message.create({
    ludo: ludoMessage,
  })
  SocketSender(msg)
}

export { DieUpdate, LudoMaster, PositionUpdate, LudoEndGameRequest, LudoContinuePlayingRequest }
