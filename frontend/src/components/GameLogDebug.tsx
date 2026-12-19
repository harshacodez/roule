import { memo, useState } from 'react'
import { useLogStore, type LogEntry } from '@/stores/logStore'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { getCardDetails, getThemedDisplayNameForName, getThemedPropertyImageUrl, getCardSubtype } from '@/data/monopolyThemes'
import { cn } from '@/lib/utils'
import { 
  Handshake, 
  Building, 
  DollarSign, 
  AlertTriangle,
  Gavel,
  Coins,
  Skull,
  Send,
  XCircle,
  CheckCircle,
  Copy
} from 'lucide-react'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { IntegratedFlag } from './boards/board-components/monopoly/components/IntegratedFlag'
import { useMediaQuery } from '@/hooks/useMediaQuery'

// Icon and color mapping for each event type
const eventConfig: Record<string, { icon: typeof Building; color: string; bg: string }> = {
  PURCHASE: { icon: Building, color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
  TRADE: { icon: Handshake, color: 'text-blue-400', bg: 'bg-blue-500/20' },
  TRADE_CREATE: { icon: Send, color: 'text-sky-400', bg: 'bg-sky-500/20' },
  TRADE_NEGOTIATE: { icon: Handshake, color: 'text-amber-400', bg: 'bg-amber-500/20' },
  TRADE_ACCEPT: { icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
  TRADE_REJECT: { icon: XCircle, color: 'text-rose-400', bg: 'bg-rose-500/20' },
  MORTGAGE: { icon: Building, color: 'text-orange-400', bg: 'bg-orange-500/20' },
  UNMORTGAGE: { icon: Building, color: 'text-teal-400', bg: 'bg-teal-500/20' },
  SELL: { icon: DollarSign, color: 'text-red-400', bg: 'bg-red-500/20' },
  JAIL: { icon: AlertTriangle, color: 'text-zinc-400', bg: 'bg-zinc-500/20' },
  AUCTION_WIN: { icon: Gavel, color: 'text-purple-400', bg: 'bg-purple-500/20' },
  RENT_PAID: { icon: Coins, color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
  BANKRUPTCY: { icon: Skull, color: 'text-rose-400', bg: 'bg-rose-500/20' },
}

// Format timestamp to HH:MM:SS
const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit',
    hour12: false 
  })
}

// Property visuals helper (matches PropertyList). Uses theme for ancient images.
const getPropertyVisuals = (
  cardDetails: { name: string; icon?: string; subtype?: string },
  theme: string | null
) => {
  const themeKey = theme ?? 'default'
  const subtype = getCardSubtype(cardDetails)
  const themedSrc = getThemedPropertyImageUrl(themeKey, cardDetails.name, subtype, cardDetails.icon)
  if (themedSrc) return { type: 'image' as const, src: themedSrc }

  const name = cardDetails.name.toLowerCase()
  const isCountry = cardDetails.icon && !['special', 'corner', 'property'].includes(cardDetails.icon)

  if (name.includes('airport')) return { type: 'image', src: '/airport.webp' }
  if (name.includes('railroad')) return { type: 'image', src: '/railroads.webp' }
  if (name.includes('water')) return { type: 'image', src: '/watercompany.webp' }
  if (name.includes('electric') || name.includes('power')) return { type: 'image', src: '/electriccompany.webp' }
  if (name.includes('gas')) return { type: 'image', src: '/gascompany.webp' }
  if (isCountry) return { type: 'flag', countryCode: cardDetails.icon }
  
  return { type: 'icon' }
}

// Property icon component for trade popover (with proper visuals)
const PropertyIcon = memo(({ position, size = 'sm' }: { position: number; size?: 'sm' | 'md' }) => {
  const theme = useMonopolyStore((s) => s.theme)
  const card = getCardDetails(position, theme)
  const displayName = getThemedDisplayNameForName(theme ?? 'default', card.name)
  const sizeClass = size === 'sm' ? 'w-6 h-6' : 'w-8 h-8'
  const iconSize = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'
  
  const visuals = getPropertyVisuals(card, theme)
  
  return (
    <div 
      className={cn(
        sizeClass,
        "rounded-md border border-zinc-600/50 overflow-hidden bg-zinc-800 flex items-center justify-center shrink-0"
      )}
      title={displayName}
    >
      {visuals.type === 'flag' && visuals.countryCode && (
        <IntegratedFlag icon={visuals.countryCode} cardWidth={size === 'sm' ? 24 : 32} />
      )}
      {visuals.type === 'image' && (
        <img src={visuals.src} alt={displayName} className="w-full h-full object-cover" />
      )}
      {visuals.type === 'icon' && (
        <Building className={cn(iconSize, "text-zinc-500")} />
      )}
    </div>
  )
})
PropertyIcon.displayName = 'PropertyIcon'

// Trade details popover - AMAZING horizontal layout
const TradePopoverContent = memo(({ log }: { log: LogEntry }) => {
  const theme = useMonopolyStore((s) => s.theme)
  const details = log.details
  
  if (!details) return null
  
  const payerProps = details.payerProperties || []
  const receiverProps = details.receiverProperties || []
  
  // Column component for each party
  const TradeColumn = ({ 
    name, 
    money, 
    properties, 
    color 
  }: { 
    name: string; 
    money?: number; 
    properties: number[]; 
    color: 'blue' | 'purple' 
  }) => {
    const colorClasses = color === 'blue' 
      ? { text: 'text-blue-300', bg: 'bg-blue-500/10', border: 'border-blue-500/20', dot: 'bg-blue-400' }
      : { text: 'text-purple-300', bg: 'bg-purple-500/10', border: 'border-purple-500/20', dot: 'bg-purple-400' }
    
    return (
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        {/* Player name */}
        <div className="flex items-center gap-1">
          <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", colorClasses.dot)} />
          <span className={cn("text-[10px] font-bold uppercase tracking-wide truncate", colorClasses.text)}>
            {name}
          </span>
        </div>
        
        {/* Money (if any) */}
        {money && money > 0 && (
          <div className={cn("flex items-center gap-1 px-2 py-1 rounded-md", colorClasses.bg, "border", colorClasses.border)}>
            <DollarSign className="w-3 h-3 text-emerald-400" />
            <span className="text-xs font-bold text-emerald-400">${money.toLocaleString()}</span>
          </div>
        )}
        
        {/* Properties with names */}
        {properties.length > 0 ? (
          <div className="flex flex-col gap-1">
            {properties.map((pos) => {
              const card = getCardDetails(pos, theme)
              return (
                <div 
                  key={pos} 
                  className={cn(
                    "flex items-center gap-1.5 px-1.5 py-1 rounded-md",
                    colorClasses.bg, "border", colorClasses.border
                  )}
                >
                  <PropertyIcon position={pos} size="sm" />
                  <span className="text-[9px] font-medium text-zinc-300 truncate flex-1">
                    {getThemedDisplayNameForName(theme ?? 'default', card.name)}
                  </span>
                </div>
              )
            })}
          </div>
        ) : !money || money === 0 ? (
          <div className={cn("text-[10px] italic px-2 py-1.5 rounded-md text-zinc-500 text-center", colorClasses.bg, "border", colorClasses.border)}>
            Nothing
          </div>
        ) : null}
      </div>
    )
  }
  
  return (
    <div className="w-80 animate-in fade-in-0 zoom-in-95 slide-in-from-right-2 duration-200">
      {/* Header with gradient */}
      <div className="px-3 py-1.5 bg-gradient-to-r from-blue-500/10 via-zinc-800/90 to-purple-500/10 border-b border-zinc-700/50 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Handshake className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">Trade</span>
        </div>
        <div className={cn(
          "text-[9px] font-bold uppercase px-2 py-0.5 rounded-full",
          log.type === 'TRADE' && "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30",
          log.type === 'TRADE_ACCEPT' && "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30",
          log.type === 'TRADE_CREATE' && "bg-sky-500/20 text-sky-400 border border-sky-500/30",
          log.type === 'TRADE_NEGOTIATE' && "bg-amber-500/20 text-amber-400 border border-amber-500/30",
          log.type === 'TRADE_REJECT' && "bg-rose-500/20 text-rose-400 border border-rose-500/30"
        )}>
          {log.type === 'TRADE' && '✓ Done'}
          {log.type === 'TRADE_ACCEPT' && '✓ Accepted'}
          {log.type === 'TRADE_CREATE' && '⏳ Pending'}
          {log.type === 'TRADE_NEGOTIATE' && '🔄 Counter-offer'}
          {log.type === 'TRADE_REJECT' && '✗ Rejected'}
        </div>
      </div>
      
      {/* Two-column trade content */}
      <div className="p-2.5 flex gap-2">
        {/* Left: Payer */}
        <TradeColumn 
          name={details.tradePayerName || 'Payer'} 
          money={details.payerMoney} 
          properties={payerProps} 
          color="blue" 
        />
        
        {/* Premium Separator with handshake */}
        <div className="flex flex-col items-center justify-center gap-1 py-2">
          <div className="w-px flex-1 bg-gradient-to-b from-blue-500/30 via-zinc-600 to-purple-500/30" />
          <div className="relative">
            {/* Glow ring */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 blur-sm scale-150" />
            {/* Icon container */}
            <div className="relative p-1.5 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-800 border border-zinc-600 shadow-lg shadow-black/30">
              <Handshake className="w-3.5 h-3.5 text-zinc-300" />
            </div>
          </div>
          <div className="w-px flex-1 bg-gradient-to-b from-purple-500/30 via-zinc-600 to-blue-500/30" />
        </div>
        
        {/* Right: Receiver */}
        <TradeColumn 
          name={details.tradeReceiverName || 'Receiver'} 
          money={details.receiverMoney} 
          properties={receiverProps} 
          color="purple" 
        />
      </div>
    </div>
  )
})
TradePopoverContent.displayName = 'TradePopoverContent'

// Single log entry component
const LogItem = memo(({ log }: { log: LogEntry }) => {
  const isMobile = useMediaQuery({ maxWidth: 767 })
  const isTradeDialogOpenDefault = false
  const config = eventConfig[log.type] || eventConfig.PURCHASE
  const Icon = config.icon
  const isTradeEvent = log.type === 'TRADE' || log.type === 'TRADE_CREATE' || log.type === 'TRADE_NEGOTIATE' || log.type === 'TRADE_ACCEPT' || log.type === 'TRADE_REJECT'
  
  // Build trade message with clickable "trade" word
  const renderTradeMessage = () => {
    if (!isTradeEvent || !log.details?.tradeId) return log.message
    
    const otherPlayer = (log.type === 'TRADE_REJECT' || log.type === 'TRADE_ACCEPT')
      ? log.details.tradePayerName
      : log.details.tradeReceiverName
    const prefix = log.type === 'TRADE' ? 'completed ' : log.type === 'TRADE_CREATE' ? 'proposed ' : log.type === 'TRADE_NEGOTIATE' ? 'counter-offer to ' : log.type === 'TRADE_ACCEPT' ? 'accepted ' : 'rejected '
    const suffix = (log.type === 'TRADE_REJECT' || log.type === 'TRADE_ACCEPT') ? ` from ${otherPlayer}` : ` with ${otherPlayer}`
    
    if (isMobile) {
      return (
        <>
          {prefix}
          <Dialog defaultOpen={isTradeDialogOpenDefault}>
            <DialogTrigger asChild>
              <button className="text-blue-400 underline underline-offset-2 decoration-blue-400/50 hover:decoration-blue-400 hover:text-blue-300 transition-colors cursor-pointer font-medium">
                trade
              </button>
            </DialogTrigger>
            <DialogContent className="w-[95vw] max-w-md p-0 border-zinc-700 bg-zinc-900/98 backdrop-blur-sm">
              <DialogHeader className="sr-only">
                <DialogTitle>Trade details</DialogTitle>
              </DialogHeader>
              <TradePopoverContent log={log} />
            </DialogContent>
          </Dialog>
          {suffix}
        </>
      )
    }

    return (
      <>
        {prefix}
        <Popover>
          <PopoverTrigger asChild>
            <button className="text-blue-400 underline underline-offset-2 decoration-blue-400/50 hover:decoration-blue-400 hover:text-blue-300 transition-colors cursor-pointer font-medium">
              trade
            </button>
          </PopoverTrigger>
          <PopoverContent 
            side="left" 
            align="start" 
            className="p-0 w-auto border-zinc-700 bg-zinc-900/98 backdrop-blur-sm shadow-xl shadow-black/40 z-[10000]"
          >
            <TradePopoverContent log={log} />
          </PopoverContent>
        </Popover>
        {suffix}
      </>
    )
  }
  
  return (
    <div className="flex items-start gap-2 py-1.5 px-2 hover:bg-white/5 rounded transition-colors">
      <div className={cn(
        "shrink-0 p-1 rounded",
        config.bg
      )}>
        <Icon className={cn("w-3 h-3", config.color)} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-zinc-200 leading-tight">
          <span className="font-semibold text-white">{log.playerName}</span>
          {' '}
          {isTradeEvent ? renderTradeMessage() : log.message}
        </p>
        {log.details?.cardName && !isTradeEvent && (
          <p className="text-[10px] text-zinc-500 truncate">
            {log.details.cardName}
            {log.details.price && ` • $${log.details.price}`}
          </p>
        )}
      </div>
      <span className="text-[10px] text-zinc-600 shrink-0">
        {formatTime(log.timestamp)}
      </span>
    </div>
  )
})

LogItem.displayName = 'LogItem'

// Serialize all logs to plain text for clipboard
function logsToText(logs: LogEntry[]): string {
  return logs
    .map((log) => {
      const time = formatTime(log.timestamp)
      const line = `[${time}] ${log.type} | ${log.playerName}: ${log.message}`
      const details: string[] = []
      if (log.details?.cardName) details.push(`Card: ${log.details.cardName}`)
      if (log.details?.price != null) details.push(`$${log.details.price}`)
      if (log.details?.rentAmount != null) details.push(`Rent: $${log.details.rentAmount}`)
      if (log.details?.bidAmount != null) details.push(`Bid: $${log.details.bidAmount}`)
      if (log.details?.payerMoney != null) details.push(`Payer $${log.details.payerMoney}`)
      if (log.details?.receiverMoney != null) details.push(`Receiver $${log.details.receiverMoney}`)
      if (log.details?.payerProperties?.length) details.push(`Payer props: ${log.details.payerProperties.join(', ')}`)
      if (log.details?.receiverProperties?.length) details.push(`Receiver props: ${log.details.receiverProperties.join(', ')}`)
      if (details.length) return `${line}\n  ${details.join(' | ')}`
      return line
    })
    .join('\n')
}

/** ~52px per row (py + text); cap list viewport for “N rows then scroll” */
const PEEK_ROW_REM = 3.25

export type GameLogDebugProps = {
  /** Grow with parent flex column (e.g. full-height chat replacement) */
  fill?: boolean
  /** Flat chrome for nesting inside an outer card (e.g. Events panel) */
  embedded?: boolean
  /**
   * Cap log list to roughly this many visible rows; extra entries scroll.
   * Omit for fixed panel height (`172px`) or full `fill` behavior.
   */
  peekRows?: number
}

// Main debug display component
export const GameLogDebug = memo(function GameLogDebug({ fill, embedded, peekRows }: GameLogDebugProps) {
  const logs = useLogStore((s) => s.logs)
  const clearLogs = useLogStore((s) => s.clearLogs)
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const text = logs.length ? logsToText(logs) : 'No events yet...'
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const peekMaxH =
    peekRows != null && peekRows > 0 ? `${(peekRows * PEEK_ROW_REM).toFixed(2)}rem` : null

  return (
    <div
      className={cn(
        'w-full flex flex-col overflow-hidden',
        fill
          ? 'min-h-0 min-w-0 flex-1 h-full'
          : peekMaxH
            ? 'h-auto shrink-0'
            : 'h-[172px] sm:h-[190px]',
        embedded
          ? 'rounded-none border-0 shadow-none bg-zinc-950/90'
          : 'bg-zinc-900/95 backdrop-blur-sm border border-zinc-700 rounded-xl shadow-2xl shadow-black/50',
      )}
    >
      {/* Header */}
      <div
        className={cn(
          'flex w-full items-center justify-end gap-2 px-3 shrink-0 border-b',
          embedded ? 'py-1.5 border-zinc-800/80 bg-zinc-900/50' : 'py-2 bg-zinc-800/80 border-zinc-700',
        )}
      >
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-zinc-500">{logs.length} events</span>
          <button
            onClick={handleCopy}
            className="text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1"
            title="Copy all to clipboard"
          >
            <Copy className="w-3 h-3" />
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button onClick={clearLogs} className="text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors">
            Clear
          </button>
        </div>
      </div>
      
      {/* Log entries — peekRows: fixed viewport height + scroll; else flex-1 in fill mode */}
      <div
        className={cn(
          'overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent',
          peekMaxH ? 'min-h-0 shrink-0' : 'min-h-0 flex-1',
        )}
        style={peekMaxH ? { maxHeight: peekMaxH } : undefined}
      >
        {logs.length === 0 ? (
          <div className={cn('text-center text-zinc-500 text-xs', peekMaxH ? 'px-3 py-3' : 'p-4')}>
            No events yet...
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/50">
            {logs.map((log) => (
              <LogItem key={log.id} log={log} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
})

GameLogDebug.displayName = 'GameLogDebug'

export default GameLogDebug
