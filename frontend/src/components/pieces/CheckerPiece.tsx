import React, { useState } from 'react'
import { colorUtils, movementKeyframes, pieceStyleFillsParent, type GamePieceBaseProps } from './types'

export const CheckerPiece: React.FC<GamePieceBaseProps> = ({
  color = '#e63946',
  size = 48,
  onClick,
  className = '',
  style,
  isMoving = false,
}) => {
  const [isHovered, setIsHovered] = useState(false)

  const fillParent = pieceStyleFillsParent(style)

  const edgeColor = colorUtils.darken(color, 50)
  const depth = Math.max(3, Math.round((fillParent ? Math.min(size, 40) : size) * 0.08))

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
        transition:
          'left 400ms cubic-bezier(0.22, 1, 0.36, 1), top 400ms cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: 'left, top',
        ...style,
      }}
    >
      {/* SVG for crisp rendering at all sizes */}
      <svg
        width={fillParent ? '100%' : size}
        height={fillParent ? '100%' : size + depth}
        viewBox={`0 0 ${size} ${size + depth}`}
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          display: 'block',
          overflow: 'visible',
          filter: `drop-shadow(0 ${Math.max(2, size * 0.06)}px ${Math.max(4, size * 0.1)}px rgba(0, 0, 0, ${isHovered ? 0.5 : 0.35}))`,
          transform: isHovered ? 'translateY(-2px)' : 'translateY(0)',
          transition: 'transform 150ms ease-out, filter 150ms ease-out',
        }}
      >
        {/* 3D edge/depth */}
        <ellipse
          cx={size / 2}
          cy={size / 2 + depth}
          rx={size / 2 - 1}
          ry={size / 2 - 1}
          fill={edgeColor}
          stroke="#1a1a1a"
          strokeWidth={Math.max(2, size * 0.05)}
        />

        {/* Main face */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - 1}
          fill={color}
          stroke="#1a1a1a"
          strokeWidth={Math.max(2, size * 0.05)}
          style={{
            filter: isHovered ? 'brightness(1.1)' : 'brightness(1)',
            transition: 'filter 150ms ease-out',
          }}
        />

        {/* Inner ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={size * 0.32}
          fill="none"
          stroke="#1a1a1a"
          strokeWidth={Math.max(1.5, size * 0.035)}
        />
      </svg>

      {/* Keyframes for movement animation */}
      <style dangerouslySetInnerHTML={{ __html: movementKeyframes }} />

      {/* Landing bounce effect */}
      {isMoving && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            animation: 'piece-land 300ms ease-out forwards',
          }}
        />
      )}
    </div>
  )
}
