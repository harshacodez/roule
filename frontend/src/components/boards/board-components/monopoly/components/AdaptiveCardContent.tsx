import { Home, Hotel } from 'lucide-react'
import { memo, useLayoutEffect, useRef, useState } from 'react'
import { MAX_BUILD_LEVEL } from '../constants'
import type { CardData } from '../types'
import { InlineIcon } from './InlineIcon'
import { getCardSubtype, getThemedDisplayNameForName } from '@/data/monopolyThemes'
import { IntegratedFlag } from './IntegratedFlag'
import { SmartTitle } from './SmartTitle'
import { TaxAmountBadge } from './TaxAmountBadge'

// Tax card amount/percentage shown below the title (Luxury Tax → $75, Income Tax → 10%)
interface AdaptiveCardContentProps {
  card: CardData
  ownerColor?: string
  buildingLevel: number
  /** Theme id for visuals (e.g. 'default', 'ancient'). */
  themeId?: string
  /**
   * From MonopolyRow geometry + board size — avoids ResizeObserver ↔ SmartTitle feedback on the live board.
   * Primitives (not an object) so memo/WDYR see stable props when values are unchanged.
   * Omitted in board creator / isolated previews: falls back to debounced DOM measure.
   */
  layoutCellWidth?: number
  layoutCellHeight?: number
}

// Top Right Building Indicator - Uses Owner Color
// ALWAYS renders to prevent DOM changes from affecting parent styles
const TopRightBuildingIndicator = memo(({ 
  level, 
  ownerColor
}: { 
  level: number
  ownerColor?: string
}) => {
  const isHotel = level === MAX_BUILD_LEVEL
  const isVisible = level > 0
  
  // Use owner color or fallback to primary
  const bgColor = ownerColor || 'hsl(var(--primary))'
  
  return (
    <div 
      className="absolute top-0 right-0 z-20 flex items-center justify-center rounded-bl-lg transition-all duration-200"
      style={{
        paddingTop: 'clamp(1px, calc(var(--card-width) * 0.02), 3px)',
        paddingBottom: 'clamp(1px, calc(var(--card-width) * 0.03), 4px)',
        paddingLeft: 'clamp(2px, calc(var(--card-width) * 0.04), 6px)',
        paddingRight: 'clamp(1px, calc(var(--card-width) * 0.03), 4px)',
        background: isHotel 
          ? 'linear-gradient(135deg, #b8860b 0%, #ffd700 50%, #b8860b 100%)'
          : bgColor,
        boxShadow: isHotel
          ? '0 1px 4px rgba(255, 215, 0, 0.4)'
          : `0 1px 4px ${ownerColor ? ownerColor + '60' : 'rgba(0,0,0,0.2)'}`,
        // Control visibility via opacity and scale - element always in DOM
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'scale(1)' : 'scale(0.5)',
        pointerEvents: isVisible ? 'auto' : 'none',
      }}
    >
      {isHotel ? (
        <Hotel 
          className="text-white" 
          style={{ width: 'clamp(8px, calc(var(--card-width) * 0.22), 14px)', height: 'clamp(8px, calc(var(--card-width) * 0.22), 14px)' }} 
          strokeWidth={2.5} 
        />
      ) : (
        <div className="flex items-center gap-px">
          <span 
            className="font-bold leading-none text-white"
            style={{ fontSize: 'clamp(7px, calc(var(--card-width) * 0.16), 12px)' }}
          >
            {level || 1}
          </span>
          <Home 
            className="text-white"
            style={{ width: 'clamp(7px, calc(var(--card-width) * 0.2), 12px)', height: 'clamp(7px, calc(var(--card-width) * 0.2), 12px)' }} 
            strokeWidth={2.5} 
          />
        </div>
      )}
    </div>
  )
})
TopRightBuildingIndicator.displayName = 'TopRightBuildingIndicator'

export const AdaptiveCardContent = memo(({ 
  card, 
  ownerColor,
  buildingLevel,
  themeId,
  layoutCellWidth,
  layoutCellHeight,
}: AdaptiveCardContentProps) => {
  const contentBoxRef = useRef<HTMLDivElement>(null)
  const [fallbackDims, setFallbackDims] = useState({ width: 40, height: 80 })

  const hasLayoutCells =
    layoutCellWidth != null &&
    layoutCellWidth > 0 &&
    layoutCellHeight != null &&
    layoutCellHeight > 0

  const cardW = hasLayoutCells ? layoutCellWidth : fallbackDims.width
  const cardH = hasLayoutCells ? layoutCellHeight : fallbackDims.height

  useLayoutEffect(() => {
    if (hasLayoutCells) return

    const el = contentBoxRef.current
    if (!el) return

    // Creator / previews: no board context — measure DOM. Debounced so layout settling
    // does not sync-loop with SmartTitle. Use layout box size, not getBoundingClientRect()
    // (left/right rows are rotated on an ancestor; viewport AABB swaps w/h).
    const measure = () => {
      const width = Math.round(el.offsetWidth)
      const height = Math.round(el.offsetHeight)
      if (width <= 0 || height <= 0) return
      setFallbackDims((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      )
    }

    measure()

    let debounceTimer: ReturnType<typeof setTimeout> | null = null
    const scheduleMeasure = () => {
      if (debounceTimer != null) clearTimeout(debounceTimer)
      debounceTimer = setTimeout(() => {
        debounceTimer = null
        measure()
      }, 150)
    }

    const ro = new ResizeObserver(scheduleMeasure)
    ro.observe(el)
    return () => {
      ro.disconnect()
      if (debounceTimer != null) clearTimeout(debounceTimer)
    }
  }, [hasLayoutCells])

  const effectiveTheme = themeId ?? 'default'
  const displayName = getThemedDisplayNameForName(effectiveTheme, card.name)
  
  // Show country flag when the icon is a 2-character ISO 3166-1 alpha-2 code.
  // Custom boards also use ISO codes, so we check length instead of a fixed theme whitelist.
  // Non-country themes (ancient, space, etc.) use slugs longer than 2 chars, so they are excluded naturally.
  const hasFlag = card.icon
    && card.icon.length === 2
    && card.icon !== 'special'
    && card.icon !== 'property'
  const hasInlineIcon = card.icon === 'special' || card.icon === 'property'
  const showPrice = card.price !== undefined && card.price !== 0 && card.icon !== 'special'

  // Calculate bottom padding based on owner strip
  const bottomPad = ownerColor ? 'calc(var(--card-width) * 0.11)' : 'calc(var(--card-width) * 0.04)'

  return (
    <>
      {/* Building Indicator */}
      <TopRightBuildingIndicator level={buildingLevel} ownerColor={ownerColor} />

      {/* Main Content - Use absolute positioning to fill card */}
      <div 
        ref={contentBoxRef}
        className="absolute inset-0 flex flex-col items-center justify-center w-full h-full"
        style={{
          paddingTop: 'clamp(2px, calc(var(--card-width) * 0.04), 6px)',
          paddingRight: 'clamp(2px, calc(var(--card-width) * 0.04), 6px)',
          paddingBottom: bottomPad,
          paddingLeft: 'clamp(2px, calc(var(--card-width) * 0.04), 6px)',
          gap: 'clamp(1px, calc(var(--card-width) * 0.04), 5px)',
          zIndex: 1,  // Ensure content is above background layer
        }}
      >
        {/* Top: Flag/Icon */}
        {(hasFlag || hasInlineIcon) && (
          <div className="flex-shrink-0 flex items-center justify-center">
            {hasFlag && (
              <IntegratedFlag 
                icon={card.icon} 
                cardWidth={44}
                ownerColor={ownerColor}
                themeId={themeId}
              />
            )}
            {hasInlineIcon && (
              <InlineIcon 
                icon={card.icon} 
                name={card.name} 
                subtype={getCardSubtype(card)}
                cardWidth={44}
                themeId={themeId}
              />
            )}
          </div>
        )}

        {/* Middle Group: Title & Tax Badge tightly aligned */}
        <div className="flex flex-col items-center justify-center w-full" style={{ gap: 2 }}>
          <SmartTitle
            name={displayName}
            cardWidth={cardW}
            cardHeight={cardH}
            themeId={themeId}
          />

          {/* Tax cards: show amount collected below title */}
          {getCardSubtype(card) === 'tax' && (
            <TaxAmountBadge name={card.name} cardWidth={44} themeId={themeId} />
          )}
        </div>

        {/* Bottom: Price */}
        {showPrice && (
          <div className="flex-shrink-0">
            <span
              className="saira bg-primary/90 tracking-wide font-bold rounded-sm text-white select-none shadow-sm"
              style={{ 
                fontSize: 'clamp(7px, calc(var(--card-width) * 0.18), 15px)',
                lineHeight: 1,
                paddingTop: 2,
                paddingBottom: 2,
                paddingLeft: 4,
                paddingRight: 4,
                display: 'block',
              }}
            >
              ${card.price}
            </span>
          </div>
        )}
      </div>
    </>
  )
})

AdaptiveCardContent.displayName = 'AdaptiveCardContent'
