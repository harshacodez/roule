// Theme types
export * from './types'

// Individual themes
export { ClassicTheme, classicColors, getClassicPatterns } from './ClassicTheme'
export { RoyalTheme, royalColors } from './RoyalTheme'
export { NeonTheme, neonColors } from './NeonTheme'
export { BauhausTheme, bauhausColors } from './MinimalTheme'
export { LostCivilizationTheme, ancientColors } from './ArcadeTheme'
export { FolkTheme, folkColors } from './FolkTheme'
export { CasinoTheme, casinoColors } from './CasinoTheme'

// Theme imports for registry
import { ClassicTheme } from './ClassicTheme'
import { RoyalTheme } from './RoyalTheme'
import { BauhausTheme } from './MinimalTheme'
import { NeonTheme } from './NeonTheme'
import { LostCivilizationTheme } from './ArcadeTheme'
import { FolkTheme } from './FolkTheme'
import { CasinoTheme } from './CasinoTheme'
import type { ThemeRegistry, UnoCardTheme } from './types'

// Theme registry - all available themes
export const themeRegistry: ThemeRegistry = {
  classic: ClassicTheme,
  royal: RoyalTheme,
  neon: NeonTheme,
  minimal: BauhausTheme,
  arcade: LostCivilizationTheme,
  folk: FolkTheme,
  casino: CasinoTheme,
}

// Theme name type for type safety
export type ThemeName = keyof typeof themeRegistry

// Available theme names as array
export const availableThemes = Object.keys(themeRegistry) as ThemeName[]

// Get theme by name with fallback to classic
export const getTheme = (themeName: ThemeName | string): UnoCardTheme => {
  return themeRegistry[themeName as ThemeName] || ClassicTheme
}

// Default theme
export const defaultTheme = ClassicTheme
