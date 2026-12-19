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

const egyptianColorClass: Record<string, string> = {
  blue: 'from-blue-900 via-blue-700 to-blue-800',
  yellow: 'from-amber-700 via-yellow-600 to-amber-700',
  red: 'from-red-900 via-red-700 to-red-800',
  green: 'from-teal-800 via-teal-600 to-teal-700',
}

const RoyalEgyptianArrow = ({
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
        <linearGradient id={`arrowGradient-${position}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={arrowColor} stopOpacity="1" />
          <stop offset="50%" stopColor={arrowColor} stopOpacity="0.9" />
          <stop offset="100%" stopColor={arrowColor} stopOpacity="1" />
        </linearGradient>
        <filter id={`goldGlow-${position}`}>
          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d="M 50 10 L 60 35 L 55 35 L 55 70 L 45 70 L 45 35 L 40 35 Z"
        fill={`url(#arrowGradient-${position})`}
        stroke="#f5d576"
        strokeWidth="2"
        filter={`url(#goldGlow-${position})`}
      />
      <path
        d="M 50 5 L 65 32 L 35 32 Z"
        fill={arrowColor}
        stroke="#f5d576"
        strokeWidth="2.5"
        strokeLinejoin="miter"
        filter={`url(#goldGlow-${position})`}
      />
      <line x1="50" y1="40" x2="50" y2="65" stroke="#f5d576" strokeWidth="1.5" opacity="0.8" />
      <line x1="47" y1="45" x2="53" y2="45" stroke="#f5d576" strokeWidth="1" opacity="0.6" />
      <line x1="47" y1="55" x2="53" y2="55" stroke="#f5d576" strokeWidth="1" opacity="0.6" />
      <rect
        x="42"
        y="70"
        width="16"
        height="8"
        fill={arrowColor}
        stroke="#f5d576"
        strokeWidth="2"
      />
      <path
        d="M 40 78 L 50 85 L 60 78"
        fill="none"
        stroke="#f5d576"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="42" cy="50" r="1.5" fill="#f5d576" opacity="0.8" />
      <circle cx="58" cy="50" r="1.5" fill="#f5d576" opacity="0.8" />
      <circle cx="42" cy="60" r="1.5" fill="#f5d576" opacity="0.8" />
      <circle cx="58" cy="60" r="1.5" fill="#f5d576" opacity="0.8" />
    </svg>
  </div>
)

const RoyalTileThemeComponent: React.FC<LudoTileThemeProps> = ({ position, color }) => {
  const isColored = coloredPositions.includes(position)

  return (
    <div
      className={`h-full w-full border-[0.5px] ludo-tile-${position} border-amber-800/30 relative overflow-hidden ${
        isColored
          ? `bg-gradient-to-br ${egyptianColorClass[color as keyof typeof egyptianColorClass]}`
          : 'bg-gradient-to-br from-stone-50 via-amber-50 to-stone-100'
      }`}
    >
      {isColored && (
        <div className="absolute inset-[1px] border border-yellow-600/40 pointer-events-none"></div>
      )}
      {!isColored && (
        <div
          className="absolute inset-0 opacity-5 pointer-events-none"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(184, 134, 11, 0.1) 3px, rgba(184, 134, 11, 0.1) 4px)`,
          }}
        ></div>
      )}
      <div className="flex justify-center items-center h-full w-full relative pointer-events-none">
        {safeZones.includes(position) ? (
          <div className="relative">
            <StarIcon
              fill={tailToHex[color as keyof typeof tailToHex]}
              stroke="none"
              className="w-[70%] h-[70%]"
            />
            <StarIcon
              stroke="#f5d576"
              strokeWidth={2}
              fill="none"
              className="w-[70%] h-[70%] absolute top-0 left-0"
            />
          </div>
        ) : arrowPositions.includes(position) ? (
          <RoyalEgyptianArrow
            color={tailToHex[color as keyof typeof tailToHex]}
            rotation={arrowRotations[position]}
            position={position}
          />
        ) : null}
      </div>
    </div>
  )
}

export const RoyalTileTheme = React.memo(RoyalTileThemeComponent)
