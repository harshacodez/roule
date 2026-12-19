import { Input } from '@/components/ui/input'
import { Shuffle } from 'lucide-react'
import DiceSelectionDialog from './DiceSelectionDialog'
import TokenSelectionDialog from './TokenSelectionDialog'
import { cn } from '@/lib/utils'

interface PlayerCustomizationProps {
  gameSlug?: string
  userColor: string
  playerName: string
  takenColors: string[]
  showDice: boolean
  handleColorChange: (color: string) => void
  handleRandomColor: () => void
  handleName: (e: React.ChangeEvent<HTMLInputElement>) => void
  handleRandomName: () => void
  handleTokenChange?: (token: string) => void
  /** Optional extra card(s) to render in the pickers grid (e.g. board theme, Uno deck) */
  extraCards?: React.ReactNode
  /** When true, name input and random-name button are disabled (e.g. after joining) */
  nameDisabled?: boolean
}

export default function PlayerCustomization({
  gameSlug,
  userColor,
  playerName,
  takenColors,
  showDice,
  handleColorChange,
  handleRandomColor,
  handleName,
  handleRandomName,
  handleTokenChange,
  extraCards,
  nameDisabled = false,
}: PlayerCustomizationProps) {
  const isUno = gameSlug?.toLowerCase().includes('crazy-8s') || gameSlug?.toLowerCase().includes('uno')

  return (
    <div className="flex flex-col gap-4">

      {/* ── Prominent name input (disabled after join) ── */}
      <div className="relative group">
        <div className={cn(
          "absolute -inset-px rounded-xl bg-gradient-to-r from-primary/50 via-primary/20 to-primary/50 opacity-0 blur-md pointer-events-none transition-all duration-500",
          !nameDisabled && "group-focus-within:opacity-100"
        )} />
        <div className={cn(
          "relative flex items-center rounded-xl border border-white/12 bg-black/70 backdrop-blur-md overflow-hidden shadow-xl transition-colors duration-300",
          !nameDisabled && "group-focus-within:border-primary/50"
        )}>
          <div className="w-1 self-stretch shrink-0 bg-gradient-to-b from-primary via-primary/50 to-primary/0" />
          <div className="flex-1 px-4 py-3.5">
            <span className="block text-[9px] font-black uppercase tracking-[0.35em] text-primary/50 leading-none mb-1.5">
              Your Name
            </span>
            <Input
              value={playerName}
              onChange={handleName}
              placeholder="Enter your name..."
              disabled={nameDisabled}
              className="h-7 border-0 bg-transparent p-0 text-lg font-bold text-foreground placeholder:text-muted-foreground/30 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none disabled:opacity-90 disabled:cursor-not-allowed"
              maxLength={10}
              data-testid="player-name-input"
            />
          </div>
          <button
            type="button"
            onClick={handleRandomName}
            aria-label="Random name"
            disabled={nameDisabled}
            className={cn(
              'flex items-center justify-center w-12 self-stretch shrink-0',
              'text-muted-foreground/40 hover:text-primary hover:bg-primary/10',
              'transition-all duration-200 border-l border-white/8 group/btn',
              nameDisabled && 'opacity-50 cursor-not-allowed pointer-events-none'
            )}
          >
            <Shuffle className="w-4 h-4 group-hover/btn:rotate-180 transition-transform duration-500" />
          </button>
        </div>
      </div>

      {/* ── Picker cards: for Uno show deck picker only; for others show theme + token + dice ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-1">
        {extraCards}
        {!isUno && (
          <TokenSelectionDialog
            color={userColor}
            onColorChange={handleColorChange}
            onRandomColor={handleRandomColor}
            takenColors={takenColors}
            onTokenChange={handleTokenChange}
          />
        )}
        {showDice && <DiceSelectionDialog />}
      </div>
    </div>
  )
}
