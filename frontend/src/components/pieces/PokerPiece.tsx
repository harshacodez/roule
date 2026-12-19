import React, { useMemo, useState } from 'react'
import { pieceStyleFillsParent } from './types'

interface PokerTokenProps {
  color?: string // Controls the STAR, INLAYS, and HALFTONE dots
  size?: number
  onClick?: () => void
  className?: string
  style?: React.CSSProperties
  isSelected?: boolean
  isMoving?: boolean
}

// Re-introduced color utils to create the 3D depth shade based on the input color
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

// Keyframes moved to gpu-acceleration.css for performance

export const PokerToken: React.FC<PokerTokenProps> = ({
  color = '#e63946',
  size = 80,
  onClick,
  className = '',
  style,
  isSelected = false,
  isMoving = false,
}) => {
  const [isHovered, setIsHovered] = useState(false)
  const uniqueId = useMemo(() => Math.random().toString(36).substr(2, 9), [])

  const fillParent = pieceStyleFillsParent(style)

  // --- Comic Style Constants ---
  const strokeWidth = Math.max(2, Math.round((fillParent ? Math.min(size, 40) : size) * 0.04))
  const inkColor = '#1a1a1a' // The black outlines

  // Colors
  const chipBodyColor = '#FFFFFF'
  const darkerColor = colorUtils.darken(color, 20) // For the 3D edge depth

  const vbSize = 100
  const center = vbSize / 2
  const radius = center - strokeWidth

  const starPath = 'M50 25 L56 42 L74 42 L59 53 L65 70 L50 60 L35 70 L41 53 L26 42 L44 42 Z'

  // Generate 8 inlay positions (Now colored with the prop)
  const inlays = Array.from({ length: 8 }).map((_, i) => {
    const angle = i * (360 / 8)
    return (
      <g key={i} transform={`rotate(${angle} ${center} ${center})`}>
        <rect
          x={center - 6}
          y={strokeWidth + 1}
          width={12}
          height={14}
          rx={2}
          fill={color}
          stroke={inkColor}
          strokeWidth={strokeWidth * 0.7}
        />
      </g>
    )
  })

  return (
    <div
      onClick={onClick}
      className={className}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        width: size,
        height: size,
        position: 'relative',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 150ms cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        transform: isHovered || isSelected ? 'scale(1.05)' : 'scale(1)',
        ...style,
      }}
    >
      <svg
        width={fillParent ? '100%' : size}
        height={fillParent ? '100%' : size}
        viewBox={`0 0 ${vbSize} ${vbSize}`}
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          display: 'block',
          overflow: 'visible',
          animation: isHovered ? 'token-hover-jitter 0.4s ease-in-out infinite' : 'none',
          filter: isSelected ? `drop-shadow(0 0 ${strokeWidth}px ${color})` : 'none',
        }}
      >
        <defs>
          {/* KEY CHANGE: The Halftone patterns now use {color} instead of black/ink. 
            This creates that 'colored ink' texture look.
          */}

          {/* Sparse Colored Halftone (Texture) */}
          <pattern
            id={`halftone-colored-${uniqueId}`}
            patternUnits="userSpaceOnUse"
            width="4"
            height="4"
            patternTransform="rotate(45)"
          >
            <circle cx="2" cy="2" r="1.1" fill={color} opacity="0.4" />
          </pattern>

          {/* Dense Colored Halftone (Shadows) */}
          <pattern
            id={`halftone-shadow-colored-${uniqueId}`}
            patternUnits="userSpaceOnUse"
            width="3"
            height="3"
            patternTransform="rotate(45)"
          >
            <circle cx="1.5" cy="1.5" r="1.1" fill={color} opacity="0.6" />
          </pattern>

          {/* Standard Black Halftone (Only for shadow on the star itself, for contrast) */}
          <pattern
            id={`halftone-ink-${uniqueId}`}
            patternUnits="userSpaceOnUse"
            width="3"
            height="3"
            patternTransform="rotate(45)"
          >
            <circle cx="1.5" cy="1.5" r="1" fill={inkColor} opacity="0.3" />
          </pattern>
        </defs>

        {/* --- GROUND SHADOW --- */}
        <ellipse
          cx={center}
          cy={vbSize}
          rx={center * 0.8}
          ry={center * 0.15}
          fill={inkColor}
          opacity="0.2"
          transform={
            isHovered
              ? `scale(0.9) translate(5, ${vbSize * 0.1})`
              : `scale(1) translate(0, ${vbSize * 0.05})`
          }
          style={{ transition: 'transform 200ms ease-out' }}
        />

        {/* --- THE CHIP STACK --- */}
        <g stroke={inkColor} strokeWidth={strokeWidth} strokeLinejoin="round">
          {/* 1. Bottom Edge (Depth) - Uses darker version of prop color */}
          <circle cx={center} cy={center + 7} r={radius} fill={darkerColor} />
          {/* Edge Shading - Uses Colored Dots */}
          <path
            d={`M ${center} ${center + 7} m -${radius}, 0 a ${radius},${radius} 0 1,0 ${2 * radius},0 a ${radius},${radius} 0 1,0 -${2 * radius},0`}
            fill={`url(#halftone-shadow-colored-${uniqueId})`} // Colored dots
            clipPath={`circle(${center * 0.6}px at ${center * 1.4}px ${center * 1.4}px)`}
            stroke="none"
          />

          {/* 2. Main Top Face (White) */}
          <circle cx={center} cy={center} r={radius} fill={chipBodyColor} />

          {/* Face Texture - THIS IS THE HALFTONE EFFECT */}
          {/* We apply a subtle colored dot pattern over the right side of the white chip */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill={`url(#halftone-colored-${uniqueId})`}
            stroke="none"
            clipPath={`polygon(${center},0 ${vbSize * 1.5},0 ${vbSize * 1.5},${vbSize * 1.5} 0,${vbSize * 1.5})`}
          />

          {/* 3. Colored Inlays (The rectangular spots) */}
          {inlays}

          {/* 4. Decorative Rings */}
          {/* Outer ring - matching color */}
          <circle
            cx={center}
            cy={center}
            r={radius * 0.75}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth * 0.5}
          />
          {/* Inner dashed black ring */}
          <circle
            cx={center}
            cy={center}
            r={radius * 0.68}
            fill="none"
            stroke={inkColor}
            strokeWidth={strokeWidth * 0.6}
            strokeDasharray={`${strokeWidth * 1.2} ${strokeWidth * 1.2}`}
            opacity="0.6"
          />

          {/* 5. The Star */}
          <g transform="translate(0,-2)">
            {/* Star Main Color */}
            <path d={starPath} fill={color} strokeWidth={strokeWidth * 0.8} />
            {/* Star Shadow (Uses Black dots for contrast against the colored star) */}
            <path
              d={starPath}
              fill={`url(#halftone-ink-${uniqueId})`}
              clipPath={`polygon(50,20 100,20 100,100 50,100)`}
              stroke="none"
              opacity="0.5"
            />
          </g>
        </g>

        {/* --- ACTION LINES ON HOVER --- */}
        {isHovered && (
          <g stroke={inkColor} strokeWidth={strokeWidth} strokeLinecap="round" fill="none">
            <path
              d="M 20 20 L 8 8"
              style={{ animation: 'speed-line-flicker 0.3s infinite alternate' }}
            />
            <path
              d="M 30 10 L 20 2"
              style={{ animation: 'speed-line-flicker 0.3s infinite alternate 0.1s' }}
            />
            <path
              d="M 80 20 L 92 8"
              style={{ animation: 'speed-line-flicker 0.3s infinite alternate 0.05s' }}
            />
            <path
              d="M 70 10 L 80 2"
              style={{ animation: 'speed-line-flicker 0.3s infinite alternate 0.15s' }}
            />
          </g>
        )}
      </svg>

      {isMoving && (
        <div
          style={{
            position: 'absolute',
            inset: -10,
            border: `${strokeWidth}px solid ${inkColor}`,
            borderRadius: '50%',
            opacity: 0,
            animation: 'comic-land 400ms ease-out forwards',
          }}
        />
      )}
    </div>
  )
}

export default PokerToken
