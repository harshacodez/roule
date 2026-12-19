import { memo } from 'react'
import type { CardDimensionsProps } from '../types'

interface PriceBadgeProps extends CardDimensionsProps {
  price: number
}

export const PriceBadge = memo(({ price, cardWidth }: PriceBadgeProps) => {
  // Much smaller, proportional sizing
  const fontSize = Math.max(7, Math.max(cardWidth * 0.2, 10))
  
  return (
    <span
      className="saira bg-primary tracking-wider font-semibold p-[1px] rounded-xs text-white select-none"
      style={{ 
        lineHeight: 1,
        fontSize: `${fontSize}px`,
      }}
    >
      ${price}
    </span>
  )
})

PriceBadge.displayName = 'PriceBadge'
