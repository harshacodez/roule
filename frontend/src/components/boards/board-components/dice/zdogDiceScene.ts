import Zdog from 'zdog'
import { getZdogDiceTheme } from './zdog/themes/registry'
import { shiftLightness, type ZdogDiceMaterial } from './zdogMaterials'
import { addChamferedInset, placePip } from './zdogDicePrimitives'
import type { DiceProps } from './types'
import type { ZdogDicePipSpec } from './zdog/themes/types'

export type ZdogDiceRoot = {
  rotate: { x: number; y: number; z: number }
}

export type ZdogPipSpec = ZdogDicePipSpec

export { addChamferedInset, placePip } from './zdogDicePrimitives'
export { ZDOG_DICE_FACE_Z, zdogTextureZ } from './zdog/themes/zdogFacePlane'

export type BuildZdogDiceOptions = {
  /** Match Dice `frontEmphasisLighting` — hull + inset read hierarchy */
  frontEmphasisLighting?: boolean
}

export function buildZdogDice(
  illustration: unknown,
  material: ZdogDiceMaterial,
  texture: DiceProps['texture'] | undefined,
  boxSize: number,
  stroke: number,
  diameter: number,
  offset: number,
  options?: BuildZdogDiceOptions
): ZdogDiceRoot {
  const TAU = Zdog.TAU as number
  const theme = getZdogDiceTheme(texture)
  const fe = !!options?.frontEmphasisLighting

  const dice = new Zdog.Box({
    addTo: illustration,
    color: material.edge,
    stroke,
    width: boxSize,
    height: boxSize,
    depth: boxSize,
    frontFace: material.faceFront,
    rearFace: material.faceRear,
    leftFace: material.faceLeft,
    rightFace: material.faceRight,
    topFace: material.faceTop,
    bottomFace: material.faceBottom,
  }) as ZdogDiceRoot

  theme.modifyBox?.(dice, material)

  const dot = new Zdog.Hemisphere({
    color: material.dot,
    stroke: 0,
    diameter,
  }) as { copy: (o: Record<string, unknown>) => void }

  const mkFace = (
    translate: { x?: number; y?: number; z?: number },
    rotate: { x?: number; y?: number; z?: number },
    pipSpecs: ZdogPipSpec[],
    /** +Z pip plane = rolled “value” face toward default camera */
    faceRole: 'value' | 'other' = 'other'
  ) => {
    const g = new Zdog.Group({
      addTo: dice,
      translate,
      rotate,
    })

    const renderStandardPips = () => {
      pipSpecs.forEach(({ x, y, pipColor }) => {
        placePip(g, dot, x, y, diameter, pipColor ?? material.dot, material.dotShadow)
      })
    }

    if (theme.renderFace) {
      theme.renderFace(g, boxSize, stroke, material, renderStandardPips, pipSpecs, diameter)
    } else {
      let insetFill = material.insetFill
      let insetStroke = material.insetStroke
      if (fe) {
        if (faceRole === 'value') {
          insetFill = shiftLightness(material.insetFill, 0.07)
          insetStroke = shiftLightness(material.insetStroke, 0.05)
        } else {
          insetFill = shiftLightness(material.insetFill, -0.09)
          insetStroke = shiftLightness(material.insetStroke, -0.07)
        }
      }
      addChamferedInset(g, boxSize, stroke, insetFill, insetStroke)
      // Under front-emphasis, only the rolled (+Z) face keeps the subtle highlight stroke.
      if (!fe || faceRole === 'value') {
        theme.applyFaceTexture?.(g, boxSize, material)
      }
      renderStandardPips()
    }
  }

  mkFace({ y: (boxSize / 2 + stroke / 2) * -1 }, { x: TAU / 4 }, [{ x: 0, y: 0, pipColor: material.accent }], 'other')

  mkFace({ y: boxSize / 2 + stroke / 2 }, { x: (TAU / 4) * -1 }, [
    { x: offset, y: offset * -1 },
    { x: offset, y: 0 },
    { x: offset, y: offset },
    { x: offset * -1, y: offset },
    { x: offset * -1, y: 0 },
    { x: offset * -1, y: offset * -1 },
  ])

  mkFace({ z: (boxSize / 2 + stroke / 2) * -1 }, { x: TAU / 2 }, [
    { x: offset, y: offset * -1 },
    { x: offset * -1, y: offset },
  ])

  mkFace({ z: boxSize / 2 + stroke / 2 }, {}, [
    { x: 0, y: 0 },
    { x: offset, y: offset * -1 },
    { x: offset, y: offset },
    { x: offset * -1, y: offset },
    { x: offset * -1, y: offset * -1 },
  ], 'value')

  mkFace({ x: (boxSize / 2 + stroke / 2) * -1 }, { y: TAU / 4 }, [
    { x: 0, y: 0 },
    { x: offset, y: offset * -1 },
    { x: offset * -1, y: offset },
  ])

  mkFace({ x: boxSize / 2 + stroke / 2 }, { y: (TAU / 4) * -1 }, [
    { x: offset, y: offset * -1 },
    { x: offset, y: offset },
    { x: offset * -1, y: offset },
    { x: offset * -1, y: offset * -1 },
  ])

  theme.decorateDice?.(dice, boxSize, stroke, material)

  return dice
}
