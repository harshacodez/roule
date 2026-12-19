import { memo } from 'react'
import type { MonopolyJailThemeStyle } from './themes/types'

/**
 * JailCornerCard - Renders the jail cell background and visual elements.
 * When jailStyle is provided (e.g. space theme), uses themed background, label, and frame.
 * Tokens are rendered by GamePiecesLayer for smooth animations.
 * The bars overlay is rendered separately at a higher z-index.
 */
interface JailCornerCardProps {
  jailStyle?: MonopolyJailThemeStyle | null
}

const JailCornerCard = memo(function JailCornerCard({ jailStyle }: JailCornerCardProps) {
  const background = jailStyle?.background ?? `
    radial-gradient(ellipse at 30% 30%, rgba(35, 28, 28, 1) 0%, rgba(18, 14, 14, 1) 70%, rgba(10, 8, 8, 1) 100%)
  `
  const boxShadow = jailStyle?.boxShadow ?? `
    inset 0 0 30px rgba(0, 0, 0, 0.8),
    inset 0 2px 4px rgba(255, 255, 255, 0.03),
    0 4px 12px rgba(0, 0, 0, 0.6)
  `
  const border = jailStyle?.border
  const innerBorder = jailStyle?.innerBorder ?? '1px solid rgba(60, 50, 50, 0.4)'

  return (
    <div
      card-name="Jail"
      className="h-[15%] w-[15%] absolute !rounded-lg overflow-hidden top-0 right-0 corner-card corner-card-tr"
      style={{
        background,
        boxShadow,
        ...(border && { border }),
      }}
    >
      <span
        aria-hidden
        className="monopoly-token-midpoint pointer-events-none absolute left-1/2 top-1/2 z-[6] -translate-x-1/2 -translate-y-1/2 w-px h-px overflow-hidden opacity-0"
      />
      {/* Brick/Stone wall texture — only when not themed */}
      {!jailStyle && (
      <div 
        className="absolute inset-0 opacity-[0.08] pointer-events-none"
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 8px,
              rgba(0,0,0,0.3) 8px,
              rgba(0,0,0,0.3) 9px
            ),
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 16px,
              rgba(0,0,0,0.2) 16px,
              rgba(0,0,0,0.2) 17px
            )
          `,
        }}
      />
      )}

      {/* Dark vignette corners — only when not themed */}
      {!jailStyle && (
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.5) 100%)
          `,
        }}
      />
      )}

      {/* Subtle rust/grime texture overlay — only when not themed */}
      {!jailStyle && (
      <div 
        className="absolute inset-0 opacity-[0.15] pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
      )}

      {/* Top edge shadow for depth */}
      <div 
        className="absolute top-0 left-0 right-0 h-3 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, rgba(0,0,0,0.4) 0%, transparent 100%)',
          zIndex: 5,
        }}
      />

      {/* Inner frame/border effect */}
      <div 
        className="absolute inset-1 rounded-md pointer-events-none"
        style={{
          border: innerBorder,
          boxShadow: jailStyle ? 'inset 0 0 12px rgba(0,0,0,0.4)' : 'inset 0 0 10px rgba(0,0,0,0.3)',
          zIndex: 6,
        }}
      />

      {/* Ancient dungeon overlays — only for ancient theme */}
      {jailStyle?.barsVariant === 'ancient' && (
        <>
          {/* Sandstone brick wall pattern */}
          <div
            className="absolute inset-0 opacity-[0.12] pointer-events-none"
            style={{
              backgroundImage: `
                repeating-linear-gradient(
                  0deg,
                  transparent,
                  transparent 10px,
                  rgba(212, 175, 85, 0.3) 10px,
                  rgba(212, 175, 85, 0.3) 11px
                ),
                repeating-linear-gradient(
                  90deg,
                  transparent,
                  transparent 18px,
                  rgba(212, 175, 85, 0.2) 18px,
                  rgba(212, 175, 85, 0.2) 19px
                )
              `,
              zIndex: 2,
            }}
          />

          {/* Hieroglyphic wall engravings */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 15 L25 10 L30 15 L25 20 Z' fill='rgba(212,175,85,0.06)'/%3E%3Ccircle cx='70' cy='30' r='5' fill='none' stroke='rgba(212,175,85,0.05)' stroke-width='0.5'/%3E%3Cpath d='M50 70 L55 65 L55 75 Z' fill='rgba(212,175,85,0.04)'/%3E%3Cpath d='M15 60 L20 55 L20 65 Z' fill='rgba(212,175,85,0.05)'/%3E%3Ccircle cx='80' cy='75' r='3' fill='none' stroke='rgba(212,175,85,0.04)' stroke-width='0.5'/%3E%3C/svg%3E")`,
              backgroundSize: '50px 50px',
              opacity: 0.9,
              zIndex: 3,
            }}
          />

          {/* Flickering torch glow — top-left corner */}
          <div
            className="absolute pointer-events-none animate-ancient-torch-flicker"
            style={{
              left: '-5%',
              top: '5%',
              width: '50%',
              height: '50%',
              background: 'radial-gradient(ellipse at 0% 0%, rgba(255, 180, 60, 0.12) 0%, rgba(255, 140, 40, 0.05) 40%, transparent 70%)',
              zIndex: 4,
            }}
          />

          {/* Torch glow — bottom-right corner */}
          <div
            className="absolute pointer-events-none animate-ancient-torch-flicker-alt"
            style={{
              right: '-5%',
              bottom: '10%',
              width: '45%',
              height: '45%',
              background: 'radial-gradient(ellipse at 100% 100%, rgba(255, 180, 60, 0.1) 0%, rgba(255, 140, 40, 0.04) 40%, transparent 70%)',
              zIndex: 4,
            }}
          />

          {/* Warm amber vignette */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at center, transparent 30%, rgba(40, 25, 8, 0.4) 100%)',
              zIndex: 5,
            }}
          />
        </>
      )}

      {/* JAIL label is rendered on top of bars by JailBarsOverlay for correct layering */}
    </div>
  )
})

JailCornerCard.displayName = 'JailCornerCard'

export default JailCornerCard
