import { SocketSender } from '@/helpers/sockets'
import { message } from '@/proto/generated'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { memo, useCallback } from 'react'
import type { MonopolyPopoverThemeStyle } from '../../themes/types'

interface ActionButtonsProps {
  price: number
  isMortgageable: boolean
  isOwner: boolean
  position?: number
  onMortgage?: () => void
  onUnmortgage?: () => void
  onSell?: () => void
  popoverStyle?: MonopolyPopoverThemeStyle | null
}

const defaultAmber = 'hsl(38 92% 50%)'
const defaultAmberBg = 'hsla(38 92% 50% / 0.12)'
const defaultEmerald = 'hsl(160 84% 39%)'
const defaultEmeraldBg = 'hsla(160 84% 39% / 0.12)'

export const ActionButtons = memo(function ActionButtons({
  price,
  isMortgageable,
  isOwner,
  position,
  onMortgage,
  onUnmortgage,
  onSell,
  popoverStyle,
}: ActionButtonsProps) {
  const p = popoverStyle
  const accentColor = p?.accentColor ?? defaultAmber
  const accentBg = p?.accentBg ?? defaultAmberBg
  const secondaryColor = p?.secondaryAccentColor ?? defaultEmerald
  const secondaryBg = p?.secondaryAccentBg ?? defaultEmeraldBg
  const mutedColor = p?.mutedColor ?? 'hsl(var(--muted-foreground) / 0.85)'
  const halfPrice = Math.floor(price / 2)
  const getPositionStatus = useMonopolyStore((s) => s.getPositionStatus)
  const isMortgaged = position != null && getPositionStatus(position)?.level == -1

  const handleMortgage = useCallback(() => {
    if (onMortgage) {
      onMortgage()
      return
    }
    const msg = message.Message.create({
      monopoly: {
        actionType: "LEVEL_CHANGE",
        level: {
          position: position,
          levelType: "MORTGAGE"
        }
      }
    })
    SocketSender(msg)
  }, [onMortgage, position])

  const handleUnmortgage = useCallback(() => {
    if (onUnmortgage) {
      onUnmortgage()
      return
    }
    const msg = message.Message.create({
      monopoly: {
        actionType: "LEVEL_CHANGE",
        level: {
          position: position,
          levelType: "UNMORTGAGE"
        }
      }
    })
    SocketSender(msg)
  }, [onUnmortgage, position])

  const handleSell = useCallback(() => {
    if (onSell) {
      onSell()
      return
    }
    const msg = message.Message.create({
      monopoly: {
        actionType: "LEVEL_CHANGE",
        level: {
          position: position,
          levelType: "SELL"
        }
      }
    })
    SocketSender(msg)
  }, [onSell, position])

  const mortgageCardStyle = p
    ? { color: accentColor, backgroundColor: accentBg, borderColor: `${accentColor}45` }
    : {
        color: 'hsl(38 92% 42%)',
        backgroundColor: 'hsla(38 92% 50% / 0.14)',
        borderColor: 'hsla(38 92% 50% / 0.35)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 1px 2px rgba(0,0,0,0.06)',
      }
  const sellCardStyle = p
    ? { color: secondaryColor, backgroundColor: secondaryBg, borderColor: `${secondaryColor}45` }
    : {
        color: 'hsl(160 84% 32%)',
        backgroundColor: 'hsla(160 84% 39% / 0.14)',
        borderColor: 'hsla(160 84% 39% / 0.35)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 1px 2px rgba(0,0,0,0.06)',
      }

  const pillClass = 'flex flex-col items-center justify-center min-h-[36px] py-1.5 px-1.5 rounded-lg border text-center min-w-0 flex-1'
  const interactiveClass = isOwner ? ' transition-all duration-200 hover:brightness-110 active:scale-[0.98] cursor-pointer' : ' cursor-default'

  const mortgageEnabled = useMonopolyStore((s) => s.mortgageEnabled)

  const cardContent = (label: string, value: number, valueStyle: { color: string }) => (
    <>
      <span className="text-[7px] uppercase tracking-widest font-semibold whitespace-nowrap" style={{ color: mutedColor }}>
        {label}
      </span>
      <span className="text-[11px] font-extrabold tabular-nums leading-tight mt-0.5" style={valueStyle}>
        ${value}
      </span>
    </>
  )

  return (
    <div className="flex items-stretch gap-1 px-2.5 py-1.5">
      {mortgageEnabled && isMortgageable && !isMortgaged &&
        (isOwner ? (
          <button
            type="button"
            onClick={handleMortgage}
            className={pillClass + interactiveClass}
            style={mortgageCardStyle}
          >
            {cardContent('Mortgage', halfPrice, { color: accentColor })}
          </button>
        ) : (
          <div className={pillClass + interactiveClass} style={mortgageCardStyle}>
            {cardContent('Mortgage', halfPrice, { color: accentColor })}
          </div>
        ))}

      {mortgageEnabled && isMortgaged &&
        (isOwner ? (
          <button
            type="button"
            onClick={handleUnmortgage}
            className={pillClass + interactiveClass}
            style={mortgageCardStyle}
          >
            {cardContent('Unmortgage', halfPrice, { color: accentColor })}
          </button>
        ) : (
          <div className={pillClass + interactiveClass} style={mortgageCardStyle}>
            {cardContent('Unmortgage', halfPrice, { color: accentColor })}
          </div>
        ))}

      {isOwner ? (
        <button
          type="button"
          onClick={handleSell}
          className={pillClass + interactiveClass}
          style={sellCardStyle}
        >
          {cardContent('Sell', halfPrice, { color: secondaryColor })}
        </button>
      ) : (
        <div className={pillClass + interactiveClass} style={sellCardStyle}>
          {cardContent('Sell', halfPrice, { color: secondaryColor })}
        </div>
      )}
    </div>
  )
})
