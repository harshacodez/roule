import { SocketSender } from '@/helpers/sockets'
import { cn } from '@/lib/utils'
import { message } from '@/proto/generated'
import { Building2, Trash2 } from 'lucide-react'
import { memo, useCallback } from 'react'
import type { MonopolyPopoverThemeStyle } from '../../themes/types'

interface BuildDemolishButtonsProps {
  canBuild: boolean
  canDemolish: boolean
  position?: number
  /** When set, shown on the Build button e.g. "Build $100" */
  buildCost?: number
  onBuild?: () => void
  onDemolish?: () => void
  popoverStyle?: MonopolyPopoverThemeStyle | null
}

const defaultAccent = 'hsl(38 92% 50%)'
const defaultAccentBg = 'hsla(38 92% 50% / 0.12)'
const defaultDestructive = 'hsl(0 72% 51%)'
const defaultDestructiveBg = 'hsla(0 72% 51% / 0.12)'

export const BuildDemolishButtons = memo(function BuildDemolishButtons({
  canBuild,
  canDemolish,
  position,
  buildCost,
  onBuild,
  onDemolish,
  popoverStyle,
}: BuildDemolishButtonsProps) {
  const p = popoverStyle
  const accentColor = p?.accentColor ?? defaultAccent
  const accentBg = p?.accentBg ?? defaultAccentBg
  const destructiveColor = p?.destructiveColor ?? defaultDestructive
  const destructiveBg = p?.destructiveBg ?? defaultDestructiveBg
  const sectionBorder = p?.sectionBorderColor
  const mutedColor = p?.mutedColor ?? 'hsl(var(--muted-foreground) / 0.6)'
  const inactiveBg = p?.rentInactiveBg ?? 'hsl(var(--muted) / 0.4)'

  const handleBuild = useCallback(() => {
    if (onBuild) {
      onBuild()
      return
    }
    const msg = message.Message.create({
      monopoly: {
        actionType: "LEVEL_CHANGE",
        level: {
          position: position,
          levelType: "BUILD"
        }
      }
    })
    SocketSender(msg)
  }, [onBuild, position])

  const handleDemolish = useCallback(() => {
    if (onDemolish) {
      onDemolish()
      return
    }
    const msg = message.Message.create({
      monopoly: {
        actionType: "LEVEL_CHANGE",
        level: {
          position: position,
          levelType: "DEMOLISH"
        }
      }
    })
    SocketSender(msg)
  }, [onDemolish, position])

  const buildEnabledStyle = p
    ? { backgroundColor: accentBg, color: accentColor, border: `1px solid ${accentColor}45` }
    : {
        backgroundColor: accentBg,
        color: accentColor,
        border: '1px solid hsla(38 92% 50% / 0.4)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 1px 2px rgba(0,0,0,0.06)',
      }
  const demolishEnabledStyle = p
    ? { backgroundColor: destructiveBg, color: destructiveColor, border: `1px solid ${destructiveColor}45` }
    : {
        backgroundColor: destructiveBg,
        color: destructiveColor,
        border: '1px solid hsla(0 72% 51% / 0.4)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 1px 2px rgba(0,0,0,0.06)',
      }
  const disabledStyle = { backgroundColor: inactiveBg, color: mutedColor, border: `1px solid ${sectionBorder ?? 'hsl(var(--border) / 0.3)'}` }

  return (
    <div
      className="flex gap-1.5 p-2"
    >
      <button
        type="button"
        onClick={handleBuild}
        disabled={!canBuild}
        className={cn(
          "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-bold transition-all duration-200",
          canBuild && "hover:brightness-110 active:scale-[0.98]",
          !canBuild && "cursor-not-allowed opacity-80"
        )}
        style={canBuild ? buildEnabledStyle : disabledStyle}
      >
        <span
          className={cn("flex items-center justify-center w-6 h-6 rounded border", !canBuild && "opacity-70")}
          style={canBuild ? (p ? { backgroundColor: `${accentColor}20`, borderColor: `${accentColor}50` } : { backgroundColor: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.2)' }) : {}}
        >
          <Building2 className="w-3.5 h-3.5" />
        </span>
        {buildCost != null && buildCost > 0 ? `Build $${buildCost}` : 'Build'}
      </button>
      <button
        type="button"
        onClick={handleDemolish}
        disabled={!canDemolish}
        className={cn(
          "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-bold transition-all duration-200",
          canDemolish && "hover:brightness-110 active:scale-[0.98]",
          !canDemolish && "cursor-not-allowed opacity-80"
        )}
        style={canDemolish ? demolishEnabledStyle : disabledStyle}
      >
        <span
          className={cn("flex items-center justify-center w-6 h-6 rounded border", !canDemolish && "opacity-70")}
          style={canDemolish ? (p ? { backgroundColor: `${destructiveColor}20`, borderColor: `${destructiveColor}50` } : { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.15)' }) : {}}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </span>
        Demolish
      </button>
    </div>
  )
})
