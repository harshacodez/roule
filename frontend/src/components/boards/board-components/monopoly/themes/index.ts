export * from './types'
export { defaultTheme } from './default'
export { spaceTheme } from './space'
export { ancientTheme } from './ancient'
export { natureTheme } from './nature'

import type { MonopolyThemeConfig, MonopolyThemeId } from './types'
import { defaultTheme } from './default'
import { spaceTheme } from './space'
import { ancientTheme } from './ancient'
import { natureTheme } from './nature'

// Only themes with custom styling are listed here. Any other theme id uses default styling.
const themeRegistry: Record<string, MonopolyThemeConfig> = {
  default: defaultTheme,
  space: spaceTheme,
  ancient: ancientTheme,
  nature: natureTheme,
}

/** Theme ids that have custom styling (for tester/dev). Other theme ids use default styling. */
export const monopolyThemeIds: MonopolyThemeId[] = ['default', 'space', 'ancient', 'nature', 'asian', 'european', 'american', 'african']

/**
 * Resolve theme id to config. If the theme has no styling file, returns default styling.
 */
export function getMonopolyTheme(themeId: string | undefined | null): MonopolyThemeConfig {
  if (!themeId) return defaultTheme
  return themeRegistry[themeId] ?? defaultTheme
}
