import React, { useMemo, useState } from 'react'

interface PawnPieceProps {
  color?: string
  size?: number
  onClick?: () => void
  className?: string
  style?: React.CSSProperties
  isMoving?: boolean
  forceHover?: boolean
}

// Keep the color utils for solid darker areas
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

import { useLudoStore } from '@/stores/ludoStore'
import { pieceStyleFillsParent } from './types'

export const PawnPiece: React.FC<PawnPieceProps> = ({
  color = '#e63946',
  size = 64,
  onClick,
  className = '',
  style,
  isMoving = false,
  forceHover = false,
}) => {
  const [internalHover, setInternalHover] = useState(false)
  const isHovered = internalHover || forceHover
  
  const theme = useLudoStore((state) => state.theme)
  const isDarkTheme = theme === 'space' || theme === 'halloween'

  const fillParent = pieceStyleFillsParent(style)

  // Generate a unique ID for patterns
  const patternId = useMemo(() => Math.random().toString(36).substr(2, 9), [])

  // Comic Style Constants (cap stroke when scaling into tiny Monopoly wrapper)
  const strokeSizeRef = fillParent ? Math.min(size, 40) : size
  const strokeWidth = Math.max(2, Math.round(strokeSizeRef * 0.06))
  const inkColor = '#000000'
  const darkerColor = colorUtils.darken(color, 15)

  const vw = 100
  const vh = 130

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
        transform: isHovered ? 'scale(1.05) translateY(-4px)' : 'scale(1) translateY(0)',
        ...style,
      }}
    >
      <svg
        width={fillParent ? '100%' : size}
        height={fillParent ? '100%' : size * 1.3}
        viewBox={`0 0 ${vw} ${vh}`}
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          display: 'block',
          overflow: 'visible',
          boxSizing: 'border-box',
        }}
      >
        <defs>
          <filter id={`drop-shadow-${patternId}`} x="-50%" y="-50%" width="200%" height="200%">
             <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="rgba(0,0,0,0.4)" />
             {/* Add white outer glow for dark theme visibility */}
             {isDarkTheme && <feDropShadow dx="0" dy="0" stdDeviation="1.5" floodColor="rgba(255,255,255,0.6)" />}
          </filter>

          {/* Halftone Pattern for Shading */}
          <pattern
            id={`halftone-${patternId}`}
            patternUnits="userSpaceOnUse"
            width="4"
            height="4"
            patternTransform="rotate(30)"
          >
            <circle cx="2" cy="2" r="1.3" fill={inkColor} opacity="0.3" />
          </pattern>

          {/* Dense Halftone for deeper shadows */}
          <pattern
            id={`dense-halftone-${patternId}`}
            patternUnits="userSpaceOnUse"
            width="3"
            height="3"
            patternTransform="rotate(30)"
          >
            <circle cx="1.5" cy="1.5" r="1.1" fill={inkColor} opacity="0.4" />
          </pattern>
        </defs>

        {/* --- GROUND SHADOW --- */}
        <ellipse
          cx={50}
          cy={120}
          rx={38}
          ry={12}
          fill="black"
          opacity="0.4" 
          filter="blur(4px)"
          transform={isHovered ? 'scale(0.9) translate(5, 12)' : 'scale(1) translate(0,0)'}
          style={{ transition: 'transform 200ms ease-out' }}
        />

        {/* --- THE PIECE STACK --- */}
        <g transform="translate(0, 5)" filter={`url(#drop-shadow-${patternId})`}>
          {/* Base - Main Color Block */}
          {isDarkTheme && (
             <ellipse
               cx={50}
               cy={100}
               rx={40}
               ry={12}
               fill={color}
               stroke="white"
               strokeWidth={strokeWidth + 2}
               opacity="0.8"
             />
          )}

          <ellipse
            cx={50}
            cy={100}
            rx={40}
            ry={12}
            fill={color}
            stroke={inkColor}
            strokeWidth={strokeWidth}
          />

          {/* Base - Halftone Shading */}
          <path
            d="M 50 112 A 40 12 0 0 0 90 100 A 40 12 0 0 0 50 88 L 50 112 Z"
            fill={`url(#halftone-${patternId})`}
            opacity="0.8"
          />

           {/* Body - White Stroke for Dark Themes */}
           {isDarkTheme && (
                <path
                    d={`
                        M 20 100
                        C 20 75, 32 55, 38 45
                        L 42 40
                        L 58 40
                        L 62 45
                        C 68 55, 80 75, 80 100
                        Z
                        `}
                    fill={color}
                    stroke="white"
                    strokeWidth={strokeWidth + 2}
                    strokeLinejoin="round"
                    opacity="0.8"
                />
           )}

          {/* Body - Main Shape */}
          <path
            d={`
                M 20 100
                C 20 75, 32 55, 38 45
                L 42 40
                L 58 40
                L 62 45
                C 68 55, 80 75, 80 100
                Z
                `}
            fill={color}
            stroke={inkColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />

          {/* Body - Halftone Shading */}
          <path
            d={`
                M 58 40
                L 62 45
                C 68 55, 80 75, 80 100
                L 50 100
                L 50 40
                Z
                `}
            fill={`url(#halftone-${patternId})`}
          />

             {/* Inner White Highlight Stroke for Contrast on Dark Themes */}
             {isDarkTheme && (
                 <path
                    d={`
                        M 25 100
                        C 25 78, 35 60, 42 50
                        L 58 50
                        C 65 60, 75 78, 75 100
                        `}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={strokeWidth * 0.5}
                    opacity="0.3"
                    style={{ mixBlendMode: 'overlay' }} 
                  />
             )}


           {/* Neck Base - Background White Stroke */}
           {isDarkTheme && (
             <ellipse
                cx={50}
                cy={40}
                rx={20}
                ry={6}
                fill={darkerColor}
                stroke="white"
                strokeWidth={strokeWidth + 2}
                opacity="0.8"
             />
           )}


          {/* Neck Base */}
          <ellipse
            cx={50}
            cy={40}
            rx={20}
            ry={6}
            fill={darkerColor}
            stroke={inkColor}
            strokeWidth={strokeWidth}
          />
          
            {/* Neck Highlight */}
             <ellipse
                cx={50}
                cy={40}
                rx={15}
                ry={3}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={strokeWidth * 0.4}
                opacity="0.25"
             />


          {/* Neck Shadow - Dense Halftone */}
          <path
            d={`
                M 50 34
                Q 65 34, 70 40
                Q 65 46, 50 46
                Z
                `}
            fill={`url(#dense-halftone-${patternId})`}
          />

           {/* Head Main Sphere - Background White Stroke */}
           {isDarkTheme && (
                <circle cx={50} cy={22} r={18} fill={color} stroke="white" strokeWidth={strokeWidth + 2} opacity="0.8"/>
           )}


          {/* Head Main Sphere */}
          <circle cx={50} cy={22} r={18} fill={color} stroke={inkColor} strokeWidth={strokeWidth} />
          
            {/* Head Inner Highlight */}
            <circle cx={50} cy={22} r={14} fill="none" stroke="#FFFFFF" strokeWidth={strokeWidth * 0.4} opacity="0.3" />


          {/* Head Halftone Shading */}
          <path
            d={`
                M 50 4
                A 18 18 0 0 1 50 40
                Z
                `}
            fill={`url(#halftone-${patternId})`}
          />
        </g>

        {/* --- ACTION ELEMENTS --- */}
        {isHovered && (
          <g stroke={inkColor} strokeWidth={strokeWidth} strokeLinecap="round">
            <path
              d="M 10 25 L 25 25"
              style={{ animation: 'speed-line-flicker 0.4s infinite alternate' }}
            />
            <path
              d="M 15 35 L 28 35"
              style={{ animation: 'speed-line-flicker 0.4s infinite alternate 0.1s' }}
            />
            <path
              d="M 12 45 L 22 45"
              style={{ animation: 'speed-line-flicker 0.4s infinite alternate 0.2s' }}
            />

            <path
              d="M 90 25 L 75 25"
              style={{ animation: 'speed-line-flicker 0.4s infinite alternate' }}
            />
            <path
              d="M 85 35 L 72 35"
              style={{ animation: 'speed-line-flicker 0.4s infinite alternate 0.1s' }}
            />
            <path
              d="M 88 45 L 78 45"
              style={{ animation: 'speed-line-flicker 0.4s infinite alternate 0.2s' }}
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

export default PawnPiece
