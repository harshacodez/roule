import Zdog from 'zdog'
import type { ZdogDiceMaterial, ZdogDicePalette } from '../../zdogMaterials'
import { zdogTextureZ } from './zdogFacePlane'
import { standardFaceMaterialExtras } from './sharedMaterialParts'
import type { ZdogDiceThemeModule } from './types'

// ---------------------------------------------------------------------------
// Valentine's Hearts: Soft pink base, scattered red/pink hearts, and sparkles
// ---------------------------------------------------------------------------
export const heartsPalette = {
  cube: '#ffb3c6',    // Base cube color: Soft baby pink
  dot: '#ffffff',     // Pure white pips for clean contrast
  accent: '#ff0a54',  // Deep passion red for the glowing accent pip
} satisfies ZdogDicePalette

/** Helper to draw a perfect bezier heart in Zdog */
function drawHeart(
  group: unknown,
  x: number,
  y: number,
  size: number,
  z: number,
  color: string,
  fill: boolean,
  rotate: number,
  strokeWidth: number = 0
) {
  new Zdog.Shape({
    addTo: group,
    path: [
      { x: 0, y: size * 0.3 }, // Bottom tip
      {
        bezier: [
          { x: -size * 0.6, y: size * 0.1 },
          { x: -size * 0.6, y: -size * 0.4 },
          { x: 0, y: -size * 0.2 } // Top middle dip
        ]
      },
      {
        bezier: [
          { x: size * 0.6, y: -size * 0.4 },
          { x: size * 0.6, y: size * 0.1 },
          { x: 0, y: size * 0.3 } // Back to bottom tip
        ]
      }
    ],
    closed: true,
    fill: fill,
    stroke: fill ? 0 : strokeWidth,
    color: color,
    translate: { x, y, z },
    rotate: { z: rotate }
  })
}

/** Helper to draw a 4-pointed magical sparkle */
function drawSparkle(
  group: unknown,
  x: number,
  y: number,
  size: number,
  z: number,
  color: string
) {
  new Zdog.Shape({
    addTo: group,
    path: [
      { x: 0, y: -size },
      { bezier: [{ x: 0, y: -size * 0.2 }, { x: size * 0.2, y: 0 }, { x: size, y: 0 }] },
      { bezier: [{ x: size * 0.2, y: 0 }, { x: 0, y: size * 0.2 }, { x: 0, y: size }] },
      { bezier: [{ x: 0, y: size * 0.2 }, { x: -size * 0.2, y: 0 }, { x: -size, y: 0 }] },
      { bezier: [{ x: -size * 0.2, y: 0 }, { x: 0, y: -size * 0.2 }, { x: 0, y: -size }] },
    ],
    closed: true,
    fill: true,
    stroke: 0,
    color: color,
    translate: { x, y, z }
  })
}

export function applyHeartsFaceTexture(group: unknown, boxSize: number, _m: ZdogDiceMaterial): void {
  const z = zdogTextureZ()
  // A gradient of romantic Valentine's colors for the wallpaper
  const bgColors = ['#ff477e', '#ff7096', '#ff85a1', '#ff99b0']
  const s = boxSize * 0.1

  // Background Hearts - Positioned to peek around standard 1-6 pip locations
  const hearts = [
    { x: -s * 2.8, y: -s * 2.5, size: s * 1.5, color: bgColors[0], fill: true, r: -0.2 },
    { x: s * 2.5, y: -s * 3.0, size: s * 1.2, color: bgColors[1], fill: false, r: 0.3, sw: s * 0.2 },
    { x: -s * 3.0, y: s * 1.8, size: s * 1.8, color: bgColors[2], fill: true, r: -0.4 },
    { x: s * 2.8, y: s * 2.5, size: s * 1.4, color: bgColors[0], fill: true, r: 0.2 },
    { x: 0, y: -s * 2.8, size: s * 0.8, color: bgColors[3], fill: true, r: 0.1 },
    { x: -s * 1.5, y: -s * 0.5, size: s * 1.0, color: bgColors[1], fill: false, r: -0.1, sw: s * 0.15 },
    { x: s * 1.5, y: s * 0.5, size: s * 1.1, color: bgColors[2], fill: true, r: 0.15 },
  ]

  hearts.forEach(h => {
    drawHeart(group, h.x, h.y, h.size, z, h.color, h.fill, h.r, h.sw)
  })

  // Twinkling white sparkles
  const sparkles = [
    { x: -s * 1.8, y: -s * 3.5, size: s * 0.5 },
    { x: s * 3.2, y: -s * 1.5, size: s * 0.4 },
    { x: s * 1.2, y: s * 3.5, size: s * 0.6 },
    { x: -s * 3.5, y: s * 0.5, size: s * 0.4 },
  ]

  sparkles.forEach(sp => {
    drawSparkle(group, sp.x, sp.y, sp.size, z + 0.005, '#ffffff')
  })
}

export const heartsTheme: ZdogDiceThemeModule = {
  id: 'hearts',
  palette: heartsPalette,
  materialExtras: standardFaceMaterialExtras,
  applyFaceTexture: applyHeartsFaceTexture,
}