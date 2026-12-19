import history from '@/history'
import { apiSlugToUrlSlug } from '@/constants/gameSlugs'
import { game } from '@/proto/generated'
import useGameStore, { type Player } from '@/stores/gameStore'
import { useUserStore } from '@/stores/userStore'
import { useStarterStore } from '@/stores/starterStore'
import { useLudoStore } from '@/stores/ludoStore'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { SendCustomization } from '@/helpers/sockets'
import { toast } from 'sonner'

export async function GameInfoHandler(msg: game.IGameInfo, gameId: string) {
  if (msg.messageType === 'JOIN_GAME_RESPONSE') {
    // Update host if provided
    if (msg.host) {
      useGameStore.getState().setHost(msg.host)
    }

    // Use the complete players list from the backend as the authoritative source
    // This eliminates any potential race conditions or duplicate player issues
    if (msg.players && msg.players.length > 0) {
      const backendPlayers: Player[] = msg.players.map((player, index) => ({
        name: player.name ?? '',
        color: player.color ?? '',
        image: player.image ?? '',
        uid: player.uid ?? '',
        id: index.toString(),
        score: player.score ?? 0,
        round: player.round ?? 0,
        isOnline: player.isOnline ?? true,
        isBankrupt: player.isBankrupt ?? false,
        isKicked: player.isKicked ?? false,
        isBot: player.isBot ?? false,
        token: player.token || 'pawn',
        deck: player.deck || undefined,
      }))

      useGameStore.getState().setPlayers(backendPlayers)

      // Always sync the current user's color/token from the authoritative backend list
      // This handles: initial join color override, other players joining triggering a full refresh, etc.
      const currentUserUid = useUserStore.getState().user?.id
      if (currentUserUid) {
        const myPlayer = backendPlayers.find(p => p.uid === currentUserUid)
        if (myPlayer) {
          const currentColor = useUserStore.getState().user?.userColor
          const currentToken = useStarterStore.getState().token

          // Sync color if backend disagrees with local state
          if (myPlayer.color && myPlayer.color !== currentColor) {
            useUserStore.getState().setUserColor(myPlayer.color)
            useStarterStore.getState().setColor(myPlayer.color)
            localStorage.setItem('userColor', myPlayer.color)
          }
          // Sync token if backend disagrees with local state
          if (myPlayer.token && myPlayer.token !== currentToken) {
            useStarterStore.getState().setToken(myPlayer.token)
          }
          // Sync deck from backend to store (for Uno)
          if (myPlayer.deck) {
            useStarterStore.getState().setDeck(myPlayer.deck)
          }
        }
      }
      // For Uno: push our saved deck to backend if we have one (so host/others see our choice)
      if (useStarterStore.getState().gameType === 'uno') {
        const deck = useStarterStore.getState().deck
        if (deck) {
          SendCustomization({ deck })
        }
      }
    }
  } else if (msg.messageType === 'START_GAME_RESPONSE') {
    if (msg.currentPlayer != null) {
      useGameStore.getState().setCurrentPlayerUid(msg.currentPlayer)
    }
    if (msg.theme) {
      useLudoStore.getState().setTheme(msg.theme)
    }
    if (msg.monopolyBoardTheme) {
      useMonopolyStore.getState().setTheme(msg.monopolyBoardTheme)
    }
    // Sync players (with token + color) so PlayerInfo and board show correct token styles
    if (msg.players && msg.players.length > 0) {
      const backendPlayers: Player[] = msg.players.map((player, index) => ({
        name: player.name ?? '',
        color: player.color ?? '',
        image: player.image ?? '',
        uid: player.uid ?? '',
        id: index.toString(),
        score: player.score ?? 0,
        round: player.round ?? 0,
        isOnline: player.isOnline ?? true,
        isBankrupt: player.isBankrupt ?? false,
        isKicked: player.isKicked ?? false,
        isBot: player.isBot ?? false,
        token: player.token || 'pawn',
        deck: player.deck || undefined,
      }))
      useGameStore.getState().setPlayers(backendPlayers)
      const currentUserUid = useUserStore.getState().user?.id
      if (currentUserUid) {
        const myPlayer = backendPlayers.find(p => p.uid === currentUserUid)
        if (myPlayer) {
          if (myPlayer.color) {
            useUserStore.getState().setUserColor(myPlayer.color)
            useStarterStore.getState().setColor(myPlayer.color)
            localStorage.setItem('userColor', myPlayer.color)
          }
          if (myPlayer.token) {
            useStarterStore.getState().setToken(myPlayer.token)
          }
          if (myPlayer.deck) useStarterStore.getState().setDeck(myPlayer.deck)
        }
      }
    }
    // Persist Monopoly host settings from the proto so all players (not just host) have them
    if (msg.gameType === 'monopoly') {
      if (msg.mortgage != null) useMonopolyStore.getState().setMortgageEnabled(msg.mortgage)
      if (msg.auction != null) useMonopolyStore.getState().setAuctionEnabled(msg.auction)
      if (msg.evenBuild != null) useMonopolyStore.getState().setEvenBuildEnabled(msg.evenBuild)
      if (msg.holidayCash != null) useMonopolyStore.getState().setVacationCashEnabled(msg.holidayCash)
      if (msg.money != null) useGameStore.getState().setStartMoney(msg.money)
    }
    history.push(`/game/${apiSlugToUrlSlug(msg.gameType ?? undefined)}/${gameId}`)
  } else if (msg.messageType === 'GAME_OVER') {
    history.push(`/result/${apiSlugToUrlSlug(msg.gameType ?? undefined)}/${gameId}`)
  } else if (msg.messageType === 'GAME_DELETED_RESPONSE') {
    // Handle game deletion - host left/disconnected before game started
    console.log(`[GameInfo] Game deleted: ${msg.gameId || gameId}`)
    toast.error('The host left the game. The lobby has been closed.')

    // Clear game state
    useGameStore.getState().setPlayers([])
    useGameStore.getState().setHost('')

    // Redirect all players to home
    history.push('/')
  } else if (msg.messageType === 'DISCONNECT_RESPONSE') {
    // Handle player disconnect - update the player's online status to false
    const disconnectedUid = msg.disconnectedPlayer
    if (disconnectedUid) {
      console.log(`[GameInfo] Player disconnected: ${disconnectedUid}`)
      useGameStore.getState().setPlayerDisconnect(disconnectedUid)
    }
    
    // Update host if changed (e.g. if host disconnected)
    if (msg.host) {
      useGameStore.getState().setHost(msg.host)
    }
  } else if (msg.messageType === 'RECONNECT_RESPONSE') {
    // Handle player reconnect - update the player's online status to true
    const reconnectedUid = msg.reconnectedPlayer
    if (reconnectedUid) {
      console.log(`[GameInfo] Player reconnected: ${reconnectedUid}`)
      useGameStore.getState().setPlayerReconnect(reconnectedUid)
    }
    // Update host if host changed during reconnect (e.g. old host was offline and reconnecting player becomes host)
    if (msg.host) {
      useGameStore.getState().setHost(msg.host)
    }
  } else if (msg.messageType === 'KICK_PLAYER_RESPONSE' || msg.messageType === 'LEAVE_LOBBY_RESPONSE') {
    // Handle player being kicked or leaving the lobby
    const removedUid = msg.disconnectedPlayer
    const currentUser = useUserStore.getState().user

    // Update the players list with the new list from the backend
    if (msg.players && msg.players.length >= 0) {
      const backendPlayers: Player[] = msg.players.map((player, index) => ({
        name: player.name ?? '',
        color: player.color ?? '',
        image: player.image ?? '',
        uid: player.uid ?? '',
        id: index.toString(),
        score: player.score ?? 0,
        round: player.round ?? 0,
        isOnline: player.isOnline ?? true,
        isBankrupt: player.isBankrupt ?? false,
        isKicked: player.isKicked ?? false,
        isBot: player.isBot ?? false,
        token: player.token || 'pawn',
        deck: player.deck || undefined,
      }))

      useGameStore.getState().setPlayers(backendPlayers)

      // Sync current user's color/token if backend changed them
      const currentUserUid = useUserStore.getState().user?.id
      if (currentUserUid) {
        const myPlayer = backendPlayers.find(p => p.uid === currentUserUid)
        if (myPlayer) {
          if (myPlayer.color && myPlayer.color !== useUserStore.getState().user?.userColor) {
            useUserStore.getState().setUserColor(myPlayer.color)
            useStarterStore.getState().setColor(myPlayer.color)
            localStorage.setItem('userColor', myPlayer.color)
          }
          if (myPlayer.token && myPlayer.token !== useStarterStore.getState().token) {
            useStarterStore.getState().setToken(myPlayer.token)
          }
        }
      }
    }

    // Update host if changed
    if (msg.host) {
      useGameStore.getState().setHost(msg.host)
    }

    // If the current user was kicked, redirect them to home
    if (removedUid === currentUser?.id) {
      if (msg.messageType === 'KICK_PLAYER_RESPONSE') {
        toast.error('You have been kicked from the lobby')
      }
      history.push('/')
    } else if (removedUid) {
      // Show toast for other players
      const removedPlayer = useGameStore.getState().players.find(p => p.uid === removedUid)
      if (msg.messageType === 'KICK_PLAYER_RESPONSE') {
        toast.info(`${removedPlayer?.name || 'A player'} was kicked from the lobby`)
      } else {
        toast.info(`${removedPlayer?.name || 'A player'} left the lobby`)
      }
    }
  } else if (msg.messageType === 'BOT_JOIN_RESPONSE') {
    // Handle bot joining the game
    const botPlayer = msg.joinedPlayer
    if (botPlayer) {
      useGameStore.getState().setPlayers([...useGameStore.getState().players, {
        name: botPlayer.name ?? '',
        color: botPlayer.color ?? '',
        image: botPlayer.image ?? '',
        uid: botPlayer.uid ?? '',
        score: botPlayer.score ?? 0,
        isBot: true,
        token: botPlayer.token || 'pawn',
      }])
    }

    // Update host if provided
    if (msg.host) {
      useGameStore.getState().setHost(msg.host)
    }
  }
}
