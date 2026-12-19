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

const halloweenColorClass: Record<string, string> = {
  blue: 'from-purple-700 via-purple-600 to-purple-700',
  yellow: 'from-orange-600 via-orange-500 to-orange-600',
  red: 'from-red-800 via-red-700 to-red-800',
  green: 'from-green-700 via-green-600 to-green-700',
}

const HalloweenArrow = ({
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
        <linearGradient id={`halloweenArrowGradient-${position}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={arrowColor} stopOpacity="1" />
          <stop offset="50%" stopColor="#ffaa00" stopOpacity="0.8" />
          <stop offset="100%" stopColor={arrowColor} stopOpacity="1" />
        </linearGradient>
        <filter id={`spookyGlow-${position}`}>
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d="M 50 8 L 65 35 L 58 35 L 58 77 L 42 77 L 42 35 L 35 35 Z"
        fill="none"
        stroke="#000000"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M 50 10 L 63 35 L 56 35 L 56 75 L 44 75 L 44 35 L 37 35 Z"
        fill={`url(#halloweenArrowGradient-${position})`}
        stroke="#ffaa00"
        strokeWidth="2"
        strokeLinejoin="round"
        filter={`url(#spookyGlow-${position})`}
      />
      <path
        d="M 50 12 L 58 30 L 54 30 L 54 45 L 46 45 L 46 30 L 42 30 Z"
        fill="rgba(255, 255, 255, 0.4)"
      />
      <circle cx="50" cy="50" r="3" fill="#ffaa00" opacity="0.9" />
      <circle cx="50" cy="50" r="1.5" fill="#000000" />
    </svg>
  </div>
)

// Pre-computed static emoji positions for non-colored tiles
const SPOOKY_EMOJIS = [
  { top: 30, left: 25, emoji: '🦇' },
  { top: 70, left: 65, emoji: '👻' },
]

const HalloweenTileThemeComponent: React.FC<LudoTileThemeProps> = ({ position, color }) => {
  const isColored = coloredPositions.includes(position)

  return (
    <div
      className={`h-full w-full border-2 ludo-tile-${position} relative overflow-hidden ${
        isColored
          ? `bg-gradient-to-br ${halloweenColorClass[color as keyof typeof halloweenColorClass]}`
          : 'bg-gradient-to-br from-gray-800 via-gray-900 to-black'
      }`}
      style={{
        borderColor: isColored
          ? color === 'blue'
            ? '#7c3aed'
            : color === 'yellow'
              ? '#f97316'
              : color === 'red'
                ? '#dc2626'
                : '#22c55e'
          : '#374151',
      }}
    >
      {isColored && (
        <>
          <div
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.3) 0%, transparent 60%)',
            }}
          ></div>
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <div
              className="absolute w-full h-full"
              style={{
                background: `radial-gradient(ellipse 30% 20% at 30% 40%, rgba(255,255,255,0.4) 0%, transparent 100%), radial-gradient(ellipse 25% 15% at 70% 60%, rgba(255,255,255,0.3) 0%, transparent 100%)`,
              }}
            ></div>
          </div>
        </>
      )}
      {!isColored && (
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          {SPOOKY_EMOJIS.map((item, i) => (
            <div
              key={i}
              className="absolute text-[8px]"
              style={{ top: `${item.top}%`, left: `${item.left}%` }}
            >
              {item.emoji}
            </div>
          ))}
        </div>
      )}
      <div className="flex justify-center items-center h-full w-full relative pointer-events-none">
        {safeZones.includes(position) ? (
          <div className="relative">
            <StarIcon
              stroke="#000000"
              strokeWidth={3}
              fill="none"
              className="w-[70%] h-[70%] absolute top-0 left-0"
            />
            <StarIcon
              fill={tailToHex[color as keyof typeof tailToHex]}
              stroke={color === 'yellow' ? '#000000' : '#ffaa00'}
              strokeWidth={2}
              className="w-[70%] h-[70%]"
              style={{
                filter: `drop-shadow(0 0 4px ${color === 'blue' ? '#a78bfa' : color === 'yellow' ? '#fb923c' : color === 'red' ? '#f87171' : '#86efac'})`,
              }}
            />
          </div>
        ) : arrowPositions.includes(position) ? (
          <HalloweenArrow
            color={tailToHex[color as keyof typeof tailToHex]}
            rotation={arrowRotations[position]}
            position={position}
          />
        ) : null}
      </div>
    </div>
  )
}

export const HalloweenTileTheme = React.memo(HalloweenTileThemeComponent)
