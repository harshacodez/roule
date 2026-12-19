import Zdog from 'zdog'
import type { ZdogDiceMaterial, ZdogDicePalette } from '../../zdogMaterials'
import { zdogTextureZ } from './zdogFacePlane'
import { standardFaceMaterialExtras } from './sharedMaterialParts'
import type { ZdogDiceThemeModule } from './types'

export const defaultDicePalette = {
  cube: 'hsl(0 0% 99%)',
  dot: 'hsl(206 6% 24%)',
  accent: 'hsl(4 77% 55%)',
} satisfies ZdogDicePalette

export function applyDefaultFaceTexture(group: unknown, boxSize: number, _m: ZdogDiceMaterial): void {
  const z = zdogTextureZ()
  const g = boxSize * 0.35
  new Zdog.Shape({
    addTo: group,
    path: [
      { x: -g, y: g * 0.2, z },
      { x: g * 0.3, y: -g * 0.15, z },
    ],
    stroke: 0.35,
    color: 'rgba(0,0,0,0.06)',
    closed: false,
  })
}

export const defaultTheme: ZdogDiceThemeModule = {
  id: 'default',
  palette: defaultDicePalette,
  materialExtras: standardFaceMaterialExtras,
  applyFaceTexture: applyDefaultFaceTexture,
}
