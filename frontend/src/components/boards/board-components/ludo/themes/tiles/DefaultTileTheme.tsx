import React from 'react'
import {
  ArrowUp,
  StarIcon,
  arrowPositions,
  arrowRotations,
  coloredPositions,
  defaultColorClass,
  safeZones,
  tailToHex,
  type LudoTileThemeProps,
} from './types'

const DefaultTileThemeComponent: React.FC<LudoTileThemeProps> = ({ position, color, isHighlighted }) => {
  const baseColorClass = coloredPositions.includes(position)
    ? defaultColorClass[color as keyof typeof defaultColorClass]
    : 'bg-white'

  return (
    <div
      className={`h-full w-full border-[0.5px] ludo-tile-${position} border-black relative overflow-hidden ${baseColorClass}`}
    >
      {/* Highlight effect: clean breathing glow */}
      {isHighlighted && (
        <div 
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            background: 'radial-gradient(circle at center, rgba(255,255,255,0.85) 0%, rgba(144,238,144,0.5) 50%, transparent 100%)',
            animation: 'tileBreath 1.2s ease-in-out infinite alternate',
          }}
        />
      )}
      
      <div className={`flex justify-center items-center h-full w-full pointer-events-none relative ${isHighlighted ? 'z-[2]' : ''}`}>
        {safeZones.includes(position) ? (
          <StarIcon
            stroke={tailToHex[color as keyof typeof tailToHex]}
            fill="none"
            strokeWidth={2}
            className="w-[70%] h-[70%]"
          />
        ) : arrowPositions.includes(position) ? (
          <ArrowUp
            stroke={tailToHex[color as keyof typeof tailToHex]}
            fill="none"
            strokeWidth={2.5}
            className={`w-[60%] h-[60%] ${arrowRotations[position]}`}
          />
        ) : null}
      </div>
    </div>
  )
}

export const DefaultTileTheme = React.memo(DefaultTileThemeComponent)
