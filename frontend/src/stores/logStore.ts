import { create } from 'zustand'
import { nanoid } from 'nanoid'

// Event types that can be logged
export type LogEventType = 
  | 'PURCHASE' 
  | 'TRADE' 
  | 'TRADE_CREATE'
  | 'TRADE_NEGOTIATE'
  | 'TRADE_ACCEPT'
  | 'TRADE_REJECT'
  | 'MORTGAGE' 
  | 'UNMORTGAGE'
  | 'SELL' 
  | 'JAIL'
  | 'OUT_OF_JAIL'
  | 'AUCTION_WIN'
  | 'RENT_PAID'
  | 'BANKRUPTCY'
  | 'VOTE_KICK'
  | 'KICK'

// Single log entry structure
export interface LogEntry {
  id: string                    // Unique ID for React keys
  timestamp: number             // Date.now() for ordering
  type: LogEventType
  playerId: string              // Player UID who triggered the event
  playerName: string            // Resolved player name for display
  message: string               // Human-readable summary
  details?: {                   // Extra data for expandable views
    position?: number
    cardName?: string
    price?: number
    // Trade-specific details
    tradeId?: string
    tradePayer?: string
    tradeReceiver?: string
    tradePayerName?: string
    tradeReceiverName?: string
    payerMoney?: number
    receiverMoney?: number
    payerProperties?: number[]
    receiverProperties?: number[]
    // Negotiation flag for counter-offers
    isNegotiation?: boolean
    // Rent details
    rentAmount?: number
    ownerName?: string
    // Auction details
    bidAmount?: number
    // Kick details
    votedFor?: string
    votedForName?: string
  }
}

interface LogStoreProps {
  logs: LogEntry[]
  maxLogs: number  // Prevent memory bloat
  
  // Actions
  addLog: (entry: Omit<LogEntry, 'id' | 'timestamp'>) => void
  clearLogs: () => void
  getLogsByType: (type: LogEventType) => LogEntry[]
  getTradeLog: (tradeId: string) => LogEntry | undefined
}

export const useLogStore = create<LogStoreProps>((set, get) => ({
  logs: [],
  maxLogs: 100,  // Keep last 100 logs to prevent memory issues
  
  addLog: (entry) => {
    const newLog: LogEntry = {
      ...entry,
      id: nanoid(8),
      timestamp: Date.now(),
    }
    
    set((state) => ({
      logs: [newLog, ...state.logs].slice(0, state.maxLogs)
    }))
    
    // Debug log for development
    console.log(`[GameLog] ${entry.type}: ${entry.playerName} ${entry.message}`, entry.details)
  },
  
  clearLogs: () => {
    set({ logs: [] })
  },
  
  getLogsByType: (type) => {
    return get().logs.filter((log) => log.type === type)
  },
  
  getTradeLog: (tradeId) => {
    return get().logs.find(
      (log) => (log.type === 'TRADE' || log.type === 'TRADE_ACCEPT') && log.details?.tradeId === tradeId
    )
  },
}))

// Export singleton for non-React usage (like in handlers)
export const logStore = useLogStore.getState()
