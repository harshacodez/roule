import { getCardDataByDirection } from '@/data/monopolyThemes'
import MonopolyCard from '@/components/boards/board-components/monopoly/MonopolyCard'
import { memo, useMemo } from 'react'
import type { MonopolyThemeConfig } from '@/components/boards/board-components/monopoly/themes/types'

interface RowProps {
  dirn: string
  /** Theme config for card styling (optional). */
  themeConfig?: MonopolyThemeConfig | null
  /** Theme id for card data (e.g. 'default', 'ancient'). Defaults to 'default'. */
  themeId?: string
}

// Calculate starting position based on direction and theme (card counts vary by theme)
const getStartPosition = (direction: string, themeId: string): number => {
  const theme = themeId || 'default'
  const topLen = getCardDataByDirection('top', theme).length
  const rightLen = getCardDataByDirection('right', theme).length
  const bottomLen = getCardDataByDirection('bottom', theme).length

  const jailPos = topLen + 1
  const vacationPos = jailPos + rightLen + 1
  const goToJailPos = vacationPos + bottomLen + 1

  switch (direction) {
    case 'top':
      return 1 // Starts after GO(0)
    case 'right':
      return jailPos + 1 // Starts after Jail
    case 'bottom':
      return vacationPos + 1
    case 'left':
      return goToJailPos + 1 // Starts after GoToJail
    default:
      return 0
  }
}

// ✅ PERF FIX: Pre-compute container classes — these are static lookups, no need for useMemo
const CONTAINER_CLASSES: Record<string, string> = {
  top: 'w-full h-[15%] flex justify-center items-center absolute top-0 left-0 overflow-visible z-10',
  left: 'h-[15%] w-full -rotate-90 origin-bottom-left translate-x-[15%] absolute bottom-0 right-0 flex flex-col justify-center items-center overflow-visible z-10',
  right: 'h-[15%] w-full rotate-90 origin-bottom-right -translate-x-[15%] absolute bottom-0 right-0 flex flex-col justify-center items-center overflow-visible z-10',
  bottom: 'w-full h-[15%] absolute bottom-0 left-0 flex justify-center items-center overflow-visible z-10',
}

const MonopolyRow = ({ dirn, themeConfig, themeId = 'default' }: RowProps) => {
  const direction = dirn as 'top' | 'right' | 'bottom' | 'left' | 'corner'
  
  // Cards for this row from the selected theme (default or ancient)
  const cards = useMemo(() => getCardDataByDirection(direction, themeId) || [], [direction, themeId])
  
  const startPos = useMemo(() => getStartPosition(direction, themeId), [direction, themeId])
  
  const containerClass = CONTAINER_CLASSES[dirn] || CONTAINER_CLASSES.top

  // Cards themselves are `flex-1`, so each card gets an equal share.
  // Using flex natively ensures dimensions are smoothly updated without Prop-drilling floating point math!
  
  return (
    <div className={containerClass}>
      <div
        className="h-full min-h-0 min-w-0 grid items-stretch overflow-visible rounded-md bg-[#101018]"
        style={{
          width: '70%',
          gridTemplateColumns: `repeat(${Math.max(cards.length, 1)}, minmax(0, 1fr))`,
          direction: direction === 'bottom' ? 'rtl' : 'ltr',
          columnGap: 0,
          rowGap: 0,
        }}
      >
        {cards.map((card, index) => (
          <MonopolyCard 
            key={`card-${startPos + index}`} 
            card={card} 
            direction={direction} 
            dirClass={`card-${dirn}`}
            position={startPos + index}
            themeConfig={themeConfig}
            themeId={themeId}
          />
        ))}
      </div>
    </div>
  )
}

export default memo(MonopolyRow, (prevProps, nextProps) => {
  return (
    prevProps.dirn === nextProps.dirn &&
    prevProps.themeConfig === nextProps.themeConfig &&
    prevProps.themeId === nextProps.themeId
  )
})
