import Zdog from 'zdog'
import type { ZdogDiceMaterial, ZdogDicePalette } from '../../zdogMaterials'
import { zdogTextureZ } from './zdogFacePlane'
import { standardFaceMaterialExtras, type ShiftLightness } from './sharedMaterialParts'
import type { ZdogDiceSecondaryMaterial, ZdogDiceThemeModule } from './types'

// ---------------------------------------------------------------------------
// Cyberpunk V2: Sleek dot-matrix, perimeter traces, and layered neon glows
// ---------------------------------------------------------------------------
export const cyberpunkPalette = {
  cube: '#090a0f',    // Even darker, sleek black/blue void
  dot: '#00e5ff',     // Piercing cyan
  accent: '#ff0055',  // Aggressive neon pink
} satisfies ZdogDicePalette

export function cyberpunkMaterialExtras(
  cube: string,
  shiftLightness: ShiftLightness
): ZdogDiceSecondaryMaterial & {
  gridDot: string;
  pinkGlow: string;
  cyanGlow: string;
  traceDark: string;
} {
  const base = standardFaceMaterialExtras(cube, shiftLightness)
  return {
    ...base,
    insetFill: '#0d0e15',
    dotShadow: 'rgba(0, 229, 255, 0.5)',
    gridDot: '#1a1c29', // Subtle dots instead of harsh lines
    pinkGlow: 'rgba(255, 0, 85, 0.25)',
    cyanGlow: 'rgba(0, 229, 255, 0.25)',
    traceDark: '#1f2233'
  }
}

/** * 3-Tier Neon Glow - Creates a much smoother, realistic optical glow
 */
function drawNeonPath(
  group: unknown,
  path: { x: number; y: number }[],
  z: number,
  coreCol: string,
  glowCol: string,
  width: number
) {
  // 1. Broad outer glow
  new Zdog.Shape({
    addTo: group, path, translate: { z },
    stroke: width * 3.5, color: glowCol, closed: false
  })
  // 2. Tighter inner glow
  new Zdog.Shape({
    addTo: group, path, translate: { z: z + 0.001 },
    stroke: width * 1.8, color: glowCol, closed: false
  })
  // 3. Crisp, bright core
  new Zdog.Shape({
    addTo: group, path, translate: { z: z + 0.002 },
    stroke: width * 0.5, color: coreCol, closed: false
  })
}

export function applyCyberpunkFaceTexture(group: unknown, boxSize: number, m: ZdogDiceMaterial & Record<string, any>): void {
  const z = zdogTextureZ()
  const zTrace = zdogTextureZ(0.01)
  const s = boxSize * 0.45

  // --- 1. Sleek Dot Matrix Grid ---
  // Replaces the ugly lines with a clean, high-tech dot pattern
  const steps = 6
  const stepSize = (s * 2) / steps
  for (let x = -steps / 2; x <= steps / 2; x++) {
    for (let y = -steps / 2; y <= steps / 2; y++) {
      new Zdog.Shape({
        addTo: group,
        translate: { x: x * stepSize, y: y * stepSize, z },
        stroke: boxSize * 0.012,
        color: m.gridDot
      })
    }
  }

  // --- 2. Center Tech HUD Ring ---
  // A faint, dark ring that frames the central pip area
  new Zdog.Ellipse({
    addTo: group,
    diameter: s * 1.3,
    translate: { z: zTrace },
    stroke: boxSize * 0.008,
    color: m.traceDark,
  })

  // Cyan HUD targeting brackets (top-right and bottom-left)
  const bracketR = s * 0.65
  const bOffset = s * 0.18

  drawNeonPath(group, [
    { x: bracketR, y: -bracketR + bOffset },
    { x: bracketR, y: -bracketR },
    { x: bracketR - bOffset, y: -bracketR }
  ], zTrace, cyberpunkPalette.dot, m.cyanGlow, boxSize * 0.018)

  drawNeonPath(group, [
    { x: -bracketR, y: bracketR - bOffset },
    { x: -bracketR, y: bracketR },
    { x: -bracketR + bOffset, y: bracketR }
  ], zTrace, cyberpunkPalette.dot, m.cyanGlow, boxSize * 0.018)

  // --- 3. Perimeter Circuit Traces ---
  // Routing along the very edges so they don't intersect the pips directly

  // Pink Trace 1: Top Left Edge
  const t1 = [
    { x: -s * 0.9, y: -s * 0.3 },
    { x: -s * 0.9, y: -s * 0.7 },
    { x: -s * 0.7, y: -s * 0.9 },
    { x: -s * 0.3, y: -s * 0.9 },
  ]
  drawNeonPath(group, t1, zTrace, cyberpunkPalette.accent, m.pinkGlow, boxSize * 0.02)

  // Terminal Square Node
  new Zdog.Polygon({
    addTo: group, sides: 4, radius: boxSize * 0.025,
    translate: { x: -s * 0.3, y: -s * 0.9, z: zTrace + 0.003 },
    rotate: { z: Zdog.TAU / 8 }, // Diamond orientation
    stroke: boxSize * 0.015, color: cyberpunkPalette.accent, fill: true
  })

  // Pink Trace 2: Bottom Right Edge
  const t2 = [
    { x: s * 0.9, y: s * 0.3 },
    { x: s * 0.9, y: s * 0.7 },
    { x: s * 0.7, y: s * 0.9 },
    { x: s * 0.3, y: s * 0.9 },
  ]
  drawNeonPath(group, t2, zTrace, cyberpunkPalette.accent, m.pinkGlow, boxSize * 0.02)

  // Terminal Square Node
  new Zdog.Polygon({
    addTo: group, sides: 4, radius: boxSize * 0.025,
    translate: { x: s * 0.3, y: s * 0.9, z: zTrace + 0.003 },
    rotate: { z: Zdog.TAU / 8 },
    stroke: boxSize * 0.015, color: cyberpunkPalette.accent, fill: true
  })
}

export const cyberpunkTheme: ZdogDiceThemeModule = {
  id: 'cyberpunk',
  palette: cyberpunkPalette,
  materialExtras: cyberpunkMaterialExtras,
  applyFaceTexture: applyCyberpunkFaceTexture,
}