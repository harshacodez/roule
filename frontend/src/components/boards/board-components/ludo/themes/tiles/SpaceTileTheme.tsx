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

const spaceColorClass: Record<string, string> = {
  blue: 'from-blue-600 via-blue-500 to-blue-600',
  yellow: 'from-yellow-500 via-yellow-400 to-yellow-500',
  red: 'from-red-600 via-red-500 to-red-600',
  green: 'from-purple-600 via-purple-500 to-purple-600',
}

const SpaceArrow = ({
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
        <linearGradient id={`spaceArrowGradient-${position}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={arrowColor} stopOpacity="1" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.6" />
          <stop offset="100%" stopColor={arrowColor} stopOpacity="1" />
        </linearGradient>
        <radialGradient id={`cosmicGlow-${position}`}>
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
          <stop offset="100%" stopColor={arrowColor} stopOpacity="0.3" />
        </radialGradient>
        <filter id={`spaceGlow-${position}`}>
          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d="M 50 8 L 65 35 L 58 35 L 58 77 L 42 77 L 42 35 L 35 35 Z"
        fill="none"
        stroke={arrowColor}
        strokeWidth="6"
        strokeLinejoin="round"
        opacity="0.4"
        filter={`url(#spaceGlow-${position})`}
      />
      <path
        d="M 50 10 L 63 35 L 56 35 L 56 75 L 44 75 L 44 35 L 37 35 Z"
        fill={`url(#spaceArrowGradient-${position})`}
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="45" r="6" fill={`url(#cosmicGlow-${position})`} />
      <circle cx="50" cy="45" r="4" fill="#1e1b4b" opacity="0.6" />
      <ellipse cx="44" cy="76" rx="3" ry="5" fill="#fbbf24" opacity="0.8" />
      <ellipse cx="50" cy="76" rx="3" ry="5" fill="#f97316" opacity="0.8" />
      <ellipse cx="56" cy="76" rx="3" ry="5" fill="#fbbf24" opacity="0.8" />
      <circle cx="40" cy="25" r="1" fill="#ffffff" opacity="0.9" />
      <circle cx="60" cy="30" r="1" fill="#ffffff" opacity="0.9" />
      <circle cx="38" cy="55" r="1" fill="#ffffff" opacity="0.9" />
      <circle cx="62" cy="60" r="1" fill="#ffffff" opacity="0.9" />
    </svg>
  </div>
)

// Pre-computed static star positions for colored tiles
const COLORED_STARS = [
  { top: 15, left: 25 },
  { top: 35, left: 70 },
  { top: 60, left: 45 },
  { top: 80, left: 20 },
  { top: 25, left: 85 },
]

// Pre-computed static star positions for non-colored tiles
const NON_COLORED_STARS = [
  { w: 1.2, h: 1.2, top: 12, left: 18, opacity: 0.6 },
  { w: 0.8, h: 0.8, top: 28, left: 72, opacity: 0.8 },
  { w: 1.5, h: 1.5, top: 55, left: 35, opacity: 0.5 },
  { w: 1.0, h: 1.0, top: 78, left: 55, opacity: 0.7 },
  { w: 1.3, h: 1.3, top: 42, left: 85, opacity: 0.6 },
  { w: 0.9, h: 0.9, top: 88, left: 22, opacity: 0.8 },
]

const SpaceTileThemeComponent: React.FC<LudoTileThemeProps> = ({ position, color }) => {
  const isColored = coloredPositions.includes(position)

  return (
    <div
      className={`h-full w-full border-2 ludo-tile-${position} relative overflow-hidden ${
        isColored
          ? `bg-gradient-to-br ${spaceColorClass[color as keyof typeof spaceColorClass]}`
          : 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900'
      }`}
      style={{
        borderColor: isColored
          ? color === 'blue'
            ? '#3b82f6'
            : color === 'yellow'
              ? '#fbbf24'
              : color === 'red'
                ? '#dc2626'
                : '#8b5cf6'
          : '#1e293b',
        boxShadow: isColored
          ? `0 0 10px ${color === 'blue' ? 'rgba(59, 130, 246, 0.5)' : color === 'yellow' ? 'rgba(251, 191, 36, 0.5)' : color === 'red' ? 'rgba(220, 38, 38, 0.5)' : 'rgba(139, 92, 246, 0.5)'}`
          : 'none',
      }}
    >
      {isColored && (
        <>
          <div
            className="absolute inset-0 opacity-40 pointer-events-none"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${color === 'blue' ? 'rgba(96, 165, 250, 0.6)' : color === 'yellow' ? 'rgba(253, 224, 71, 0.6)' : color === 'red' ? 'rgba(248, 113, 113, 0.6)' : 'rgba(167, 139, 250, 0.6)'} 0%, transparent 70%)`,
            }}
          ></div>
          <div className="absolute inset-0 opacity-60 pointer-events-none">
            {COLORED_STARS.map((star, i) => (
              <div
                key={i}
                className="absolute bg-white rounded-full"
                style={{
                  width: '1px',
                  height: '1px',
                  top: `${star.top}%`,
                  left: `${star.left}%`,
                }}
              ></div>
            ))}
          </div>
        </>
      )}
      {!isColored && (
        <div className="absolute inset-0 opacity-50 pointer-events-none">
          {NON_COLORED_STARS.map((star, i) => (
            <div
              key={i}
              className="absolute bg-white rounded-full"
              style={{
                width: `${star.w}px`,
                height: `${star.h}px`,
                top: `${star.top}%`,
                left: `${star.left}%`,
                opacity: star.opacity,
              }}
            ></div>
          ))}
        </div>
      )}
      <div className="flex justify-center items-center h-full w-full relative pointer-events-none">
        {safeZones.includes(position) ? (
          <div className="relative">
            <StarIcon
              fill={tailToHex[color as keyof typeof tailToHex]}
              stroke="#ffffff"
              strokeWidth={2.5}
              className="w-[70%] h-[70%]"
              style={{
                filter: `drop-shadow(0 0 6px ${color === 'blue' ? '#60a5fa' : color === 'yellow' ? '#fde047' : color === 'red' ? '#f87171' : '#a78bfa'})`,
              }}
            />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30%] h-[30%] bg-white rounded-full opacity-70 blur-sm"></div>
          </div>
        ) : arrowPositions.includes(position) ? (
          <SpaceArrow
            color={tailToHex[color as keyof typeof tailToHex]}
            rotation={arrowRotations[position]}
            position={position}
          />
        ) : null}
      </div>
    </div>
  )
}

export const SpaceTileTheme = React.memo(SpaceTileThemeComponent)
