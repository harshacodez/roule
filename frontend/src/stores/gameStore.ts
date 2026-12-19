import { create } from 'zustand'
import { useMonopolyStore } from './monopolyStore'
import { useUserStore } from './userStore'
import playSfx, { isGameAudioUnlocked } from '@/helpers/sfx'

// Stable empty array for getters used as selectors — avoids useSyncExternalStore "getSnapshot should be cached" infinite loop
const EMPTY_OWNS: number[] = []

export interface Player {
  name: string
  money?: number
  color: string
  image?: string
  id?: string
  ready?: boolean
  uid: string
  status?: string
  score?: number | 0
  round?: number
  position?: number
  owns?: number[]
  isBot?: boolean
  isOnline?: boolean | true
  isBankrupt?: boolean | false
  isKicked?: boolean | false
  token?: string
  /** Uno deck/theme id (for Uno only) */
  deck?: string
}


interface StartError {
  message: string
  title: string
  code: number
}

interface ChatMessage {
  id: string
  uid: string
  name: string
  contents: string
}


interface GameStoreProps {
  players: Player[]
  setPlayers: (players: Player[]) => void
  turn: number
  setTurn: (turn: number) => void
  currentPlayer: string | null
  turnTick: number // increments whenever current player changes
  setCurrentPlayer: (playerId: string) => void
  getPlayerMoney: (playerId: string) => number
  getNameFromId: (playerId: string) => string
  startError: StartError | null
  setStartError: (error: StartError | null) => void
  startMoney: number
  setStartMoney: (money: number) => void
  host: string
  owns: number[]
  setHost: (host: string) => void
  currentGame: string
  setCurrentGame: (game: string) => void
  chatMessages: ChatMessage[]
  setChatMessages: (messages: ChatMessage[]) => void
  actionType: string
  setActionType: (action: string) => void
  getPlayerFromUid: (uid: string) => Player
  currentPlayerUid: string | null
  setCurrentPlayerUid: (uid: string) => void
  getIdFromUid: (uid: string) => string
  addPropertyToPlayer: (playerId: string, position: number) => void
  getPlayerProperties: (playerId: string) => number[]

  setPlayerOwns: (playerId: string, owns: number[]) => void
  setPlayerMoney: (playerId: string, money: number) => void
  getUidFromId: (id: string) => string
  setPlayerPosition: (playerId: string, position: number) => void
  getPlayer: (playerId: string) => Player
  calculateRepairs: (playerId: string) => number
  getOwnsItAll: (position: number) => boolean
  setPlayerDisconnect: (playerId: string) => void
  setPlayerReconnect: (playerId: string) => void
  dice: string
  setDice: (dice: string) => void
  setPlayerBankrupt: (playerId: string) => void
  connectionStatus: 'connected' | 'reconnecting' | 'disconnected'
  setConnectionStatus: (status: 'connected' | 'reconnecting' | 'disconnected') => void
  kickVotes: Record<string, number>
  kickTimerEnd: number | null
  kickCooldownEnd: number | null
  getOnlinePlayerCount: () => number
  setPlayerKicked: (playerId: string) => void
  clearKickVotes: (playerId: string) => void
  updateKickVote: (playerUid: string, count: number) => void
  startKickTimer: () => void
  clearKickTimer: () => void
  startKickCooldown: () => void
  clearKickCooldown: () => void
  gameMode?: 'online' | 'bot'
  setGameMode: (mode: 'online' | 'bot') => void
  showWinModal: boolean
  setShowWinModal: (show: boolean) => void
  showKickedModal: boolean
  setShowKickedModal: (show: boolean) => void
  winners: Player[]
  setWinners: (winners: Player[]) => void
  /** Number of winners when the win modal was triggered (ludo only). 1 = first win prompt to winner, >1 = subsequent win prompt to host. */
  winPromptWinnerCount: number
  setWinPromptWinnerCount: (count: number) => void
}

const useGameStore = create<GameStoreProps>((set, get) => ({
  players: [],
  winners: [],
  setWinners: (winners: Player[]) => set({ winners }),
  gameMode: 'online',
  setGameMode: (mode) => set({ gameMode: mode }),
  setPlayers: (players: Player[]) => set({ players }),
  turn: 0,
  setTurn: (turn: number) => set({ turn }),
  currentPlayer: null,
  turnTick: 0,
  owns: [],
  setCurrentPlayer: (playerId: string) => {
    const prev = get().currentPlayer
    if (prev !== playerId) {
      if (playerId === useUserStore.getState().user?.id && isGameAudioUnlocked()) {
        playSfx('your_turn')
      }
      set({ currentPlayer: playerId, turnTick: get().turnTick + 1 })
    }
  },
  getPlayerMoney: (playerId: string) => {
    const player = get().players.find((p) => p.id === playerId)
    return player ? player.money || 0 : 0
  },
  getNameFromId: (playerId: string) => {
    if (!playerId) return ''
    for (const player of get().players) {
      if (player.id === playerId) {
        return player.name
      }
    }
    return ''
  },
  host: '',
  setHost: (host: string) => set({ host }),
  startError: null,
  setStartError: (error: StartError | null) => set({ startError: error }),
  currentGame: '',
  setCurrentGame: (game: string) => set({ currentGame: game }),
  chatMessages: [],
  setChatMessages: (messages: ChatMessage[]) => set({ chatMessages: messages }),
  actionType: '',
  setActionType: (action: string) => set({ actionType: action }),
  getPlayerFromUid: (uid: string) => {
    for (const player of get().players) {
      if (player.uid == uid) {
        return player
      }
    }
    throw new Error(`Player with uid ${uid} not found`)
  },
  currentPlayerUid: null,
  setCurrentPlayerUid: (uid: string) => {
    const prev = get().currentPlayerUid
    if (prev !== uid) {
      if (uid === useUserStore.getState().user?.id && isGameAudioUnlocked()) {
        playSfx('your_turn')
      }
    }
    set({ currentPlayerUid: uid, kickVotes: {}, kickTimerEnd: null, kickCooldownEnd: null })
  },
  getIdFromUid: (uid: string) => {
    const playerIndex = get().players.findIndex((p) => p.uid === uid)
    return playerIndex.toString()
  },

  addPropertyToPlayer: (playerId: string, position: number) => {
    set((state) => {
      // Find by UID first, fall back to ID
      const playerIndex = state.players.findIndex((p) => p.uid === playerId || p.id === playerId)
      if (playerIndex > -1) {
        const newPlayers = [...state.players]
        const updatedPlayer = {
          ...newPlayers[playerIndex],
          owns: [...(newPlayers[playerIndex]?.owns || []), position],
        }
        newPlayers[playerIndex] = updatedPlayer
        return { players: newPlayers }
      }
      return {}
    })
  },
  getPlayerProperties: (playerId: string) => {
    const player = get().players.find((p) => p.uid === playerId)
    return player?.owns ?? EMPTY_OWNS
  },

  setPlayerOwns: (playerId: string, owns: number[]) => {
    set({
      players: get().players.map((p) => (p.uid === playerId ? { ...p, owns } : p)),
    })
  },
  setPlayerMoney: (playerId: string, money: number) =>
    set({
      players: get().players.map((p) => (p.uid === playerId ? { ...p, money } : p)),
    }),

  getUidFromId: (id: string) => {
    const player = get().players.find((p) => p.id === id)
    return player?.uid ?? ''
  },
  setPlayerPosition: (playerId: string, position: number) =>
    set({
      players: get().players.map((p) => (p.uid === playerId ? { ...p, position } : p)),
    }),
  getPlayer: (playerId: string) => {
    const player = get().players.find((p) => p.uid === playerId)
    if (!player) {
      throw new Error(`Player with ID ${playerId} not found`)
    }
    return player
  },
  calculateRepairs: (playerId: string) => {
    const player = get().players.find((p) => p.uid === playerId)
    return player?.owns?.reduce((acc, curr) => acc + curr, 0) ?? 0
  },
  getOwnsItAll: (position: number): boolean => {
    const cardDetails = useMonopolyStore.getState().getCardDetails(position)
    const countryPositions = useMonopolyStore
      .getState()
      .getCountryCardPositions(cardDetails?.country || '')
    const owns = get().getPlayerProperties(useUserStore.getState().user?.id || '')

    const allOwned = countryPositions.every(posn => owns.includes(posn));
    return allOwned
  },
  startMoney: 1500,

  setStartMoney: (money: number) => set({ startMoney: money }),

  setPlayerDisconnect: (playerUid: string) => {
    set({
      players: get().players.map((p) => (p.uid === playerUid ? { ...p, isOnline: false } : p)),
    })
  },

  setPlayerReconnect: (playerUid: string) => {
    set({
      players: get().players.map((p) => (p.uid === playerUid ? { ...p, isOnline: true } : p)),
    })
  },
  dice: '',
  setDice: (dice: string) => set({ dice }),
  setPlayerBankrupt: (playerId: string) => {
    set({
      players: get().players.map((p) => (p.uid === playerId ? { ...p, isBankrupt: true } : p)),
    })
  },
  connectionStatus: 'disconnected',
  setConnectionStatus: (status) => set({ connectionStatus: status }),
  kickVotes: {},
  kickTimerEnd: null,
  kickCooldownEnd: null,
  getOnlinePlayerCount: () => {
    return get().players.filter((p) => p.isOnline !== false && !p.isBankrupt && !p.isKicked).length
  },
  setPlayerKicked: (playerId: string) => {
    set({
      players: get().players.map((p) => (p.uid === playerId ? { ...p, isKicked: true } : p)),
    })
  },
  clearKickVotes: (playerId: string) => {
    set((state) => {
      const newVotes = { ...state.kickVotes }
      delete newVotes[playerId]
      return { kickVotes: newVotes, kickTimerEnd: null }
    })
  },
  updateKickVote: (playerUid: string, count: number) => {
    set((state) => {
      const prevCount = state.kickVotes[playerUid] || 0
      const newKickVotes = {
        ...state.kickVotes,
        [playerUid]: count,
      }

      // Start timer when first vote is cast (going from 0 to >0)
      let newKickTimerEnd = state.kickTimerEnd
      if (prevCount === 0 && count > 0 && !state.kickTimerEnd) {
        newKickTimerEnd = Date.now() + 120000 // 120 seconds from now
      }

      return {
        kickVotes: newKickVotes,
        kickTimerEnd: newKickTimerEnd,
      }
    })
  },
  startKickTimer: () => {
    set({ kickTimerEnd: Date.now() + 120000 })
  },
  clearKickTimer: () => {
    set({ kickTimerEnd: null })
  },
  startKickCooldown: () => {
    set({ kickCooldownEnd: Date.now() + 180000 })
  },
  clearKickCooldown: () => {
    set({ kickCooldownEnd: null })
  },
  showWinModal: false,
  setShowWinModal: (show: boolean) => set({ showWinModal: show }),
  showKickedModal: false,
  setShowKickedModal: (show: boolean) => set({ showKickedModal: show }),
  winPromptWinnerCount: 0,
  setWinPromptWinnerCount: (count: number) => set({ winPromptWinnerCount: count }),
}))

export default useGameStore
