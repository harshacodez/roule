import { memo, useEffect, useRef, useState } from 'react'
import type { MonopolyJailThemeStyle } from './themes/types'

/**
 * JailBarsOverlay - Renders prison bars on top of jailed player tokens.
 * When jailStyle.barsVariant === 'energy', renders glowing force-field style bars.
 * Positioned absolutely over the jail corner card.
 * When fillContainer is true (e.g. board creator), fills the parent instead of measuring .corner-card-tr.
 */
interface JailBarsOverlayProps {
  jailStyle?: MonopolyJailThemeStyle | null
  /** When true, fill the parent (e.g. .creator-jail-cell). Use in board creator where overlay is inside a fixed cell. */
  fillContainer?: boolean
}

const JailBarsOverlay = memo(function JailBarsOverlay({ jailStyle, fillContainer = false }: JailBarsOverlayProps) {
  const [position, setPosition] = useState<{ left: number; top: number; width: number; height: number } | null>(null)
  const observerRef = useRef<ResizeObserver | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (fillContainer) {
      setPosition((prev) => {
        const next = { left: 0, top: 0, width: 100, height: 100 }
        if (
          prev &&
          prev.left === next.left &&
          prev.top === next.top &&
          prev.width === next.width &&
          prev.height === next.height
        ) {
          return prev
        }
        return next
      })
      return
    }

    const updatePosition = () => {
      // Scope to THIS board: when multiple boards exist (e.g. preview + game),
      // querySelector would mix card from one and board from another → wrong offset.
      const board = containerRef.current?.closest('.monopoly-board') ?? document.querySelector('.monopoly-board')
      const jailCard = board?.querySelector('.corner-card-tr') ?? null

      if (jailCard && board) {
        const cardRect = jailCard.getBoundingClientRect()
        const boardRect = board.getBoundingClientRect()

        const next = {
          left: Math.round(cardRect.left - boardRect.left),
          top: Math.round(cardRect.top - boardRect.top),
          width: Math.round(cardRect.width),
          height: Math.round(cardRect.height),
        }
        setPosition((prev) => {
          if (
            prev &&
            prev.left === next.left &&
            prev.top === next.top &&
            prev.width === next.width &&
            prev.height === next.height
          ) {
            return prev
          }
          return next
        })
      }
    }

    // Initial position (after ref is attached)
    updatePosition()

    const board = containerRef.current?.closest('.monopoly-board') ?? document.querySelector('.monopoly-board')
    if (board) {
      observerRef.current = new ResizeObserver(updatePosition)
      observerRef.current.observe(board)
    }

    window.addEventListener('resize', updatePosition)

    return () => {
      window.removeEventListener('resize', updatePosition)
      observerRef.current?.disconnect()
    }
  }, [fillContainer])

  const isEnergy = jailStyle?.barsVariant === 'energy'
  const isAncient = jailStyle?.barsVariant === 'ancient'
  const box = position ?? { left: 0, top: 0, width: 0, height: 0 }
  const isMobile = fillContainer ? false : (box.width > 0 ? box.width < 50 : false)

  // When fillContainer, use % so we fill the parent; otherwise use px from measured rect
  const positionStyle = fillContainer
    ? { left: 0, top: 0, width: '100%', height: '100%' as const }
    : { left: box.left, top: box.top, width: box.width, height: box.height }

  // Label styles (match JailCornerCard so "Jail" text appears on top of bars)
  const labelBackground = jailStyle?.labelBackground ?? 'linear-gradient(180deg, rgba(40,35,35,0.9) 0%, rgba(25,20,20,0.95) 100%)'
  const labelColor = jailStyle?.labelColor ?? '#e5e5e5'
  const labelBorder = jailStyle?.labelBorder ?? '1px solid rgba(80,70,70,0.5)'
  const labelBoxShadow = jailStyle?.labelBoxShadow ?? '0 2px 4px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.05)'

  return (
    <div
      ref={containerRef}
      className="jail-bars-overlay absolute pointer-events-none overflow-hidden rounded-lg"
      style={{
        zIndex: 55, // Above GamePiecesLayer (50) but below UI elements
        ...positionStyle,
        visibility: position ? 'visible' : 'hidden',
      }}
    >
      {isEnergy ? (
        /* Energy / force-field bars — space theme */
        <>
          {[...Array(5)].map((_, i) => {
            const positionPct = 12 + (i * 19)
            return (
              <div
                key={`energy-v-${i}`}
                className="absolute top-0 bottom-0"
                style={{
                  left: `${positionPct}%`,
                  width: isMobile ? '1.5px' : '3px',
                  background: 'linear-gradient(180deg, transparent 0%, rgba(80, 180, 255, 0.15) 20%, rgba(100, 200, 255, 0.7) 50%, rgba(80, 180, 255, 0.15) 80%, transparent 100%)',
                  boxShadow: '0 0 8px rgba(80, 180, 255, 0.6), 0 0 16px rgba(80, 180, 255, 0.3)',
                  borderRadius: '2px',
                }}
              />
            )
          })}
          {[25, 50, 75].map((top, i) => (
            <div
              key={`energy-h-${i}`}
              className="absolute left-0 right-0"
              style={{
                top: `${top}%`,
                height: isMobile ? '1px' : '2px',
                background: 'linear-gradient(90deg, transparent 0%, rgba(80, 180, 255, 0.2) 15%, rgba(100, 200, 255, 0.6) 50%, rgba(80, 180, 255, 0.2) 85%, transparent 100%)',
                boxShadow: '0 0 6px rgba(80, 180, 255, 0.5)',
              }}
            />
          ))}
        </>
      ) : isAncient ? (
        /* Ancient sandstone & bronze bars — ancient theme */
        <>
          {/* Vertical sandstone bars with golden sheen */}
          {[...Array(5)].map((_, i) => {
            const positionPct = 12 + (i * 19)
            return (
              <div
                key={`ancient-v-${i}`}
                className="absolute top-0 bottom-0"
                style={{
                  left: `${positionPct}%`,
                  width: isMobile ? '2.5px' : '5px',
                  background: `
                    linear-gradient(90deg,
                      rgba(80, 55, 20, 0.9) 0%,
                      rgba(140, 105, 45, 0.95) 20%,
                      rgba(180, 145, 65, 0.98) 40%,
                      rgba(212, 175, 85, 1) 50%,
                      rgba(180, 145, 65, 0.98) 60%,
                      rgba(140, 105, 45, 0.95) 80%,
                      rgba(80, 55, 20, 0.9) 100%)
                  `,
                  boxShadow: `
                    2px 0 6px rgba(0, 0, 0, 0.5),
                    -1px 0 3px rgba(0, 0, 0, 0.3),
                    0 0 10px rgba(212, 175, 85, 0.25),
                    inset 1px 0 1px rgba(255, 230, 140, 0.2)
                  `,
                  borderRadius: '1px',
                }}
              >
                {/* Subtle hieroglyphic marks etched into bars */}
                {[20, 45, 70].map((markTop, mi) => (
                  <div
                    key={`mark-${i}-${mi}`}
                    className="absolute left-0 right-0"
                    style={{
                      top: `${markTop}%`,
                      height: '3px',
                      background: 'linear-gradient(90deg, transparent 20%, rgba(255, 230, 140, 0.15) 50%, transparent 80%)',
                    }}
                  />
                ))}
                {/* Golden highlight edge */}
                <div
                  className="absolute top-0 bottom-0 left-0 w-[1px]"
                  style={{
                    background: 'linear-gradient(180deg, rgba(255, 230, 140, 0.25) 0%, rgba(212, 175, 85, 0.1) 50%, rgba(255, 230, 140, 0.25) 100%)',
                  }}
                />
              </div>
            )
          })}

          {/* Horizontal bronze cross bars */}
          {[22, 52, 78].map((top, i) => (
            <div
              key={`ancient-h-${i}`}
              className="absolute left-0 right-0"
              style={{
                top: `${top}%`,
                height: isMobile ? '2px' : '4px',
                background: `
                  linear-gradient(180deg,
                    rgba(100, 70, 25, 0.85) 0%,
                    rgba(160, 120, 50, 0.95) 30%,
                    rgba(200, 160, 75, 0.98) 50%,
                    rgba(160, 120, 50, 0.95) 70%,
                    rgba(100, 70, 25, 0.85) 100%)
                `,
                boxShadow: `
                  0 2px 4px rgba(0, 0, 0, 0.5),
                  0 0 8px rgba(212, 175, 85, 0.15),
                  inset 0 1px 1px rgba(255, 230, 140, 0.12)
                `,
              }}
            />
          ))}

          {/* Golden rivet studs at bar intersections */}
          {[
            { top: '20%', left: '10%' },
            { top: '20%', right: '10%' },
            { top: '50%', left: '10%' },
            { top: '50%', right: '10%' },
            { top: '76%', left: '10%' },
            { top: '76%', right: '10%' },
          ].map((pos, i) => (
            <div
              key={`stud-${i}`}
              className={`absolute rounded-full ${isMobile ? 'w-[3px] h-[3px]' : 'w-[6px] h-[6px]'}`}
              style={{
                ...pos,
                background: 'radial-gradient(circle at 35% 35%, rgba(255, 230, 140, 0.9) 0%, rgba(212, 175, 85, 0.8) 40%, rgba(140, 100, 35, 0.9) 100%)',
                boxShadow: 'inset 0 1px 2px rgba(255, 240, 180, 0.3), 0 1px 3px rgba(0, 0, 0, 0.5), 0 0 6px rgba(212, 175, 85, 0.3)',
              }}
            />
          ))}

          {/* Ambient golden glow overlay */}
          <div
            className="absolute inset-0 pointer-events-none animate-ancient-jail-glow"
            style={{
              background: 'radial-gradient(ellipse at 50% 50%, rgba(212, 175, 85, 0.06) 0%, transparent 70%)',
            }}
          />
        </>
      ) : (
        /* Metal bars — default */
        <>
      {/* Vertical bars */}
      {[...Array(6)].map((_, i) => {
        const positionPct = 10 + (i * 16)
        return (
          <div
            key={`vbar-${i}`}
            className="absolute top-0 bottom-0"
            style={{
              left: `${positionPct}%`,
              width: isMobile ? '2px' : '4px',
              background: `
                linear-gradient(90deg, 
                  #2a2a2a 0%, 
                  #4a4a4a 20%,
                  #5a5a5a 35%,
                  #6a6a6a 50%, 
                  #5a5a5a 65%,
                  #4a4a4a 80%,
                  #2a2a2a 100%
                )
              `,
              boxShadow: `
                2px 0 4px rgba(0,0,0,0.6),
                -1px 0 2px rgba(0,0,0,0.4),
                inset 1px 0 1px rgba(255,255,255,0.1)
              `,
              borderRadius: '1px',
            }}
          >
            {/* Metallic highlight */}
            <div 
              className="absolute top-0 bottom-0 left-0 w-[1px]"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0.15) 100%)',
              }}
            />
          </div>
        )
      })}

      {/* Horizontal cross bars */}
      {[20, 50, 80].map((top, i) => (
        <div
          key={`hbar-${i}`}
          className="absolute left-0 right-0"
          style={{
            top: `${top}%`,
            height: isMobile ? '2.5px' : '5px',
            background: `
              linear-gradient(180deg, 
                #3a3a3a 0%, 
                #5a5a5a 30%,
                #6a6a6a 50%, 
                #5a5a5a 70%,
                #3a3a3a 100%
              )
            `,
            boxShadow: `
              0 2px 4px rgba(0,0,0,0.6),
              inset 0 1px 1px rgba(255,255,255,0.08)
            `,
          }}
        />
      ))}

      {/* Corner bolts/rivets */}
      {[
        { top: '18%', left: '8%' },
        { top: '18%', right: '8%' },
        { top: '48%', left: '8%' },
        { top: '48%', right: '8%' },
        { top: '78%', left: '8%' },
        { top: '78%', right: '8%' },
      ].map((pos, i) => (
        <div
          key={`bolt-${i}`}
          className={`absolute rounded-full ${isMobile ? 'w-1 h-1' : 'w-2 h-2'}`}
          style={{
            ...pos,
            background: 'radial-gradient(circle at 30% 30%, #6a6a6a 0%, #3a3a3a 60%, #2a2a2a 100%)',
            boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.15), 0 1px 2px rgba(0,0,0,0.5)',
          }}
        />
      ))}
        </>
      )}
      {/* JAIL label on top of bars so it stays readable */}
      <div
        className="absolute top-1 left-0 right-0 flex justify-center pointer-events-none"
        style={{ zIndex: 10 }}
      >
        <span
          className="text-[7px] md:text-[8px] lg:text-[10px] sm:text-[9px] font-black uppercase tracking-[0.2em] px-1 sm:px-2 py-0.5 rounded"
          style={{
            color: labelColor,
            textShadow: isEnergy
              ? '0 0 8px rgba(80, 140, 255, 0.5), 0 2px 4px rgba(0,0,0,0.6)'
              : isAncient
                ? '0 0 10px rgba(212, 175, 85, 0.6), 0 2px 4px rgba(0,0,0,0.7)'
                : '0 2px 4px rgba(0,0,0,0.8), 0 0 10px rgba(0,0,0,0.5)',
            background: labelBackground,
            border: labelBorder,
            boxShadow: labelBoxShadow,
          }}
        >
          Jail
        </span>
      </div>
    </div>
  )
})

JailBarsOverlay.displayName = 'JailBarsOverlay'

export default JailBarsOverlay
