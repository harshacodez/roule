import Zdog from 'zdog'
import type { ZdogDiceMaterial, ZdogDicePalette } from '../../zdogMaterials'
import type { ZdogDicePipSpec, ZdogDiceThemeModule } from './types'
import { standardFaceMaterialExtras, type ShiftLightness } from './sharedMaterialParts'
import { ZDOG_DICE_FACE_Z } from '../../zdogDicePrimitives'

// ---------------------------------------------------------------------------
// Forest floor: wet mud base, fallen leaves, moss accents; stones = pip count
// ---------------------------------------------------------------------------
export const forestPalette = {
  cube: '#3d342a',
  dot: '#e8ede4',
  accent: '#5ee632',
} satisfies ZdogDicePalette

/**
 * Mud layer is a sharp `Rect` (not `RoundedRect`) so the four face corners aren’t cut out.
 * Slightly >1 overscans past the box face to hide stroke / sub-pixel gaps.
 */
const FOREST_MUD_OVERSCAN = 1.08

function mudFaceHalf(boxSize: number): number {
  return (boxSize * FOREST_MUD_OVERSCAN) / 2
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed++) * 10000
  return x - Math.floor(x)
}

function faceSeed(specs: ZdogDicePipSpec[]): number {
  let h = specs.length * 50287
  for (let i = 0; i < specs.length; i++) {
    const p = specs[i]
    h = (h * 31 + Math.round(p.x * 100) * 17 + Math.round(p.y * 100) * 13) >>> 0
  }
  return h
}

function wobbleLoop(cx: number, cy: number, radius: number, points: number, seed: number) {
  const path: { x: number; y: number }[] = []
  for (let i = 0; i < points; i++) {
    const t = i / points
    const a = t * Zdog.TAU + (seededRandom(seed + i * 13) - 0.5) * 0.55
    const r = radius * (0.72 + seededRandom(seed + i * 29) * 0.48)
    path.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r })
  }
  return path
}

/** Full-face mud: sharp rectangle + rim (no rounded corners → no corner gaps). */
function addMudInset(
  group: unknown,
  boxSize: number,
  strokeW: number,
  fill: string,
  rim: string,
  wetSheen: string
) {
  const w = boxSize * FOREST_MUD_OVERSCAN
  const z0 = ZDOG_DICE_FACE_Z

  new Zdog.Rect({
    addTo: group,
    width: w,
    height: w,
    translate: { z: z0 },
    stroke: 0,
    fill: true,
    color: fill,
  })

  new Zdog.Rect({
    addTo: group,
    width: w + boxSize * 0.02,
    height: w + boxSize * 0.02,
    translate: { z: z0 - 0.018 },
    stroke: Math.max(0.5, strokeW * 0.12),
    fill: false,
    color: rim,
  })

  for (let i = 0; i < 10; i++) {
    const t = i / 10
    const a = t * Zdog.TAU + seededRandom(i * 47 + 3) * 0.25
    const half = w * 0.5
    const br = half - boxSize * 0.015 + seededRandom(i * 91 + 1) * boxSize * 0.03
    new Zdog.Shape({
      addTo: group,
      path: [
        { x: Math.cos(a) * (br - boxSize * 0.018), y: Math.sin(a) * (br - boxSize * 0.018) },
        { x: Math.cos(a) * (br + boxSize * 0.022), y: Math.sin(a) * (br + boxSize * 0.022) },
      ],
      closed: false,
      stroke: boxSize * (0.012 + seededRandom(i * 19) * 0.01),
      color: wetSheen,
      translate: { z: z0 + 0.01 },
    })
  }
}

function pipClearanceSq(x: number, y: number, specs: ZdogDicePipSpec[], minD: number): boolean {
  const d2 = minD * minD
  for (const p of specs) {
    const dx = x - p.x
    const dy = y - p.y
    if (dx * dx + dy * dy < d2) return false
  }
  return true
}

function sampleDiskPoint(
  fSeed: number,
  i: number,
  attempt: number,
  rMax: number
): { x: number; y: number } {
  const s = fSeed + i * 7919 + attempt * 131
  const u = seededRandom(s)
  const v = seededRandom(s + 1)
  const r = Math.sqrt(u) * rMax
  const a = v * Zdog.TAU
  return { x: Math.cos(a) * r, y: Math.sin(a) * r }
}

/** Layer 1 — lumpy wet mud splotches (full face) */
function scatterMudPatches(
  group: unknown,
  boxSize: number,
  z: number,
  count: number,
  fSeed: number,
  pipSpecs: ZdogDicePipSpec[],
  pipDiameter: number
) {
  const rMax = mudFaceHalf(boxSize)
  const clearR = Math.max(pipDiameter * 1.2, boxSize * 0.13)
  const colors = ['#4a3d31', '#5c4a38', '#3d3329', '#524535', '#453a30']
  for (let i = 0; i < count; i++) {
    let x = 0
    let y = 0
    for (let attempt = 0; attempt < 14; attempt++) {
      const p = sampleDiskPoint(fSeed, i, attempt, rMax)
      x = p.x
      y = p.y
      if (pipClearanceSq(x, y, pipSpecs, clearR)) break
    }
    const scale = boxSize * (0.055 + seededRandom(fSeed + i * 29) * 0.08)
    new Zdog.Shape({
      addTo: group,
      path: wobbleLoop(0, 0, scale, 6 + (i % 3), fSeed + i * 401),
      translate: { x, y, z: z + seededRandom(fSeed + i * 17) * 0.006 },
      stroke: scale * 0.06,
      color: colors[i % colors.length],
      fill: true,
      closed: true,
    })
  }
}

/** Mud cracks / grain — sits in the wet layer */
function mudGrainStrokes(
  group: unknown,
  boxSize: number,
  z: number,
  count: number,
  fSeed: number,
  pipSpecs: ZdogDicePipSpec[],
  pipDiameter: number
) {
  const rMax = mudFaceHalf(boxSize)
  const clearR = Math.max(pipDiameter * 1.1, boxSize * 0.12)
  for (let i = 0; i < count; i++) {
    let x = 0
    let y = 0
    for (let att = 0; att < 12; att++) {
      const s = fSeed + i * 3109 + att * 47
      const u = seededRandom(s)
      const v = seededRandom(s + 1)
      x = (u - 0.5) * 2 * rMax
      y = (v - 0.5) * 2 * rMax
      if (x * x + y * y <= rMax * rMax && pipClearanceSq(x, y, pipSpecs, clearR)) break
    }
    const a = seededRandom(fSeed + i * 17) * Zdog.TAU
    const len = boxSize * (0.03 + seededRandom(fSeed + i * 23) * 0.07)
    new Zdog.Shape({
      addTo: group,
      path: [
        { x: x - Math.cos(a) * len * 0.5, y: y - Math.sin(a) * len * 0.5 },
        { x: x + Math.cos(a) * len * 0.5, y: y + Math.sin(a) * len * 0.5 },
      ],
      closed: false,
      stroke: boxSize * 0.0045,
      translate: { z },
      color: '#2a2218',
    })
  }
}

/** Layer 2 — fallen leaves on the mud */
function scatterLeaves(
  group: unknown,
  boxSize: number,
  z: number,
  count: number,
  fSeed: number,
  pipSpecs: ZdogDicePipSpec[],
  pipDiameter: number
) {
  const rMax = mudFaceHalf(boxSize)
  const clearR = Math.max(pipDiameter * 1.22, boxSize * 0.135)
  const leafColors = ['#5a4d2e', '#6b5c38', '#4d6b32', '#7a6235', '#556b3a', '#4a4028']
  for (let i = 0; i < count; i++) {
    let x = 0
    let y = 0
    for (let attempt = 0; attempt < 14; attempt++) {
      const p = sampleDiskPoint(fSeed, i, attempt, rMax)
      x = p.x
      y = p.y
      if (pipClearanceSq(x, y, pipSpecs, clearR)) break
    }
    const r = boxSize * (0.028 + seededRandom(fSeed + i * 53) * 0.038)
    new Zdog.Polygon({
      addTo: group,
      sides: 3,
      radius: r,
      translate: { x, y, z: z + seededRandom(fSeed + i * 41) * 0.004 },
      rotate: { z: seededRandom(fSeed + i * 67) * Zdog.TAU },
      stroke: r * 0.35,
      color: leafColors[i % leafColors.length],
      fill: true,
    })
  }
}

/** Layer 3 — small moss clumps on top of leaves/mud */
function mossTuft(
  group: unknown,
  ox: number,
  oy: number,
  z: number,
  scale: number,
  seed: number,
  dark: string,
  light: string,
  tip: string
) {
  for (let L = 0; L < 2; L++) {
    const path = wobbleLoop(0, 0, scale * (0.45 - L * 0.1), 5 + (L % 2), seed + L * 401)
    new Zdog.Shape({
      addTo: group,
      path,
      translate: {
        x: ox + (seededRandom(seed + L * 7) - 0.5) * scale * 0.15,
        y: oy + (seededRandom(seed + L * 11) - 0.5) * scale * 0.15,
        z: z + L * 0.005,
      },
      stroke: scale * (0.055 - L * 0.012),
      color: L === 0 ? dark : L % 2 === 1 ? light : tip,
      fill: true,
      closed: true,
    })
  }
}

function scatterMossLight(
  group: unknown,
  boxSize: number,
  z: number,
  count: number,
  fSeed: number,
  pipSpecs: ZdogDicePipSpec[],
  pipDiameter: number,
  dark: string,
  light: string,
  tip: string
) {
  const rMax = mudFaceHalf(boxSize)
  const clearR = Math.max(pipDiameter * 1.28, boxSize * 0.145)
  for (let i = 0; i < count; i++) {
    let x = 0
    let y = 0
    for (let attempt = 0; attempt < 14; attempt++) {
      const p = sampleDiskPoint(fSeed, i, attempt, rMax)
      x = p.x
      y = p.y
      if (pipClearanceSq(x, y, pipSpecs, clearR)) break
    }
    mossTuft(
      group,
      x,
      y,
      z + seededRandom(fSeed + i * 17) * 0.004,
      boxSize * (0.028 + seededRandom(fSeed + i * 29) * 0.034),
      fSeed + i * 991,
      dark,
      light,
      tip
    )
  }
}

function isAccentPip(spec: ZdogDicePipSpec, material: ZdogDiceMaterial): boolean {
  return spec.pipColor !== undefined && spec.pipColor === material.accent
}

/**
 * Stone pip — sized like a classic die dot (≈ pip diameter), reads as the count marker.
 */
function addStoneDotPip(
  group: unknown,
  x: number,
  y: number,
  pipDiameter: number,
  seed: number,
  material: ZdogDiceMaterial,
  accent: boolean
) {
  const zShadow = ZDOG_DICE_FACE_Z + 0.042
  const zStone = ZDOG_DICE_FACE_Z + 0.118
  // Match hemisphere footprint: one clear “dot” on the mud
  const baseR = pipDiameter * 0.5 * (0.94 + seededRandom(seed) * 0.12)
  const rockBody = '#6e7368'
  const rockShade = '#4a4e45'
  const rockHi = material.dot
  const glow = material.accent

  new Zdog.Ellipse({
    addTo: group,
    diameter: pipDiameter * 1.22,
    translate: { x, y, z: zShadow },
    stroke: 0,
    fill: true,
    color: '#1a1510',
  })

  const sides = 6 + Math.floor(seededRandom(seed + 2) * 3)
  const outer = wobbleLoop(0, 0, baseR, sides, seed + 3)
  new Zdog.Shape({
    addTo: group,
    path: outer,
    translate: { x, y, z: zStone - 0.01 },
    stroke: pipDiameter * 0.05,
    color: rockShade,
    fill: true,
    closed: true,
  })

  new Zdog.Shape({
    addTo: group,
    path: wobbleLoop(0, 0, baseR * 0.82, sides, seed + 9),
    translate: { x: x + baseR * 0.05, y: y - baseR * 0.04, z: zStone },
    stroke: pipDiameter * 0.035,
    color: rockBody,
    fill: true,
    closed: true,
  })

  new Zdog.Ellipse({
    addTo: group,
    diameter: baseR * 0.55,
    translate: { x: x - baseR * 0.12, y: y - baseR * 0.1, z: zStone + 0.008 },
    stroke: 0,
    fill: true,
    color: rockHi,
  })

  if (accent) {
    new Zdog.Ellipse({
      addTo: group,
      diameter: pipDiameter * 0.34,
      translate: { x: x + baseR * 0.06, y: y + baseR * 0.08, z: zStone + 0.022 },
      stroke: 0,
      fill: true,
      color: glow,
    })
  }
}

export const forestTheme: ZdogDiceThemeModule = {
  id: 'forest',
  palette: forestPalette,

  // Flatter than default shading so side/rear faces stay readable on a dark mud palette
  faceLightnessDeltas: {
    faceTop: 0.062,
    faceFront: 0.05,
    faceRight: 0.042,
    faceLeft: 0.028,
    faceBottom: 0.018,
    faceRear: 0.01,
  },

  materialExtras: (cube: string, shift: ShiftLightness) => ({
    ...standardFaceMaterialExtras(cube, shift),
    edge: shift(cube, -0.12),
    insetFill: '#453a32',
    insetStroke: '#342b24',
    mossDark: '#355525',
    mossLight: '#6a8f48',
    vine: '#2a2218',
    spore: '#b8c9a0',
  }),

  modifyBox: (box: unknown, _material: ZdogDiceMaterial) => {
    const b = box as { stroke?: number }
    b.stroke = Math.max(b.stroke ?? 4, 12)
  },

  renderFace: (
    group: unknown,
    boxSize: number,
    stroke: number,
    material: ZdogDiceMaterial,
    _renderPips: () => void,
    pipSpecs: ZdogDicePipSpec[],
    pipDiameter: number
  ) => {
    const fs = faceSeed(pipSpecs)
    const mossDark = material.mossDark ?? '#355525'
    const mossLight = material.mossLight ?? '#6a8f48'
    const wetRim = '#5a5044'

    addMudInset(group, boxSize, stroke, material.insetFill, material.insetStroke, wetRim)

    const zMud = ZDOG_DICE_FACE_Z + 0.012
    scatterMudPatches(group, boxSize, zMud, 22, fs + 101, pipSpecs, pipDiameter)
    mudGrainStrokes(group, boxSize, zMud + 0.008, 22, fs + 2103, pipSpecs, pipDiameter)

    const zLeaf = ZDOG_DICE_FACE_Z + 0.028
    scatterLeaves(group, boxSize, zLeaf, 16, fs + 3301, pipSpecs, pipDiameter)

    const zMoss = ZDOG_DICE_FACE_Z + 0.042
    scatterMossLight(group, boxSize, zMoss, 7, fs + 4403, pipSpecs, pipDiameter, mossDark, mossLight, '#8ec968')

    for (let i = 0; i < pipSpecs.length; i++) {
      const spec = pipSpecs[i]
      addStoneDotPip(group, spec.x, spec.y, pipDiameter, fs + i * 777 + 2048, material, isAccentPip(spec, material))
    }
  },
}
