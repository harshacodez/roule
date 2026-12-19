import type { ReactNode } from 'react'

/** Zdog board dice (`DiceComponent`): roll animation wall-clock duration in ms (Monopoly + Ludo). */
export const BOARD_ZDOG_DICE_ROLLING_TIME_MS = 650

export const valueToClass: Record<number, string> = {
  1: 'one',
  2: 'two',
  3: 'three',
  4: 'four',
  5: 'five',
  6: 'six',
}

export const faceTransforms = {
  1: (size: number) => ({
    transform: `rotateX(-90deg) translateZ(${size / 2 + 0.5}px)`,
    width: `${size + 1}px`,
    height: `${size + 1}px`,
    left: `-0.5px`,
    top: `-0.5px`,
  }),
  2: (size: number) => ({
    transform: `translateZ(${size / 2 + 0.5}px)`,
    width: `${size + 1}px`,
    height: `${size + 1}px`,
    left: `-0.5px`,
    top: `-0.5px`,
  }),
  3: (size: number) => ({
    transform: `rotateY(180deg) translateZ(${size / 2 + 0.5}px)`,
    width: `${size + 1}px`,
    height: `${size + 1}px`,
    left: `-0.5px`,
    top: `-0.5px`,
  }),
  4: (size: number) => ({
    transform: `rotateY(-90deg) translateZ(${size / 2 + 0.5}px)`,
    width: `${size + 1}px`,
    height: `${size + 1}px`,
    left: `-0.5px`,
    top: `-0.5px`,
  }),
  5: (size: number) => ({
    transform: `rotateY(90deg) translateZ(${size / 2 + 0.5}px)`,
    width: `${size + 1}px`,
    height: `${size + 1}px`,
    left: `-0.5px`,
    top: `-0.5px`,
  }),
  6: (size: number) => ({
    transform: `rotateX(90deg) translateZ(${size / 2 + 0.5}px)`,
    width: `${size + 1}px`,
    height: `${size + 1}px`,
    left: `-0.5px`,
    top: `-0.5px`,
  }),
}

export const dotPositions: Record<number, number[]> = {
  1: [12],
  2: [11, 13],
  3: [6, 12, 18],
  4: [6, 8, 16, 18],
  5: [6, 8, 12, 16, 18],
  6: [6, 8, 11, 13, 16, 18],
}

export const faceClassNames = [
  '_3dface _3dface--one',
  '_3dface _3dface--two',
  '_3dface _3dface--three',
  '_3dface _3dface--four',
  '_3dface _3dface--five',
  '_3dface _3dface--six',
]

export const createArray = (length: number, mapFn: (index: number) => ReactNode): ReactNode[] => {
  const arr: ReactNode[] = []
  for (let i = 0; i < length; i++) {
    arr.push(mapFn(i))
  }
  return arr
}
