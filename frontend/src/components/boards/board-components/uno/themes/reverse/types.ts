import type { CSSProperties } from 'react'
import type { ReverseCardBackStyle } from '../reverseCardThemes'

export interface ReverseCardThemeProps {
  className?: string
  coverImg?: string
  styles: ReverseCardBackStyle
  logoFilterStyle: CSSProperties
}

