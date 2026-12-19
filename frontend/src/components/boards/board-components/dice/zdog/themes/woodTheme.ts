import Zdog from 'zdog'
import type { ZdogDiceMaterial, ZdogDicePalette } from '../../zdogMaterials'
import { zdogTextureZ } from './zdogFacePlane'
import { standardFaceMaterialExtras } from './sharedMaterialParts'
import type { ZdogDiceThemeModule } from './types'

export const woodPalette = {
  cube: '#8B5A2B',
  dot: '#2d1a0c',
  accent: '#5c3d1f',
} satisfies ZdogDicePalette

export function applyWoodFaceTexture(group: unknown, boxSize: number, m: ZdogDiceMaterial): void {
  const z = zdogTextureZ()
  const w = boxSize * 0.38
  for (let i = 0; i < 6; i++) {
    const ox = (i - 2.5) * w * 0.22
    new Zdog.Shape({
      addTo: group,
      path: [
        { x: ox - w * 0.5, y: -w * 0.75, z },
        {
          bezier: [
            { x: ox - w * 0.1, y: -w * 0.2, z },
            { x: ox + w * 0.15, y: w * 0.35, z },
            { x: ox + w * 0.55, y: w * 0.8, z },
          ],
        },
      ],
      stroke: 0.5,
      color: i % 2 ? m.grain2 : m.grain,
      closed: false,
    })
  }
}

export const woodTheme: ZdogDiceThemeModule = {
  id: 'wood',
  palette: woodPalette,
  materialExtras: standardFaceMaterialExtras,
  applyFaceTexture: applyWoodFaceTexture,
}
