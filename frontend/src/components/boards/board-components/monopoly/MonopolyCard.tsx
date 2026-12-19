import { Card } from '@/components/ui/card'
import { Popover, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { memo, useContext, useRef, useState } from 'react'
import { HandCoins } from 'lucide-react'

import {
  AdaptiveCardContent,
  CardDetailsPopover,
} from './components'
import { COLOR_OPACITY } from './constants'
import { useCardBackground, useCardOwnership } from './hooks'
import type { CardData, MonopolyCardProps } from './types'
import { getCardSubtype, getThemedDisplayNameForName } from '@/data/monopolyThemes'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { MonopolyBoardLayoutContext } from './MonopolyBoardSizeContext'
import {
  stripCellHeightForDirection,
  stripCellWidthForDirection,
  type MonopolyStripDirection,
} from './monopolyCardLayout'

// Re-export types for external consumers
export type { CardData, MonopolyCardProps }

// --- Main Component ---
// ✅ PERF FIX: Wrapped with memo to prevent re-renders when props haven't changed.
// There are 36 instances of this component — memo prevents cascade re-renders.
const MonopolyCard = memo(function MonopolyCard({ 
  direction, 
  card, 
  dirClass,
  isMortgageable = true, 
  position,
  themeConfig,
  themeId: themeIdProp,
}: MonopolyCardProps) {
  const [open, setOpen] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  // Get background: theme override or default flag + noise (only for default theme; other themes never use flag fallback)
  const defaultBackground = useCardBackground(card?.icon)
  const themeCardStyle = themeConfig?.card
  const themeBackground =
    themeCardStyle?.getBackground && card?.icon != null
      ? themeCardStyle.getBackground(card.icon)
      : null
  const isNonDefaultTheme = themeConfig?.id != null && themeConfig.id !== 'default'
  const baseBackground = themeBackground ?? (() => {
    const parts = [
      // Only use flag gradient for default theme; other themes get neutral fallback
      !isNonDefaultTheme ? defaultBackground.flagGradient : null,
      `linear-gradient(oklch(0.141 0.005 285.823 / ${COLOR_OPACITY}), oklch(0.141 0.005 285.823 / ${COLOR_OPACITY}))`,
      defaultBackground.noiseTexture,
    ].filter(Boolean)
    return parts.join(', ')
  })()

  // Get ownership info - extended calculations only when popover is open
  const { ownerColor, ownerName, cardLevel, canBuild, canDemolish, isCurrentUserOwner } = useCardOwnership(position, open)
  
  // Check if this card was just purchased (from socket buy response)
  const isPurchasing = useMonopolyStore(state => state.recentlyPurchasedPosition === position)
  
  // Check if this card was just mortgaged (from socket mortgage response)
  const isMortgaging = useMonopolyStore(state => state.recentlyMortgagedPosition === position)
  
  // Empty card fallback — match filled cards so grid cells don’t collapse
  if (!card) return <Card className={cn(dirClass, 'min-h-0 min-w-0 h-full w-full')} />

  // Use board theme id for display names (continent themes have no custom config, so themeConfig.id would be 'default')
  const themeId = themeIdProp ?? themeConfig?.id ?? 'default'
  const boardLayout = useContext(MonopolyBoardLayoutContext)
  const rowDirection = (direction ?? 'top') as MonopolyStripDirection
  const layoutCellWidth = boardLayout
    ? stripCellWidthForDirection(boardLayout, rowDirection)
    : undefined
  const layoutCellHeight = boardLayout
    ? stripCellHeightForDirection(boardLayout, rowDirection)
    : undefined
  const cardDisplayName = getThemedDisplayNameForName(themeId, card.name)
  const isInteractive = card.icon !== 'special'
  const isCreatorMode = location.pathname.includes('creator')
  const isCountryCard = getCardSubtype(card) === 'city'
  const borderRadius = themeCardStyle?.borderRadius != null
    ? (typeof themeCardStyle.borderRadius === 'number' ? themeCardStyle.borderRadius : parseInt(String(themeCardStyle.borderRadius), 10) || 6)
    : 6

  // Fill the row grid cell — do NOT use fixed var(--card-width) here: that value is board/11,
  // but cells are (70% × band width) / n cards, which is smaller → overlap/stacking.
  return (
    <div className="relative min-h-0 min-w-0 h-full w-full flex flex-col items-stretch">
      <Popover open={open && isInteractive} onOpenChange={setOpen}>
        <PopoverTrigger asChild disabled={!isInteractive}>
          <div
            ref={cardRef}
            data-title={cardDisplayName}
            data-country={card.icon || ''}
            className={cn(
              'relative box-border h-full w-full min-h-0 min-w-0',
              'flex flex-col items-stretch overflow-hidden',
              'transition-all duration-200 ease-out',
              'hover:scale-[1.04] hover:z-50 hover:shadow-lg hover:shadow-primary/20',
              'active:scale-[0.97] active:duration-75',
              isCreatorMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer',
              !themeCardStyle?.border && 'border border-border/50',
              dirClass, `card-${direction}`,
              open && 'scale-[1.04] z-50 shadow-lg shadow-primary/20'
            )}
            style={{
              width: '100%',
              height: '100%',
              borderRadius,
              background: baseBackground,
              backgroundBlendMode: themeCardStyle?.backgroundBlendMode ?? 'overlay',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              ...(themeCardStyle?.border && { border: themeCardStyle.border }),
              ...(themeCardStyle?.boxShadow && { boxShadow: themeCardStyle.boxShadow }),
            }}
          >
            {/* Geometric center for token coords (correct on rotated left/right rows; 1×1px, invisible). */}
            <span
              aria-hidden
              className="monopoly-token-midpoint pointer-events-none absolute left-1/2 top-1/2 z-[3] -translate-x-1/2 -translate-y-1/2 w-px h-px overflow-hidden opacity-0"
            />
            {/* Purchase celebration effect - coins flying outward (always enabled, high quality) */}
            {isPurchasing && (
              <div
                className="absolute inset-0 pointer-events-none z-50 overflow-visible"
                style={{ borderRadius }}
              >
                {/* Flying coins - always high intensity */}
                {[...Array(12)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute left-1/2 top-1/2 animate-coin-fly"
                    style={{
                      '--fly-x': `${Math.cos((i * Math.PI) / 6) * 80}px`,
                      '--fly-y': `${Math.sin((i * Math.PI) / 6) * 80}px`,
                      '--delay': `${i * 0.02}s`,
                      animationDelay: `${i * 0.02}s`,
                    } as React.CSSProperties}
                  >
                    <span 
                      className="text-yellow-400 drop-shadow-lg"
                      style={{ 
                        fontSize: 'clamp(10px, calc(var(--card-width) * 0.15), 20px)',
                        textShadow: '0 0 12px rgba(255, 215, 0, 0.9), 0 0 20px rgba(255, 215, 0, 0.5)',
                      }}
                    >
                      💰
                    </span>
                  </div>
                ))}
                
                {/* Center sparkle */}
                <div
                  className="absolute inset-0 animate-purchase-sparkle"
                  style={{
                    borderRadius,
                    background: `radial-gradient(circle, rgba(255, 215, 0, 0.6) 0%, rgba(255, 215, 0, 0.3) 30%, transparent 60%)`,
                  }}
                />
                
                {/* Extra sparkle ring */}
                <div
                  className="absolute inset-0 animate-purchase-ring"
                  style={{
                    borderRadius,
                    border: '2px solid rgba(255, 215, 0, 0.6)',
                    animation: 'purchase-ring 0.6s ease-out forwards',
                  }}
                />
              </div>
            )}

            {/* Card Content */}
            <AdaptiveCardContent
              card={card}
              ownerColor={ownerColor}
              buildingLevel={cardLevel}
              themeId={themeId || 'default'}
              layoutCellWidth={layoutCellWidth}
              layoutCellHeight={layoutCellHeight}
            />
            
            {/* Mortgaged indicator - positioned at bottom */}
            {cardLevel === -1 && (
              <div
                className="absolute inset-0 z-30 pointer-events-none"
                style={{
                  borderRadius,
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                }}
              >
                {/* Icon container at bottom */}
                <div 
                  className={cn(
                    "absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center justify-center",
                    "rounded-full bg-black/60 p-1.5",
                    isMortgaging && "animate-mortgage-appear"
                  )}
                >
                  <HandCoins 
                    className="text-amber-400 drop-shadow-lg"
                    style={{
                      width: 'clamp(12px, calc(var(--card-width) * 0.25), 24px)',
                      height: 'clamp(12px, calc(var(--card-width) * 0.25), 24px)',
                    }}
                    strokeWidth={2}
                  />
                </div>
              </div>
            )}
            
            {/* Owner indicator strip at bottom */}
            {
              <div
                className="absolute bottom-0 left-0 right-0 transition-all duration-300 pointer-events-none"
                style={{
                  height: ownerColor ? 'clamp(5px, calc(var(--card-width) * 0.08), 12px)' : 0,
                  backgroundColor: ownerColor || 'transparent',
                  borderRadius: `0 0 ${borderRadius}px ${borderRadius}px`,
                  opacity: ownerColor ? 1 : 0,
                  boxShadow: ownerColor ? `0 -2px 10px ${ownerColor}40` : 'none',
                }}
              />
            }
          </div>
        </PopoverTrigger>

        <CardDetailsPopover
          card={card}
          cardLevel={cardLevel}
          canBuild={canBuild}
          canDemolish={canDemolish}
          isMortgageable={isMortgageable}
          isCreatorMode={isCreatorMode}
          isCountryCard={isCountryCard}
          isCurrentUserOwner={isCurrentUserOwner}
          position={position}
          ownerName={ownerName}
          ownerColor={ownerColor}
          popoverStyle={themeConfig?.popover}
          themeId={themeId}
        />
      </Popover>
    </div>
  )
}, (prevProps, nextProps) => {
  return (
    prevProps.direction === nextProps.direction &&
    prevProps.card?.name === nextProps.card?.name &&
    prevProps.card?.icon === nextProps.card?.icon &&
    prevProps.dirClass === nextProps.dirClass &&
    prevProps.isMortgageable === nextProps.isMortgageable &&
    prevProps.position === nextProps.position &&
    prevProps.themeId === nextProps.themeId
  )
})

MonopolyCard.displayName = 'MonopolyCard'

export default MonopolyCard