import { Home, Hotel } from 'lucide-react'
import { memo } from 'react'
import { MAX_BUILD_LEVEL } from '../constants'
import type { CardDimensionsProps } from '../types'

interface BuildingIndicatorProps extends CardDimensionsProps {
  level: number
}

// ALWAYS renders to prevent DOM changes from affecting parent styles
// Level mapping: -1=mortgaged, 0=owned base (no buildings), 1-4=houses, 5=hotel
export const BuildingIndicator = memo(({ level, cardWidth }: BuildingIndicatorProps) => {
  // Only show indicator when there are actual buildings (level > 0)
  const isVisible = level > 0
  const iconSize = Math.max(8, Math.min(12, cardWidth * 0.12))
  const padding = Math.max(2, cardWidth * 0.03)

  return (
    <div 
      className="absolute bottom-1 right-1 flex items-center gap-px bg-black/70 text-white rounded-full backdrop-blur-sm z-20 transition-all duration-200"
      style={{ 
        padding: `${padding}px ${padding * 1.5}px`,
        // Control visibility via opacity and scale - element always in DOM
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'scale(1)' : 'scale(0.5)',
        pointerEvents: isVisible ? 'auto' : 'none',
      }}
    >
      {/* Houses: level 1-4 */}
      {level >= 1 && level <= 4 && (
        <>
          <span style={{ fontSize: `${iconSize}px`, fontWeight: 700, lineHeight: 1 }}>{level}</span>
          <Home style={{ width: iconSize, height: iconSize }} strokeWidth={2.5} />
        </>
      )}
      {/* Hotel: level 5 */}
      {level === MAX_BUILD_LEVEL && (
        <Hotel style={{ width: iconSize * 1.2, height: iconSize * 1.2 }} strokeWidth={2.5} />
      )}
    </div>
  )
})

BuildingIndicator.displayName = 'BuildingIndicator'

