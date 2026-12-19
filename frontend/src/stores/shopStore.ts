import { create } from 'zustand'

interface ShopStoreProps {
  purchases: any[]
  setPurchases: (purchases: any[]) => void
  purchasedDice: any[]
  setPurchasedDice: (purchasedDice: any[]) => void
  boughtDiceCheck: (dice: string) => boolean
  balance: number
  setBalance: (balance: number) => void
}

const useShopStore = create<ShopStoreProps>((set, get) => ({
  purchases: [],
  setPurchases: (purchases: any[]) => {
    set({ purchases })
  },
  purchasedDice: [],
  setPurchasedDice: (purchasedDice: any[]) => {
    set({ purchasedDice: purchasedDice || [] })
  },
  boughtDiceCheck: (dice: string) => {
    if (!dice) return false
    const check = get().purchasedDice.includes(dice.charAt(0).toUpperCase() + dice.slice(1))
    console.log(get().purchasedDice)
    console.log(check)
    return check
  },
  balance: 0,
  setBalance: (balance: number) => {
    set({ balance })
  },
}))

export default useShopStore
