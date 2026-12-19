import { create } from 'zustand'

interface StarterStore {
  money: number
  mortgage: boolean
  maxPlayers: number
  holidayCash: boolean
  auction: boolean
  evenBuild: boolean
  gameType: string
  gameId: string
  color: string
  dice: string
  setDice: (dice: string) => void
  token: string
  setToken: (token: string) => void
  deck: string
  setDeck: (deck: string) => void
  isBotMode: boolean
  setBotMode: (isBotMode: boolean) => void

  setMoney: (money: number) => void
  setMortgage: (mortgage: boolean) => void
  setMaxPlayers: (maxPlayers: number) => void
  setHolidayCash: (holidayCash: boolean) => void
  setAuction: (auction: boolean) => void
  setEvenBuild: (evenBuild: boolean) => void
  setGameType: (gameType: string) => void
  setGameId: (gameId: string) => void
  setColor: (color: string) => void
}

export const useStarterStore = create<StarterStore>((set) => ({
  money: 1500,
  mortgage: false,
  maxPlayers: 4,
  holidayCash: false,
  auction: false,
  evenBuild: false,
  gameType: '',
  gameId: '',
  color: '#f00',
  dice: 'white',
  token: 'pawn',
  deck: 'classic',
  isBotMode: false,
  setBotMode: (isBotMode: boolean) => set({ isBotMode }),

  setMoney: (money: number) => set({ money }),
  setMortgage: (mortgage: boolean) => set({ mortgage }),
  setMaxPlayers: (maxPlayers: number) => set({ maxPlayers }),
  setHolidayCash: (holidayCash: boolean) => set({ holidayCash }),
  setAuction: (auction: boolean) => set({ auction }),
  setEvenBuild: (evenBuild: boolean) => set({ evenBuild }),
  setGameType: (gameType: string) => set({ gameType }),
  setGameId: (gameId: string) => set({ gameId }),
  setColor: (color: string) => set({ color }),

  setDeck: (deck: string) => {
    set({ deck })
    localStorage.setItem('deck', deck)
    window.dispatchEvent(new Event('storage'))
  },

  setDice: (dice: string) => {
    set({ dice })
    localStorage.setItem('dice', dice)
    window.dispatchEvent(new Event('storage'))
  },

  setToken: (token: string) => {
    set({ token })
    localStorage.setItem('token', token)
    window.dispatchEvent(new Event('storage'))
  },
}))
