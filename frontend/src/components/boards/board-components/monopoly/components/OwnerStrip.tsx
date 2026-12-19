import { memo } from 'react'

interface OwnerStripProps {
  ownerColor?: string  // Made optional
  cardWidth: number
  borderRadius: number
}

export const OwnerStrip = memo(({ ownerColor, cardWidth, borderRadius }: OwnerStripProps) => (
  <div
    className="absolute bottom-0 left-0 right-0 transition-opacity duration-200"
    style={{ 
      height: Math.max(3, cardWidth * 0.04),
      backgroundColor: ownerColor || 'transparent',
      borderRadius: `0 0 ${borderRadius}px ${borderRadius}px`,
      opacity: ownerColor ? 1 : 0,  // Hide when no owner, but element stays in DOM
      pointerEvents: ownerColor ? 'auto' : 'none',
    }}
  />
))

OwnerStrip.displayName = 'OwnerStrip'

