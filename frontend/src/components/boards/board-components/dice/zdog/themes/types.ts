import type { ZdogDiceMaterial, ZdogDicePalette } from '../../zdogMaterials'
import type { DiceProps } from '../../types'
import type { ShiftLightness } from './sharedMaterialParts'

export type ZdogDiceSecondaryMaterial = Pick<
  ZdogDiceMaterial,
  | 'dotShadow'
  | 'edge'
  | 'insetFill'
  | 'insetStroke'
  | 'grain'
  | 'grain2'
  | 'gridLine'
  | 'ember'
  | 'crack'
  | 'moss'
  | 'shimmer'
  | 'mossDark'
  | 'mossLight'
  | 'vine'
  | 'spore'
>

export type ZdogThemeMaterialExtras = (
  cube: string,
  shiftLightness: ShiftLightness
) => ZdogDiceSecondaryMaterial

/** Pip layout for the current face (standard dice positions; optional per-pip color, e.g. 1-face accent). */
export type ZdogDicePipSpec = { x: number; y: number; pipColor?: string }

/**
 * When set, the theme composes the entire face (inset, decals, pip order / z-order).
 * Call `renderPips()` for default hemispheres, or use `pipSpecs` + `pipDiameter` for custom markers.
 */
export type ZdogDiceRenderFace = (
  group: unknown,
  boxSize: number,
  stroke: number,
  material: ZdogDiceMaterial,
  renderPips: () => void,
  pipSpecs: ZdogDicePipSpec[],
  pipDiameter: number
) => void

/** Optional hook on the root die box (stroke, visibility, per-face overrides, etc.). */
export type ZdogDiceModifyBox = (box: unknown, material: ZdogDiceMaterial) => void

/** After all faces exist — e.g. moss on corners/edges (children of `dice`). */
export type ZdogDiceDecorateDice = (
  dice: unknown,
  boxSize: number,
  stroke: number,
  material: ZdogDiceMaterial
) => void

/**
 * OKLCH lightness delta per box face (same units as `shiftLightness` in zdogMaterials).
 * Omitted keys use the engine default so themes can flatten shading for dark palettes.
 */
export type ZdogDiceFaceLightnessDeltas = Partial<{
  faceFront: number
  faceRear: number
  faceLeft: number
  faceRight: number
  faceTop: number
  faceBottom: number
}>

export interface ZdogDiceThemeModule {
  id: NonNullable<DiceProps['texture']> | 'default'
  palette: ZdogDicePalette
  materialExtras: ZdogThemeMaterialExtras
  /**
   * Legacy decorator: used only when `renderFace` is not defined.
   * Runs after default chamfer, before pips.
   */
  applyFaceTexture?: (group: unknown, boxSize: number, material: ZdogDiceMaterial) => void
  /** Full face composition; takes precedence over applyFaceTexture + default chamfer. */
  renderFace?: ZdogDiceRenderFace
  /** Tweak the Zdog.Box after creation. */
  modifyBox?: ZdogDiceModifyBox
  /** Extra geometry parented to the root die (corners, edges). */
  decorateDice?: ZdogDiceDecorateDice
  /** Override pseudo-lighting on the six box faces (dark themes often need flatter deltas). */
  faceLightnessDeltas?: ZdogDiceFaceLightnessDeltas
}
