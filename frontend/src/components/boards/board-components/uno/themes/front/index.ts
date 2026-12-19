export * from '../types'

export { ClassicTheme, classicColors, getClassicPatterns } from '../ClassicTheme'
export { RoyalTheme, royalColors } from '../RoyalTheme'
export { NeonTheme, neonColors } from '../NeonTheme'
export { BauhausTheme, bauhausColors } from '../MinimalTheme'
export { LostCivilizationTheme, ancientColors } from '../ArcadeTheme'
export { FolkTheme, folkColors } from '../FolkTheme'
export { CasinoTheme, casinoColors } from '../CasinoTheme'

import { ClassicTheme } from '../ClassicTheme'
import { RoyalTheme } from '../RoyalTheme'
import { BauhausTheme } from '../MinimalTheme'
import { NeonTheme } from '../NeonTheme'
import { LostCivilizationTheme } from '../ArcadeTheme'
import { FolkTheme } from '../FolkTheme'
import { CasinoTheme } from '../CasinoTheme'
import type { ThemeRegistry, UnoCardTheme } from '../types'

export const themeRegistry: ThemeRegistry = {
  classic: ClassicTheme,
  royal: RoyalTheme,
  neon: NeonTheme,
  minimal: BauhausTheme,
  arcade: LostCivilizationTheme,
  folk: FolkTheme,
  casino: CasinoTheme,
}

export type ThemeName = keyof typeof themeRegistry

export const availableThemes = Object.keys(themeRegistry) as ThemeName[]

export const getTheme = (themeName: ThemeName | string): UnoCardTheme => {
  return themeRegistry[themeName as ThemeName] || ClassicTheme
}

export const defaultTheme = ClassicTheme

