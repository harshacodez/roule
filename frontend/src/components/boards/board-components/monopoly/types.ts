// Shared types for Monopoly card components

import type { MonopolyThemeConfig } from './themes/types'

/** Pixel width of the card surface; used to scale typography and badges. */
export interface CardDimensionsProps {
  cardWidth: number
}

export interface CardData {
  name: string
  price?: number
  icon: string
  subtype?: string
}

export interface MonopolyCardProps {
  direction?: string
  card?: CardData
  dirClass?: string
  isMortgageable?: boolean
  position?: number
  /** Theme config for card styling (optional). When set, card uses theme background/border. */
  themeConfig?: MonopolyThemeConfig | null
  /** Actual theme id from the board (e.g. 'european', 'american'). Used for display names when theme has no custom config (continent themes). */
  themeId?: string
}
