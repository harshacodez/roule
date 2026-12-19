import type { CSSProperties, ReactNode } from 'react'

export interface DiceProps {
  /** Roll animation duration in milliseconds (wall-clock in `DiceComponent`). */
  rollingTime?: number
  onRoll?: (value: number) => void
  defaultValue?: number
  size?: number
  faceBg?: string
  faceColor?: string
  dotColor?: string
  faces?: string[]
  disabled?: boolean
  disabledDisplay?: boolean
  cheatValue?: number
  placement?: string
  sound?: string
  triggers?: string[]
  style?: CSSProperties
  className?: string
  texture?: 'wood' | 'hearts' | 'forest' | 'cyberpunk' | 'lava'
  /**
   * Fixed Zdog illustration rotation (radians) for a subtle 3D presentation.
   * Does not affect which face is “up” — only tilts the whole scene.
   */
  viewRotateX?: number
  viewRotateY?: number
  /** No inset border / shadow on the canvas — cleaner look for board-center dice */
  chromeless?: boolean
  /**
   * Brighten the rolled (+Z) face and dim other hull/inset faces — clearer read when the die is tilted.
   */
  frontEmphasisLighting?: boolean
  /**
   * Slowly orbit the Zdog scene (illustration.rotate.y). For store / picker previews; independent of roll.
   */
  autoRotate?: boolean
  /** Radians added per animation frame (~60fps). Default 0.012 */
  autoRotateSpeed?: number
  /** Multiplies illustration zoom so the die fills the canvas more (e.g. 1.45 for previews). */
  zoomMultiplier?: number
}

export interface DiceRef {
  rollDice: (value?: number) => void
}

export interface FaceElement {
  className: string
  children: ReactNode
  style: CSSProperties
}
