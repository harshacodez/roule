import React, { useMemo, useState } from 'react'
import { useLudoStore } from '@/stores/ludoStore'

interface LocationPinPieceProps {
  color?: string
  size?: number
  onClick?: () => void
  className?: string
  style?: React.CSSProperties
  isMoving?: boolean
  forceHover?: boolean
}

// Color utils
const colorUtils = {
  darken: (hex: string, percent: number): string => {
    const num = parseInt(hex.replace('#', ''), 16)
    const amt = Math.round(2.55 * percent)
    const R = Math.max(0, (num >> 16) - amt)
    const G = Math.max(0, ((num >> 8) & 0x00ff) - amt)
    const B = Math.max(0, (num & 0x0000ff) - amt)
    return `#${((1 << 24) | (R << 16) | (G << 8) | B).toString(16).slice(1)}`
  },
}

export const LocationPinPiece: React.FC<LocationPinPieceProps> = ({
  color = '#e63946',
  size = 64,
  onClick,
  className = '',
  style,
  forceHover = false,
}) => {
  const [internalHover, setInternalHover] = useState(false)
  const isHovered = internalHover || forceHover
  
  const theme = useLudoStore((state) => state.theme)
  const isDarkTheme = theme === 'space' || theme === 'halloween'

  const id = useMemo(() => Math.random().toString(36).substr(2, 9), [])

  // Derived Colors
  const baseColor = color
  
  // Adaptive Stroke
  const strokeColor = isDarkTheme ? '#cbd5e1' : '#1e293b' // Light Grey vs Dark Slate
  const strokeWidth = isDarkTheme ? 2 : 2.5

  return (
    <div
      onClick={onClick}
      className={className}
      onMouseEnter={() => setInternalHover(true)}
      onMouseLeave={() => setInternalHover(false)}
      style={{
        width: size,
        height: size * 1.3,
        position: 'relative',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 200ms cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        transform: isHovered ? 'scale(1.15) translateY(-8px)' : 'scale(1) translateY(0)',
        ...style,
      }}
    >
      <svg
        width={size}
        height={size * 1.3}
        viewBox="0 0 100 130"
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          display: 'block',
          overflow: 'visible',
        }}
      >
        <defs>
          <filter id={`softShadow-${id}`} x="-50%" y="-20%" width="200%" height="150%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="rgba(0,0,0,0.4)" />
             {/* Removed strong white glow as requested */}
          </filter>

          {/* Body Gradient: White/Off-white for Light, Metallic/Grey for Dark */}
          <linearGradient id={`bodyWhiteGrad-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isDarkTheme ? "#e2e8f0" : "#ffffff"} />
            <stop offset="100%" stopColor={isDarkTheme ? "#94a3b8" : "#e2e8f0"} />
          </linearGradient>

          {/* Center Gradient: Vibrant Matte (Top to Bottom) - No marble look */}
          <linearGradient id={`centerMatte-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={baseColor} />
            <stop offset="100%" stopColor={colorUtils.darken(color, 10)} />
          </linearGradient>
        </defs>

        {/* --- GROUND SHADOW --- */}
        <ellipse
          cx={50}
          cy={125}
          rx={20}
          ry={6}
          fill="rgba(0,0,0,0.3)"
          filter="blur(3px)"
          transform={isHovered ? 'scale(0.8) translate(12, 15)' : 'scale(1) translate(0,0)'}
          style={{ transition: 'transform 200ms' }}
        />

        {/* --- MAIN PIN --- */}
        {/* Scaled up to 1.2x to fill the box more */}
        <g filter={`url(#softShadow-${id})`} transform="translate(50, 65) scale(1.2) translate(-50, -65)">
            
            {/* 1. The Pin Body (White Teardrop) */}
            <path
                d="M 50 118 Q 88 72 88 45 A 38 38 0 1 0 12 45 Q 12 72 50 118 Z"
                fill={`url(#bodyWhiteGrad-${id})`}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
            />

            {/* 2. Recessed Area Background (Darker grey ring) */}
             <circle cx={50} cy={45} r={24} fill="#cbd5e1" />

            {/* 3. The Colored Center (Vibrant Matte) */}
            <circle 
                cx={50} 
                cy={45} 
                r={22} 
                fill={`url(#centerMatte-${id})`}
            />

            {/* 4. Subtle Inner Shadow Ring (Top) - To make it look inserted not glued */}
            <path
                d="M 28 45 A 22 22 0 0 1 72 45"
                fill="none"
                stroke="black"
                strokeWidth="1"
                opacity="0.1"
                strokeLinecap="round"
            />
            {/* 5. Subtle Highlight Ring (Bottom) */}
             <path
                d="M 28 45 A 22 22 0 0 0 72 45"
                fill="none"
                stroke="white"
                strokeWidth="1"
                opacity="0.3"
                strokeLinecap="round"
            />
        </g>
      </svg>
    </div>
  )
}

export default LocationPinPiece
