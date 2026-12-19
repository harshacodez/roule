import type { ZdogDiceMaterial } from '../../zdogMaterials'

export type ShiftLightness = (color: string, deltaL: number) => string

/** Secondary colors shared by wood, hearts, forest, and default themes. */
export function standardFaceMaterialExtras(
  cube: string,
  shiftLightness: ShiftLightness
): Pick<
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
> {
  return {
    dotShadow: 'rgba(0,0,0,0.28)',
    edge: shiftLightness(cube, -0.14),
    insetFill: shiftLightness(cube, -0.04),
    insetStroke: shiftLightness(cube, -0.12),
    grain: shiftLightness(cube, -0.18),
    grain2: shiftLightness(cube, -0.28),
    gridLine: 'rgba(128,128,128,0.25)',
    ember: 'rgba(255,120,40,0.4)',
    crack: shiftLightness(cube, -0.35),
    moss: shiftLightness(cube, 0.06),
    shimmer: 'rgba(255,255,255,0.35)',
  }
}
