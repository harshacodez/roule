import { useEffect, useRef, useState } from 'react'
import ReverseCard from './reverseCard'
import type { ThemeName } from './themes/front'
import UnoCard, { type UnoCardProps } from './unoCard'

interface Point {
  x: number
  y: number
}

interface FlyingCardProps {
  startPos: Point
  endPos: Point
  onComplete: () => void
  cardData?: UnoCardProps
  targetScale?: number
  theme?: ThemeName
  /** 'error' = red glow + shake when card returns to hand (rejected play) */
  variant?: 'normal' | 'error'
}

/**
 * High-performance flying card using Web Animations API.
 * Pre-calculates all keyframes before animation starts.
 */
export default function FlyingCard({
  startPos,
  endPos,
  onComplete,
  cardData,
  targetScale = 1,
  theme = 'classic',
  variant = 'normal',
}: FlyingCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const [isFlipped, setIsFlipped] = useState(false)
  const isError = variant === 'error'

  useEffect(() => {
    const element = cardRef.current
    if (!element) return

    const duration = isError ? 700 : 600
    const easing = isError ? 'cubic-bezier(0.34, 1.56, 0.64, 1)' : 'cubic-bezier(0.32, 0.72, 0, 1)'

    const keyframes: Keyframe[] = [
      {
        transform: `translate(${startPos.x}px, ${startPos.y}px) scale(0.5) rotate(0deg)`,
        offset: 0,
      },
      {
        transform: `translate(${endPos.x}px, ${endPos.y}px) scale(${targetScale}) rotate(360deg)`,
        offset: 1,
      },
    ]

    const animation = element.animate(keyframes, {
      duration,
      easing,
      fill: 'forwards',
    })

    animation.onfinish = () => {
      if (isError && element) {
        // Shake + red flash on landing
        element.animate(
          [
            { transform: `translate(${endPos.x}px, ${endPos.y}px) scale(${targetScale}) rotate(360deg)` },
            { transform: `translate(${endPos.x - 6}px, ${endPos.y}px) scale(${targetScale}) rotate(360deg)` },
            { transform: `translate(${endPos.x + 8}px, ${endPos.y}px) scale(${targetScale}) rotate(360deg)` },
            { transform: `translate(${endPos.x - 4}px, ${endPos.y}px) scale(${targetScale}) rotate(360deg)` },
            { transform: `translate(${endPos.x}px, ${endPos.y}px) scale(${targetScale}) rotate(360deg)` },
          ],
          { duration: 400, easing: 'ease-out' }
        ).onfinish = () => onComplete()
      } else {
        onComplete()
      }
    }

    if (cardData) {
      const flipTimer = setTimeout(() => setIsFlipped(true), isError ? 150 : 250)
      return () => clearTimeout(flipTimer)
    }
  }, [startPos, endPos, targetScale, onComplete, cardData, isError])

  // Flip animation using Web Animations API
  useEffect(() => {
    if (!innerRef.current || !isFlipped) return

    innerRef.current.animate(
      [
        { transform: 'rotateY(0deg)' },
        { transform: 'rotateY(180deg)' },
      ],
      {
        duration: 300,
        easing: 'ease-out',
        fill: 'forwards',
      }
    )
  }, [isFlipped])

  return (
    <div
      ref={cardRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        transform: `translate(${startPos.x}px, ${startPos.y}px) scale(0.5)`,
        zIndex: 9999,
        pointerEvents: 'none',
        willChange: 'transform',
        backfaceVisibility: 'hidden',
        boxShadow: isError ? '0 0 24px rgba(239, 68, 68, 0.7), 0 0 48px rgba(239, 68, 68, 0.4)' : undefined,
        borderRadius: isError ? '8px' : undefined,
      }}
      className={`w-[70px] aspect-[0.7] ${isError ? 'ring-2 ring-red-500 ring-opacity-90' : ''}`}
    >
      <div
        ref={innerRef}
        className="w-full h-full relative"
        style={{
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        {/* Back of card (ReverseCard) */}
        <div
          className="absolute inset-0"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <ReverseCard className="shadow-2xl" theme={theme} />
        </div>

        {/* Front of card (UnoCard) - Rotated 180 initially */}
        {cardData && (
          <div
            className="absolute inset-0"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <UnoCard {...cardData} isDraggable={false} className="shadow-2xl" theme={theme} />
          </div>
        )}
      </div>
    </div>
  )
}
