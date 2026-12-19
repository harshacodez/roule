/** Z offset for inset / pip / texture geometry on each die face (into the cube). */
export const ZDOG_DICE_FACE_Z = -0.55

export function zdogTextureZ(epsilon = 0.02): number {
  return ZDOG_DICE_FACE_Z + epsilon
}
