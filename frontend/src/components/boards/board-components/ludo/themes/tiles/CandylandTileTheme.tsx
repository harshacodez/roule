import React from 'react'
import {
  StarIcon,
  arrowPositions,
  arrowRotations,
  coloredPositions,
  safeZones,
  tailToHex,
  type LudoTileThemeProps,
} from './types'

const candyColorClass: Record<string, string> = {
  blue: 'from-blue-500 via-blue-400 to-blue-500',
  yellow: 'from-yellow-500 via-yellow-400 to-yellow-500',
  red: 'from-red-500 via-red-400 to-red-500',
  green: 'from-green-500 via-green-400 to-green-500',
}

const CandyArrow = ({
  color: arrowColor,
  rotation,
  position,
}: {
  color: string
  rotation: string
  position: number
}) => (
  <div className={`relative w-[75%] h-[75%] ${rotation}`}>
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <defs>
        <linearGradient id={`candyArrowGradient-${position}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={arrowColor} stopOpacity="1" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.6" />
          <stop offset="100%" stopColor={arrowColor} stopOpacity="1" />
        </linearGradient>
        <radialGradient id={`candyShine-${position}`}>
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
          <stop offset="70%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M 50 10 L 63 35 L 56 35 L 56 75 L 44 75 L 44 35 L 37 35 Z"
        fill={`url(#candyArrowGradient-${position})`}
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <ellipse cx="50" cy="30" rx="12" ry="18" fill={`url(#candyShine-${position})`} />
      <rect x="46" y="40" width="8" height="4" fill="#ffffff" opacity="0.5" rx="1" />
      <rect x="46" y="50" width="8" height="4" fill="#ffffff" opacity="0.5" rx="1" />
      <rect x="46" y="60" width="8" height="4" fill="#ffffff" opacity="0.5" rx="1" />
      <circle cx="48" cy="45" r="1.5" fill="#ff69b4" />
      <circle cx="52" cy="55" r="1.5" fill="#00ffff" />
      <circle cx="50" cy="65" r="1.5" fill="#ffff00" />
    </svg>
  </div>
)

// Pre-computed static sprinkle positions for colored tiles
const COLORED_SPRINKLES = [
  { w: 1.5, h: 4, hue: 330, top: 20, left: 25, rotation: 45 },
  { w: 2, h: 3, hue: 180, top: 60, left: 70, rotation: 120 },
  { w: 1.8, h: 4.5, hue: 60, top: 80, left: 40, rotation: 200 },
]

// Pre-computed static sprinkle positions for non-colored tiles
const NON_COLORED_SPRINKLES = [
  { w: 2, h: 2, hue: 300, top: 15, left: 30 },
  { w: 2.5, h: 2.5, hue: 180, top: 45, left: 75 },
  { w: 1.8, h: 1.8, hue: 60, top: 75, left: 25 },
  { w: 2.2, h: 2.2, hue: 120, top: 55, left: 55 },
]

const CandylandTileThemeComponent: React.FC<LudoTileThemeProps> = ({ position, color }) => {
  const isColored = coloredPositions.includes(position)

  return (
    <div
      className={`h-full w-full border-2 ludo-tile-${position} relative rounded-sm ${
        isColored
          ? `bg-gradient-to-br ${candyColorClass[color as keyof typeof candyColorClass]}`
          : 'bg-gradient-to-br from-pink-50 via-white to-blue-50'
      }`}
      style={{
        borderColor: isColored
          ? color === 'blue'
            ? '#3b82f6'
            : color === 'yellow'
              ? '#eab308'
              : color === 'red'
                ? '#ef4444'
                : '#22c55e'
          : '#e5e7eb',
      }}
    >
      {isColored && (
        <>
          <div
            className="absolute inset-0 opacity-50 pointer-events-none"
            style={{
              zIndex: 0,
              background:
                'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9) 0%, transparent 60%)',
            }}
          ></div>
          <div className="absolute inset-0 opacity-40 pointer-events-none" style={{ zIndex: 0 }}>
            {COLORED_SPRINKLES.map((sprinkle, i) => (
              <div
                key={i}
                className="absolute rounded-full pointer-events-none"
                style={{
                  width: `${sprinkle.w}px`,
                  height: `${sprinkle.h}px`,
                  background: `hsl(${sprinkle.hue}, 80%, 60%)`,
                  top: `${sprinkle.top}%`,
                  left: `${sprinkle.left}%`,
                  transform: `rotate(${sprinkle.rotation}deg)`,
                }}
              ></div>
            ))}
          </div>
        </>
      )}
      {!isColored && (
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ zIndex: 0 }}>
          {NON_COLORED_SPRINKLES.map((sprinkle, i) => (
            <div
              key={i}
              className="absolute rounded-full pointer-events-none"
              style={{
                width: `${sprinkle.w}px`,
                height: `${sprinkle.h}px`,
                background: `hsl(${sprinkle.hue}, 70%, 75%)`,
                top: `${sprinkle.top}%`,
                left: `${sprinkle.left}%`,
              }}
            ></div>
          ))}
        </div>
      )}
      <div
        className="flex justify-center items-center h-full w-full relative pointer-events-none"
        style={{ zIndex: 1 }}
      >
        {safeZones.includes(position) ? (
          <div className="relative pointer-events-none">
            <StarIcon
              fill={tailToHex[color as keyof typeof tailToHex]}
              stroke="#ffffff"
              strokeWidth={3}
              className="w-[70%] h-[70%]"
            />
            <div className="absolute top-[20%] left-[30%] w-[30%] h-[30%] bg-white rounded-full opacity-60 blur-sm pointer-events-none"></div>
          </div>
        ) : arrowPositions.includes(position) ? (
          <CandyArrow
            color={tailToHex[color as keyof typeof tailToHex]}
            rotation={arrowRotations[position]}
            position={position}
          />
        ) : null}
      </div>
    </div>
  )
}

export const CandylandTileTheme = React.memo(CandylandTileThemeComponent)
