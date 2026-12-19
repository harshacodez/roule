import useShopStore from '@/stores/shopStore'
import { getBalance as fetchBalance } from '@/api/payments'
import { RefreshCcw, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from './ui/button'

export default function Balance() {
  const [loading, setLoading] = useState(false)
  const shopStore = useShopStore()
  const balance = shopStore.balance ?? 0

  const refreshBalance = async () => {
    try {
      setLoading(true)
      const { balance: b } = await fetchBalance()
      shopStore.setBalance(typeof b === 'number' ? b : 0)
    } catch (err) {
      console.error('Error fetching balance:', err)
      shopStore.setBalance(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshBalance()
  }, [])

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 bg-zinc-900 text-white px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-zinc-700 shadow-sm hover:shadow-md transition-all duration-200 text-sm sm:text-base">
      <div className="flex items-center gap-1.5 sm:gap-2">
        <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-pink-500 shrink-0" />
        <span className="font-semibold whitespace-nowrap">Balance</span>
      </div>

      <span
        className={`ml-1 sm:ml-2 font-bold ${balance > 0 ? 'text-green-500' : 'text-orange-600'} text-sm sm:text-lg flex items-center gap-x-0.5 sm:gap-x-1`}
      >
        {loading ? '...' : `${balance.toLocaleString()} `}
        <img src="/singlecoin.webp" alt="coins" className="w-3 h-3 sm:w-4 sm:h-4 inline-block" />
      </span>

      <Button
        variant="ghost"
        size="icon"
        onClick={refreshBalance}
        disabled={loading}
        className="ml-0.5 sm:ml-1 hover:bg-zinc-800 rounded-full h-7 w-7 sm:h-8 sm:w-8"
      >
        <RefreshCcw
          className={`w-3 h-3 sm:w-4 sm:h-4 transition-transform ${
            loading ? 'animate-spin text-zinc-400' : 'text-zinc-300 hover:text-white'
          }`}
        />
      </Button>
    </div>
  )
}
