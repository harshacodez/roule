import type { DiceProps } from '../../types'
import type { ZdogDicePalette } from '../../zdogMaterials'
import type { ZdogDiceThemeModule } from './types'
import { cyberpunkTheme } from './cyberpunkTheme'
import { defaultTheme } from './defaultTheme'
import { forestTheme } from './forestTheme'
import { heartsTheme } from './heartsTheme'
import { lavaTheme } from './lavaTheme'
import { woodTheme } from './woodTheme'

const byTexture = {
  wood: woodTheme,
  hearts: heartsTheme,
  forest: forestTheme,
  cyberpunk: cyberpunkTheme,
  lava: lavaTheme,
} as const satisfies Record<NonNullable<DiceProps['texture']>, ZdogDiceThemeModule>

export function getZdogDiceTheme(
  texture: DiceProps['texture'] | undefined
): ZdogDiceThemeModule {
  if (texture && texture in byTexture) {
    return byTexture[texture]
  }
  return defaultTheme
}

export function resolveZdogThemePalette(
  params: Pick<DiceProps, 'texture' | 'faceBg' | 'faceColor' | 'dotColor'>
): ZdogDicePalette {
  if (params.faceBg || params.faceColor || params.dotColor) {
    return {
      cube: params.faceBg ?? params.faceColor ?? 'hsl(0 0% 99%)',
      dot: params.dotColor ?? 'hsl(206 6% 24%)',
      accent: params.dotColor ?? 'hsl(4 77% 55%)',
    }
  }
  return getZdogDiceTheme(params.texture).palette
}
