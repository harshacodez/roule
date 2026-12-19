import type { CSSProperties } from 'react'

export const getPlacementStyles = (placement: string | undefined, size: number): CSSProperties => {
  if (!placement) return {}

  const placementParts = placement.split('-')
  return placementParts.reduce((acc, part) => {
    if (['left', 'right'].includes(part)) {
      acc[part as 'left' | 'right'] = 0
    } else {
      acc[part as 'top' | 'bottom'] = `-${size}px`
    }
    return acc
  }, {} as CSSProperties)
}

export const getCyberpunkDotClass = (faceNumber: number, isCyberpunk: boolean): string => {
  if (!isCyberpunk) return ''

  if (faceNumber === 1 || faceNumber === 4) {
    return 'neonDots green'
  } else if (faceNumber === 2 || faceNumber === 5) {
    return 'neonDots alternate'
  } else {
    return 'neonDots'
  }
}
