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

const sakuraColorClass: Record<string, string> = {
  blue: 'from-pink-400 via-pink-300 to-pink-400',
  yellow: 'from-yellow-400 via-yellow-300 to-yellow-400',
  red: 'from-red-600 via-red-500 to-red-600',
  green: 'from-green-600 via-green-500 to-green-600',
}

const SakuraArrow = ({
  color: _,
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
        <linearGradient id={`sakuraArrowGradient-${position}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#d1d5db" stopOpacity="1" />
          <stop offset="50%" stopColor="#f3f4f6" stopOpacity="1" />
          <stop offset="100%" stopColor="#d1d5db" stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`handleGradient-${position}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7f1d1d" stopOpacity="1" />
          <stop offset="50%" stopColor="#991b1b" stopOpacity="1" />
          <stop offset="100%" stopColor="#7f1d1d" stopOpacity="1" />
        </linearGradient>
      </defs>
      <path
        d="M 50 10 L 54 35 L 52 35 L 52 75 L 48 75 L 48 35 L 46 35 Z"
        fill={`url(#sakuraArrowGradient-${position})`}
        stroke="#9ca3af"
        strokeWidth="1.5"
      />
      <path
        d="M 50 12 L 51 30 L 50 65"
        stroke="rgba(255,255,255,0.8)"
        strokeWidth="1"
        fill="none"
      />
      <rect
        x="44"
        y="73"
        width="12"
        height="6"
        fill="#d4af37"
        stroke="#b8860b"
        strokeWidth="1"
        rx="1"
      />
      <rect
        x="46"
        y="79"
        width="8"
        height="16"
        fill={`url(#handleGradient-${position})`}
        stroke="#7f1d1d"
        strokeWidth="1"
      />
      <line x1="46" y1="82" x2="54" y2="82" stroke="#dc2626" strokeWidth="0.5" />
      <line x1="46" y1="86" x2="54" y2="86" stroke="#dc2626" strokeWidth="0.5" />
      <line x1="46" y1="90" x2="54" y2="90" stroke="#dc2626" strokeWidth="0.5" />
      <circle cx="42" cy="30" r="2" fill="#fda4af" opacity="0.7" />
      <circle cx="58" cy="45" r="2" fill="#fda4af" opacity="0.7" />
    </svg>
  </div>
)

// Pre-computed static petal positions for colored tiles
const COLORED_PETALS = [
  { top: 25, left: 35, rotation: 45 },
  { top: 65, left: 70, rotation: 180 },
]

// Pre-computed static petal position for non-colored tiles
const NON_COLORED_PETAL = { top: 45, left: 55 }

const SakuraTileThemeComponent: React.FC<LudoTileThemeProps> = ({ position, color }) => {
  const isColored = coloredPositions.includes(position)

  return (
    <div
      className={`h-full w-full border-2 ludo-tile-${position} relative overflow-hidden ${
        isColored
          ? `bg-gradient-to-br ${sakuraColorClass[color as keyof typeof sakuraColorClass]}`
          : 'bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50'
      }`}
      style={{
        borderColor: isColored
          ? color === 'blue'
            ? '#fb7185'
            : color === 'yellow'
              ? '#facc15'
              : color === 'red'
                ? '#dc2626'
                : '#22c55e'
          : '#d6d3d1',
      }}
    >
      {isColored && (
        <>
          <div
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8) 0%, transparent 60%)',
            }}
          ></div>
          <div className="absolute inset-0 opacity-40 pointer-events-none">
            {COLORED_PETALS.map((petal, i) => (
              <div
                key={i}
                className="absolute text-pink-300"
                style={{
                  top: `${petal.top}%`,
                  left: `${petal.left}%`,
                  fontSize: '8px',
                  transform: `rotate(${petal.rotation}deg)`,
                }}
              >
                🌸
              </div>
            ))}
          </div>
        </>
      )}
      {!isColored && (
        <>
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(120, 53, 15, 0.05) 2px, rgba(120, 53, 15, 0.05) 3px), repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(120, 53, 15, 0.05) 2px, rgba(120, 53, 15, 0.05) 3px)`,
            }}
          ></div>
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <div
              className="absolute text-pink-200"
              style={{
                top: `${NON_COLORED_PETAL.top}%`,
                left: `${NON_COLORED_PETAL.left}%`,
                fontSize: '6px',
              }}
            >
              🌸
            </div>
          </div>
        </>
      )}

      <div className="flex justify-center items-center h-full w-full relative pointer-events-none">
        {safeZones.includes(position) ? (
          <div className="relative">
            <StarIcon
              stroke="#78350f"
              strokeWidth={3}
              fill="none"
              className="w-[70%] h-[70%] absolute top-0 left-0"
            />
            <StarIcon
              fill={tailToHex[color as keyof typeof tailToHex]}
              stroke="#fde68a"
              strokeWidth={2}
              className="w-[70%] h-[70%]"
              style={{ filter: 'drop-shadow(0 2px 4px rgba(120, 53, 15, 0.3))' }}
            />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-xs opacity-70">
              🌸
            </div>
          </div>
        ) : arrowPositions.includes(position) ? (
          <SakuraArrow
            color={tailToHex[color as keyof typeof tailToHex]}
            rotation={arrowRotations[position]}
            position={position}
          />
        ) : null}
      </div>
    </div>
  )
}

export const SakuraTileTheme = React.memo(SakuraTileThemeComponent)
