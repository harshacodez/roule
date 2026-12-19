import React from 'react'

// Base props shared by all game pieces
export interface GamePieceBaseProps {
  color?: string
  size?: number
  onClick?: () => void
  className?: string
  style?: React.CSSProperties
  isMoving?: boolean
  forceHover?: boolean
}

// Available piece types
export type PieceType =
  | 'checker'
  | 'king'
  | 'knight'
  | 'pawn'
  | 'poker'
  | 'location-pin'
  | 'robot'
  | 'star'
  | 'donut'
  | 'watermelon'
  | 'rocket'
  | 'car'
  | 'ship'
  | 'bee'
  | 'duck'

// Props for the main GamePiece component
export interface GamePieceProps extends GamePieceBaseProps {
  piece?: PieceType
}

/** When parent passes `width/height: 100%`, SVG must scale inside the box (Monopoly token wrapper). */
export function pieceStyleFillsParent(style?: React.CSSProperties): boolean {
  return style?.width === '100%' && style?.height === '100%'
}

// Color utility functions shared across pieces
export const colorUtils = {
  darken: (hex: string, amount: number = 50): string => {
    let c = hex.replace('#', '')
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]
    const num = parseInt(c, 16)
    const r = Math.max(0, (num >> 16) - amount)
    const g = Math.max(0, ((num >> 8) & 0xff) - amount)
    const b = Math.max(0, (num & 0xff) - amount)
    return `rgb(${r}, ${g}, ${b})`
  },

  lighten: (hex: string, amount: number = 50): string => {
    let c = hex.replace('#', '')
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]
    const num = parseInt(c, 16)
    const r = Math.min(255, (num >> 16) + amount)
    const g = Math.min(255, ((num >> 8) & 0xff) + amount)
    const b = Math.min(255, (num & 0xff) + amount)
    return `rgb(${r}, ${g}, ${b})`
  },

  toRgba: (hex: string, alpha: number = 1): string => {
    let c = hex.replace('#', '')
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]
    const num = parseInt(c, 16)
    const r = num >> 16
    const g = (num >> 8) & 0xff
    const b = num & 0xff
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  },
}

// Animation keyframes CSS (can be imported in pieces that need it)
export const movementKeyframes = `
  @keyframes piece-land {
    0% { transform: scale(1.08); }
    50% { transform: scale(0.96); }
    100% { transform: scale(1); }
  }
  @keyframes piece-bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-3px); }
  }
  @keyframes piece-pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.85; }
  }
`
