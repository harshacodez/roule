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

const graffitiColorClass: Record<string, string> = {
  blue: 'from-blue-700 via-blue-500 to-blue-600',
  yellow: 'from-yellow-600 via-yellow-400 to-yellow-500',
  red: 'from-red-700 via-red-500 to-red-600',
  green: 'from-green-700 via-green-500 to-green-600',
}

const GraffitiArrow = ({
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
        <linearGradient id={`graffitiArrowGradient-${position}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={arrowColor} stopOpacity="1" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.3" />
          <stop offset="100%" stopColor={arrowColor} stopOpacity="1" />
        </linearGradient>
        <filter id={`graffitiShadow-${position}`}>
          <feDropShadow dx="3" dy="3" stdDeviation="2" floodColor="#000000" floodOpacity="0.5" />
        </filter>
      </defs>
      <path
        d="M 50 8 L 65 35 L 58 35 L 58 75 L 42 75 L 42 35 L 35 35 Z"
        fill="none"
        stroke="#000000"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M 50 10 L 63 35 L 56 35 L 56 73 L 44 73 L 44 35 L 37 35 Z"
        fill={`url(#graffitiArrowGradient-${position})`}
        stroke="#ffffff"
        strokeWidth="2.5"
        strokeLinejoin="round"
        filter={`url(#graffitiShadow-${position})`}
      />
      <path
        d="M 50 10 L 57 25 L 54 25 L 54 40 L 46 40 L 46 25 L 43 25 Z"
        fill="#ffffff"
        opacity="0.5"
      />
      <rect x="48" y="40" width="4" height="30" fill="#000000" opacity="0.3" rx="1" />
      <text x="50" y="55" fontSize="10" fill="#ffffff" textAnchor="middle" fontWeight="bold">
        ★
      </text>
      <rect
        x="40"
        y="73"
        width="20"
        height="6"
        fill="#000000"
        stroke="#ffffff"
        strokeWidth="2"
        rx="2"
      />
    </svg>
  </div>
)

// Pre-computed static splatter positions for graffiti effect
const SPLATTER_POSITIONS = [
  { w: 2.5, h: 2.8, top: 15, left: 25 },
  { w: 1.8, h: 2.2, top: 45, left: 75 },
  { w: 3.2, h: 1.9, top: 80, left: 40 },
]

const GraffitiTileThemeComponent: React.FC<LudoTileThemeProps> = ({ position, color }) => {
  const isColored = coloredPositions.includes(position)

  return (
    <div
      className={`h-full w-full border ludo-tile-${position} border-black/60 relative overflow-hidden ${
        isColored
          ? `bg-gradient-to-br ${graffitiColorClass[color as keyof typeof graffitiColorClass]}`
          : 'bg-white'
      }`}
    >
      {isColored && (
        <>
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.8) 0%, transparent 50%)',
            }}
          ></div>
          <div className="absolute inset-0 opacity-15 pointer-events-none">
            {SPLATTER_POSITIONS.map((splatter, i) => (
              <div
                key={i}
                className="absolute bg-white rounded-full"
                style={{
                  width: `${splatter.w}px`,
                  height: `${splatter.h}px`,
                  top: `${splatter.top}%`,
                  left: `${splatter.left}%`,
                }}
              ></div>
            ))}
          </div>
        </>
      )}
      <div className="flex justify-center items-center h-full w-full relative pointer-events-none">
        {safeZones.includes(position) ? (
          <div className="relative">
            <StarIcon
              stroke="#000000"
              strokeWidth={4}
              fill="none"
              className="w-[70%] h-[70%] absolute top-0 left-0"
            />
            <StarIcon
              fill={tailToHex[color as keyof typeof tailToHex]}
              stroke="#ffffff"
              strokeWidth={2}
              className="w-[70%] h-[70%]"
            />
          </div>
        ) : arrowPositions.includes(position) ? (
          <GraffitiArrow
            color={tailToHex[color as keyof typeof tailToHex]}
            rotation={arrowRotations[position]}
            position={position}
          />
        ) : null}
      </div>
    </div>
  )
}

export const GraffitiTileTheme = React.memo(GraffitiTileThemeComponent)
