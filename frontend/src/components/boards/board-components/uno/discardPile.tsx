import { useDragStore } from '@/stores/dragStore'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ThemeName } from './themes/front'
import UnoCard, { type UnoCardProps } from './unoCard'

interface DiscardPileProps {
  pile: UnoCardProps[]
  onDrop: (card: UnoCardProps) => boolean
  onTap: () => boolean
  canTap?: boolean
  /** Default theme for cards in the stack (e.g. when theme is unknown after refresh) */
  theme?: ThemeName
  /** Theme for the top (last played) card only — uses the deck theme of the player who played it; client-side only, fallback to theme when missing */
  topCardTheme?: ThemeName
}

export default function DiscardPile({ pile, onDrop, onTap, canTap, theme = 'classic', topCardTheme }: DiscardPileProps) {
  const pileRef = useRef<HTMLDivElement>(null)
  const [dropStatus, setDropStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const isDragging = useDragStore((state) => state.isDragging)
  const setIsDragging = useDragStore((state) => state.setIsDragging)
  const [isOver, setIsOver] = useState(false)
  const canDrop = true // You can add custom logic here if needed

  useEffect(() => {
    if (dropStatus !== 'idle') {
      const timer = setTimeout(() => setDropStatus('idle'), 500)
      return () => clearTimeout(timer)
    }
  }, [dropStatus])

  // Defensive: if drag state flips to false but we didn't receive a drag-leave event,
  // don't keep the "drop here" overlay visible.
  useEffect(() => {
    if (!isDragging) setIsOver(false)
  }, [isDragging])

  // Extra defensive cleanup:
  // Some browsers / touch flows can miss drag-leave, leaving Zustand's isDragging "stuck".
  // Clear on drag end + drop at the document level.
  useEffect(() => {
    const clearDragUi = () => {
      setIsOver(false)
      setIsDragging(false)
    }

    window.addEventListener('dragend', clearDragUi)
    window.addEventListener('drop', clearDragUi)

    return () => {
      window.removeEventListener('dragend', clearDragUi)
      window.removeEventListener('drop', clearDragUi)
    }
  }, [setIsDragging])

  const handleTap = () => {
    if (canTap) {
      const success = onTap()
      setDropStatus(success ? 'success' : 'error')
    }
  }

  // Handle drag over
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsOver(true)
  }

  const handleDragLeave = () => {
    setIsOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsOver(false)
    setIsDragging(false)

    try {
      const cardData = JSON.parse(e.dataTransfer.getData('application/json'))
      if (cardData) {
        const success = onDrop(cardData)
        setDropStatus(success ? 'success' : 'error')
      }
    } catch (error) {
      console.error('Failed to parse dropped card data:', error)
      setDropStatus('error')
    }
  }

  const isActive = isOver && canDrop
  const lastCard = pile.length > 0 ? pile[pile.length - 1] : null
  const isTapTarget = canTap && !isDragging

  // Get up to 3 previous cards to show as stack
  const stackedCards = useMemo(() => {
    return pile.slice(Math.max(0, pile.length - 3)) // Reduced from 7 to 3 for mobile performance
  }, [pile])

  // Seeded random for consistent-ish random placements
  const seededRandom = (seed: number) => {
    const x = Math.sin(seed) * 10000
    return x - Math.floor(x)
  }

  return (
    <div
      ref={pileRef}
      onClick={handleTap}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{ zIndex: isDragging ? 60 : 'auto' }}
      className={`relative aspect-[0.7] md:max-h-[120px] md:max-w-[84px] max-h-[100px] max-w-[70px] w-full rounded-lg flex items-center justify-center transition-all duration-300 transform cursor-pointer ${
        dropStatus !== 'idle'
          ? 'scale-105'
          : isActive
            ? 'scale-105'
            : isTapTarget
              ? 'scale-105'
              : ''
      }`}
    >
      {/* Stacked cards display */}
      <div className="relative w-full h-full">
        {stackedCards.length > 0 ? (
          <>
            {/* Show stacked cards */}
            {stackedCards.map((card, index) => {
              const offset = stackedCards.length - index - 1
              const seed = parseInt(card.id?.replace(/[^0-9]/g, '') || `${index}`, 10)
              const randomRotation = (seededRandom(seed) - 0.5) * 20 // -10 to 10 degrees
              const randomXOffset = (seededRandom(seed * 2) - 0.5) * 5 // -2.5px to 2.5px
              const randomYOffset = (seededRandom(seed * 3) - 0.5) * 5 // -2.5px to 2.5px
              const isTopCard = index === stackedCards.length - 1
              const cardTheme = isTopCard && topCardTheme ? topCardTheme : theme

              return (
                <div
                  key={`${card.id || 'card'}-${index}`}
                  className="absolute inset-0"
                  style={{
                    transform: `translate(${randomXOffset}px, ${
                      randomYOffset - offset * 2
                    }px) rotate(${randomRotation}deg)`,
                    zIndex: index,
                  }}
                >
                  <UnoCard {...card} isDraggable={false} theme={cardTheme} />
                </div>
              )
            })}
          </>
        ) : (
          <div className="w-full h-full rounded-lg bg-gradient-to-br from-slate-50 to-slate-200 flex items-center justify-center">
            <span className="text-slate-600 text-sm font-medium">Empty</span>
          </div>
        )}
      </div>

      {/* Show during the whole drag session; highlight when dragging over the pile */}
      {isDragging && dropStatus === 'idle' && (
        <div
          className={`absolute inset-0 flex items-center justify-center bg-white/95 rounded-lg z-50 border shadow-md transition-all ${
            isActive ? 'border-indigo-400 scale-105' : 'border-gray-300 scale-100'
          }`}
        >
          <div className="flex flex-col items-center space-y-0.5 py-1">
            {/* Arrow down icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-5 w-5 animate-bounce ${isActive ? 'text-indigo-500' : 'text-gray-500'}`}
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
            <span
              className={`font-semibold text-sm bg-clip-text text-transparent ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600'
                  : 'bg-gradient-to-r from-gray-600 to-gray-800'
              }`}
            >
              Drop here
            </span>
          </div>
        </div>
      )}

      {/* Enhanced "Tap here" message */}
      {lastCard && isTapTarget && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/95 rounded-lg z-50 border border-teal-300 shadow-md">
          <div className="flex flex-col items-center space-y-0.5 py-1">
            {/* Finger tap icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-teal-500"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <span className="font-semibold text-sm bg-gradient-to-r from-teal-600 to-emerald-500 bg-clip-text text-transparent">
              Tap here
            </span>
          </div>
        </div>
      )}

      {/* Show success indicator on drop */}
      {dropStatus === 'success' && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/90 rounded-lg z-50 border border-emerald-300">
          <span className="text-emerald-600 text-2xl font-bold">✓</span>
        </div>
      )}
      {dropStatus === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/90 rounded-lg z-50 border border-red-400">
          <span className="text-red-600 text-2xl font-bold">✗</span>
        </div>
      )}
    </div>
  )
}
