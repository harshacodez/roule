import { memo } from 'react'
import type { CardDimensionsProps } from '../types'

interface PositionBadgeProps extends CardDimensionsProps {
  position: number
}

export const PositionBadge = memo(({ position, cardWidth }: PositionBadgeProps) => {
  return (
    <div 
      className="absolute -top-4 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
      style={{ fontSize: Math.max(8, Math.min(11, cardWidth * 0.15)) }}
    >
      <span className="px-1.5 py-0.5 rounded-full bg-primary/90 text-primary-foreground font-bold tabular-nums shadow-md">
        {position}
      </span>
    </div>
  )
})

PositionBadge.displayName = 'PositionBadge'
