import { ArrowUp, StarIcon } from 'lucide-react'

export const colorPath = {
  blue: [66, 67, 64, 61, 58, 55],
  yellow: [5, 4, 7, 10, 13, 16],
  red: [48, 49, 46, 43, 40, 37],
  green: [23, 22, 25, 28, 31, 34],
}

export const coloredPositions = [
  66, 67, 64, 61, 58, 55, 5, 4, 7, 10, 13, 16, 48, 49, 46, 43, 40, 37, 23, 22, 25, 28, 31, 34,
]

export const safeZones = [6, 24, 47, 65, 66, 48, 23, 5] // 66,48,23,5 = starting squares

export const startSquares = [66, 48, 23, 5] as const

export const arrowPositions = [1, 19, 52, 70]

export const tailToHex = {
  blue: '#1e40af',
  yellow: '#d97706',
  red: '#991b1b',
  green: '#0d9488',
}

export const defaultColorClass: Record<string, string> = {
  blue: 'bg-blue-600',
  yellow: 'bg-yellow-600',
  red: 'bg-red-600',
  green: 'bg-green-600',
}

export const safeZoneColors: Record<number, keyof typeof tailToHex> = {
  6: 'yellow',
  24: 'green',
  47: 'red',
  65: 'blue',
  // starting squares (star uses path color)
  66: 'blue',
  48: 'red',
  23: 'green',
  5: 'yellow',
}

export const arrowColors: Record<number, keyof typeof tailToHex> = {
  1: 'yellow',
  19: 'green',
  52: 'red',
  70: 'blue',
}

export const arrowRotations: Record<number, string> = {
  1: 'rotate-180',
  19: 'rotate-180',
  52: 'rotate-0',
  70: 'rotate-0',
}

export function getColorFromPosition(position: number) {
  for (const [color, positions] of Object.entries(colorPath)) {
    if (positions.includes(position)) {
      return color
    }
  }
  return null
}

export interface LudoTileThemeProps {
  position: number
  color: string | null
  isHighlighted?: boolean
}

export { ArrowUp, StarIcon }
