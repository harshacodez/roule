import Zdog from 'zdog'
import type { ZdogDiceMaterial, ZdogDicePalette } from '../../zdogMaterials'
import { zdogTextureZ } from './zdogFacePlane'
import { standardFaceMaterialExtras, type ShiftLightness } from './sharedMaterialParts'
import type { ZdogDiceSecondaryMaterial, ZdogDiceThemeModule } from './types'

// ---------------------------------------------------------------------------
// Volcanic Lava: Glowing magma fissures, obsidian rock chunks, floating embers
// ---------------------------------------------------------------------------
export const lavaPalette = {
  cube: '#121214',    // Deep, dark obsidian base
  dot: '#ffcc00',     // White-hot magma pips
  accent: '#ffffff',  // Blinding white for the accent
} satisfies ZdogDicePalette

export function lavaMaterialExtras(
  cube: string,
  shiftLightness: ShiftLightness
): ZdogDiceSecondaryMaterial & {
  magmaBase: string;
  magmaGlow: string;
  magmaCore: string;
  rockDark: string;
  rockLight: string;
  ember: string;
} {
  const base = standardFaceMaterialExtras(cube, shiftLightness)
  return {
    ...base,
    insetFill: '#0d0d0f', // Pitch black under-layer
    dotShadow: 'rgba(255, 80, 0, 0.6)', // Intense fiery glow under pips
    magmaBase: 'rgba(200, 20, 0, 0.5)',   // Deep red heat
    magmaGlow: 'rgba(255, 100, 0, 0.7)',  // Bright orange glow
    magmaCore: '#ffea00',                 // Yellow-hot center
    rockDark: '#1a1a1f',                  // Cooled basalt
    rockLight: '#2a2a30',                 // Edges of the rock
    ember: '#ffaa00',                     // Floating spark color
  }
}

/** 3-Tier Magma Glow for deep, fiery fissures */
function drawMagmaFissure(
  group: unknown,
  path: { x: number; y: number }[],
  z: number,
  m: ReturnType<typeof lavaMaterialExtras>,
  width: number
) {
  // 1. Deep Red Heat Radiation
  new Zdog.Shape({
    addTo: group, path, translate: { z },
    stroke: width * 4, color: m.magmaBase, closed: false
  })
  // 2. Bright Orange Magma
  new Zdog.Shape({
    addTo: group, path, translate: { z: z + 0.001 },
    stroke: width * 2, color: m.magmaGlow, closed: false
  })
  // 3. White/Yellow Hot Core
  new Zdog.Shape({
    addTo: group, path, translate: { z: z + 0.002 },
    stroke: width * 0.6, color: m.magmaCore, closed: false
  })
}

/** Draws a jagged, asymmetrical chunk of cooled rock */
function drawRockChunk(
  group: unknown,
  path: { x: number; y: number }[],
  z: number,
  m: ReturnType<typeof lavaMaterialExtras>
) {
  // Base rock
  new Zdog.Shape({
    addTo: group, path, translate: { z },
    stroke: 2, fill: true, color: m.rockDark, closed: true
  })
  // Rock highlight/bevel edge to give it 3D depth
  new Zdog.Shape({
    addTo: group, path, translate: { z: z + 0.001 },
    stroke: 0.5, fill: false, color: m.rockLight, closed: true
  })
}

export function applyLavaFaceTexture(
  group: unknown,
  boxSize: number,
  material: ZdogDiceMaterial & Record<string, any>
): void {
  // Pass through 'unknown' to satisfy TypeScript's strict overlap rules
  const m = material as unknown as ReturnType<typeof lavaMaterialExtras>

  const z = zdogTextureZ()
  const zRock = zdogTextureZ(0.005)
  const zEmber = zdogTextureZ(0.015)
  const s = boxSize * 0.45

  // --- 1. Glowing Magma Fissures ---
  const crackWidth = boxSize * 0.02

  drawMagmaFissure(group, [
    { x: -s * 0.8, y: -s * 0.7 },
    { x: -s * 0.3, y: -s * 0.2 },
    { x: s * 0.1, y: s * 0.1 },
    { x: s * 0.6, y: s * 0.8 }
  ], z, m, crackWidth)

  drawMagmaFissure(group, [
    { x: -s * 0.3, y: -s * 0.2 },
    { x: s * 0.2, y: -s * 0.4 },
    { x: s * 0.8, y: -s * 0.2 }
  ], z, m, crackWidth)

  // --- 2. Floating Obsidian Rock Chunks ---
  drawRockChunk(group, [
    { x: -s * 0.6, y: -s * 0.9 },
    { x: -s * 0.1, y: -s * 0.8 },
    { x: -s * 0.2, y: -s * 0.4 },
    { x: -s * 0.7, y: -s * 0.5 }
  ], zRock, m)

  drawRockChunk(group, [
    { x: s * 0.4, y: -s * 0.8 },
    { x: s * 0.9, y: -s * 0.7 },
    { x: s * 0.8, y: -s * 0.1 },
    { x: s * 0.3, y: -s * 0.3 }
  ], zRock, m)

  drawRockChunk(group, [
    { x: -s * 0.8, y: s * 0.2 },
    { x: -s * 0.2, y: s * 0.4 },
    { x: -s * 0.1, y: s * 0.9 },
    { x: -s * 0.9, y: s * 0.8 }
  ], zRock, m)

  // --- 3. Floating Embers / Sparks ---
  const embers = [
    { x: -s * 0.4, y: -s * 0.6, size: boxSize * 0.012 },
    { x: s * 0.1, y: -s * 0.1, size: boxSize * 0.015 },
    { x: s * 0.5, y: -s * 0.5, size: boxSize * 0.008 },
    { x: s * 0.3, y: s * 0.4, size: boxSize * 0.01 },
    { x: -s * 0.6, y: -s * 0.1, size: boxSize * 0.009 },
  ]

  embers.forEach(e => {
    new Zdog.Shape({
      addTo: group,
      path: [{ x: 0, y: 0 }, { x: 0, y: -e.size * 0.5 }],
      translate: { x: e.x, y: e.y, z: zEmber },
      stroke: e.size,
      color: m.ember,
      closed: false
    })
  })
}

export const lavaTheme: ZdogDiceThemeModule = {
  id: 'lava',
  palette: lavaPalette,
  materialExtras: lavaMaterialExtras,
  applyFaceTexture: applyLavaFaceTexture,
}