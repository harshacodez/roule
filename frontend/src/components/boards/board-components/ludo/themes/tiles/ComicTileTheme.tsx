import React from 'react'
import {
  ArrowUp,
  StarIcon,
  arrowPositions,
  arrowRotations,
  coloredPositions,
  safeZones,
  type LudoTileThemeProps,
} from './types'

// Comic book color config matching ComicTheme
const comicColorConfig = {
  blue: {
    baseColor: '#1e3a5f',
    midColor: '#2d5a8a',
    lightDot: '#4a7ab5',
    accentColor: '#6b9fd4',
    shadowColor: '#0f1d2f',
    outlineColor: '#0a1420',
  },
  yellow: {
    baseColor: '#8b6914',
    midColor: '#a8801a',
    lightDot: '#c9a227',
    accentColor: '#e6bc3a',
    shadowColor: '#4a3608',
    outlineColor: '#2d2005',
  },
  red: {
    baseColor: '#8b1a1a',
    midColor: '#a82828',
    lightDot: '#c94444',
    accentColor: '#e65c5c',
    shadowColor: '#3d0c0c',
    outlineColor: '#280808',
  },
  green: {
    baseColor: '#1a5c2e',
    midColor: '#238b3f',
    lightDot: '#3d9955',
    accentColor: '#52b86c',
    shadowColor: '#0d2e17',
    outlineColor: '#081a0e',
  },
}

// Comic style hex colors for icons
const comicTailToHex = {
  blue: '#4a7ab5',
  yellow: '#c9a227',
  red: '#c94444',
  green: '#3d9955',
}

const ComicTileThemeComponent: React.FC<LudoTileThemeProps> = ({ position, color }) => {
  const isColored = coloredPositions.includes(position)
  const isSafeZone = safeZones.includes(position)
  const isArrow = arrowPositions.includes(position)
  const config = comicColorConfig[color as keyof typeof comicColorConfig]

  return (
    <div
      className={`h-full w-full ludo-tile-${position} relative overflow-hidden`}
      style={{
        background: isColored
          ? `linear-gradient(135deg, ${config.lightDot} 0%, ${config.baseColor} 100%)`
          : '#f5f5f0',
        border: `1.5px solid #0a0a0a`,
        boxShadow: isColored
          ? `inset 1px 1px 0 ${config.accentColor}40, inset -1px -1px 0 ${config.shadowColor}`
          : 'inset 1px 1px 0 rgba(255,255,255,0.8), inset -1px -1px 0 rgba(0,0,0,0.1)',
      }}
    >
      {/* Halftone dots overlay for colored tiles */}
      {isColored && (
        <div
          className="pointer-events-none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `radial-gradient(
              circle,
              ${config.accentColor} 1px,
              transparent 1px
            )`,
            backgroundSize: '4px 4px',
            opacity: 0.4,
          }}
        />
      )}

      {/* Secondary shadow dots for colored tiles */}
      {isColored && (
        <div
          className="pointer-events-none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `radial-gradient(
              circle,
              ${config.shadowColor} 0.5px,
              transparent 0.5px
            )`,
            backgroundSize: '4px 4px',
            backgroundPosition: '2px 2px',
            opacity: 0.3,
          }}
        />
      )}

      {/* Subtle halftone for white tiles */}
      {!isColored && (
        <div
          className="pointer-events-none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `radial-gradient(
              circle,
              rgba(0,0,0,0.08) 0.5px,
              transparent 0.5px
            )`,
            backgroundSize: '3px 3px',
          }}
        />
      )}

      {/* Content layer */}
      <div className="flex justify-center items-center h-full w-full relative pointer-events-none">
        {isSafeZone ? (
          <div
            style={{
              filter: 'drop-shadow(1px 1px 0 rgba(0,0,0,0.3))',
            }}
          >
            <StarIcon
              stroke={comicTailToHex[color as keyof typeof comicTailToHex]}
              fill="none"
              strokeWidth={2.5}
              className="w-[70%] h-[70%]"
              style={{
                filter: 'drop-shadow(0.5px 0.5px 0 rgba(0,0,0,0.2))',
              }}
            />
          </div>
        ) : isArrow ? (
          <div
            style={{
              filter: 'drop-shadow(1px 1px 0 rgba(0,0,0,0.3))',
            }}
          >
            <ArrowUp
              stroke={comicTailToHex[color as keyof typeof comicTailToHex]}
              fill="none"
              strokeWidth={3}
              className={`w-[60%] h-[60%] ${arrowRotations[position]}`}
            />
          </div>
        ) : null}
      </div>

      {/* Corner accent for safe zones */}
      {isSafeZone && (
        <>
          <div
            className="pointer-events-none"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '4px',
              height: '4px',
              backgroundColor: config.accentColor,
              borderRight: `1px solid ${config.shadowColor}`,
              borderBottom: `1px solid ${config.shadowColor}`,
            }}
          />
          <div
            className="pointer-events-none"
            style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              width: '4px',
              height: '4px',
              backgroundColor: config.shadowColor,
              borderLeft: `1px solid ${config.accentColor}`,
              borderTop: `1px solid ${config.accentColor}`,
            }}
          />
        </>
      )}
    </div>
  )
}

export const ComicTileTheme = React.memo(ComicTileThemeComponent)
