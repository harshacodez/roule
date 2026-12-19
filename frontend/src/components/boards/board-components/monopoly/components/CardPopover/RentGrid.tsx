import { calculateRent } from '@/components/boards/boardhelpers/calculateRent'
import { cn } from '@/lib/utils'
import { Home, Hotel } from 'lucide-react'
import type { MonopolyPopoverThemeStyle } from '../../themes/types'

interface RentGridProps {
  price: number
  currentLevel: number
  popoverStyle?: MonopolyPopoverThemeStyle | null
}

const RENT_LEVELS = [
  { level: 0, label: 'Base' },
  { level: 1, label: '×1' },
  { level: 2, label: '×2' },
  { level: 3, label: '×3' },
  { level: 4, label: '×4' },
  { level: 5, label: null },
]

export function RentGrid({ price, currentLevel, popoverStyle }: RentGridProps) {
  const p = popoverStyle
  const activeBg = p?.rentActiveBg
  const activeText = p?.rentActiveText
  const inactiveBg = p?.rentInactiveBg

  return (
    <div
      className="px-2 py-1.5"
    >
      <div className="grid grid-cols-3 gap-0.5">
        {RENT_LEVELS.map(({ level, label }) => {
          const isActive = currentLevel === level
          const rent = calculateRent(price, level)
          
          return (
            <div
              key={level}
              className={cn(
                "flex flex-col items-center py-1 rounded-md transition-all",
                !p && (isActive ? "bg-primary text-primary-foreground" : "bg-muted/40")
              )}
              style={p ? {
                backgroundColor: isActive ? activeBg : inactiveBg,
                color: isActive ? activeText : p.mutedColor,
              } : undefined}
            >
              <div 
                className={cn("flex items-center gap-0.5 h-3.5", !p && !isActive && "text-muted-foreground")}
                style={p && isActive ? { color: activeText } : p && !isActive ? { color: p.mutedColor } : undefined}
              >
                {level === 5 ? (
                  <Hotel className={cn("w-3.5 h-3.5", !p && !isActive && "text-amber-500")} style={p && !isActive ? { color: p.accentColor } : undefined} />
                ) : level === 0 ? (
                  <span className="text-[9px] font-medium">{label}</span>
                ) : (
                  <>
                    <Home className="w-2.5 h-2.5" />
                    <span className="text-[9px] font-bold">{label}</span>
                  </>
                )}
              </div>
              <span 
                className={cn("text-[10px] tabular-nums font-bold mt-0.5", !p && !isActive && "text-foreground")}
                style={p && !isActive ? { color: p.titleColor || p.valueColor } : undefined}
              >
                ${rent}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
