/**
 * Low-level Zdog face helpers. Themes that implement `renderFace` can import these
 * to reuse chamfers, pip placement, and face depth constants.
 */
import Zdog from 'zdog'
import { ZDOG_DICE_FACE_Z, zdogTextureZ } from './zdog/themes/zdogFacePlane'

export { ZDOG_DICE_FACE_Z, zdogTextureZ }

export function addChamferedInset(
  group: unknown,
  boxSize: number,
  strokeW: number,
  fill: string,
  rim: string
) {
  const w = boxSize * 0.86
  const cr = boxSize * 0.065
  new Zdog.RoundedRect({
    addTo: group,
    width: w,
    height: w,
    cornerRadius: cr,
    translate: { z: ZDOG_DICE_FACE_Z },
    stroke: 0,
    fill: true,
    color: fill,
  })
  new Zdog.RoundedRect({
    addTo: group,
    width: w,
    height: w,
    cornerRadius: cr,
    translate: { z: ZDOG_DICE_FACE_Z - 0.02 },
    stroke: Math.max(0.45, strokeW * 0.1),
    fill: false,
    color: rim,
  })
}

export function placePip(
  group: unknown,
  dotTemplate: { copy: (o: Record<string, unknown>) => void },
  x: number,
  y: number,
  diameter: number,
  pipColor: string,
  shadow: string
) {
  new Zdog.Ellipse({
    addTo: group,
    diameter: diameter * 1.28,
    translate: { x, y, z: ZDOG_DICE_FACE_Z + 0.08 },
    stroke: 0,
    fill: true,
    color: shadow,
  })
  dotTemplate.copy({ addTo: group, translate: { x, y }, color: pipColor })
}
