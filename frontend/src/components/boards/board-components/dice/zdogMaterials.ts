import { converter, formatHex, parse, toGamut } from 'culori'
import type { DiceProps } from './types'
import { getZdogDiceTheme, resolveZdogThemePalette } from './zdog/themes/registry'

const toOklch = converter('oklch')
const inOklchGamut = toGamut('oklch')

export function shiftLightness(color: string, dL: number): string {
  const p = parse(color)
  if (!p) return color
  const o = toOklch(p)
  if (!o || o.l === undefined) return formatHex(p) ?? color
  const next = { ...o, l: Math.min(0.985, Math.max(0.02, o.l + dL)) }
  return formatHex(inOklchGamut(next)) ?? color
}

export interface ZdogDicePalette {
  cube: string
  dot: string
  accent: string
}

export interface ZdogDiceMaterial extends ZdogDicePalette {
  dotShadow: string
  edge: string
  faceFront: string
  faceRear: string
  faceLeft: string
  faceRight: string
  faceTop: string
  faceBottom: string
  insetFill: string
  insetStroke: string
  grain: string
  grain2: string
  gridLine: string
  ember: string
  crack: string
  moss: string
  shimmer: string
  /** Forest theme (renderFace) — optional extras from theme `materialExtras`. */
  mossDark?: string
  mossLight?: string
  vine?: string
  spore?: string
}

export function resolveZdogDicePalette(
  params: Pick<DiceProps, 'texture' | 'faceBg' | 'faceColor' | 'dotColor'>
): ZdogDicePalette {
  return resolveZdogThemePalette(params)
}

export function resolveZdogDiceMaterial(
  params: Pick<DiceProps, 'texture' | 'faceBg' | 'faceColor' | 'dotColor'> & {
    frontEmphasisLighting?: boolean
  }
): ZdogDiceMaterial {
  const { cube, dot, accent } = resolveZdogThemePalette(params)
  const theme = getZdogDiceTheme(params.texture)
  const secondary = theme.materialExtras(cube, shiftLightness)
  const fe = !!params.frontEmphasisLighting

  const d = theme.faceLightnessDeltas
  // Monopoly-style read: +Z “value” face pops; other hull faces recede (less competing detail).
  const faceFront = shiftLightness(cube, fe ? 0.13 : d?.faceFront ?? 0.055)
  const faceTop = shiftLightness(cube, fe ? -0.04 : d?.faceTop ?? 0.09)
  const faceRight = shiftLightness(cube, fe ? -0.07 : d?.faceRight ?? 0.035)
  const faceLeft = shiftLightness(cube, fe ? -0.09 : d?.faceLeft ?? -0.055)
  const faceBottom = shiftLightness(cube, fe ? -0.1 : d?.faceBottom ?? -0.09)
  const faceRear = shiftLightness(cube, fe ? -0.17 : d?.faceRear ?? -0.12)

  return {
    cube,
    dot,
    accent,
    faceFront,
    faceRear,
    faceLeft,
    faceRight,
    faceTop,
    faceBottom,
    ...secondary,
  }
}

export function materialCacheKey(
  m: ZdogDiceMaterial,
  texture: DiceProps['texture'] | undefined,
  frontEmphasisLighting?: boolean
): string {
  return [
    texture ?? '',
    m.cube,
    m.dot,
    m.accent,
    m.faceFront,
    m.edge,
    m.insetFill,
    m.gridLine,
    frontEmphasisLighting ? 'fe1' : 'fe0',
  ].join('|')
}
