# Authoring a Zdog dice theme (single file)

You can put **all theme-specific code in one file**: palette, derived colors, box tweaks, and every decal on each face. Wire it up by exporting a `ZdogDiceThemeModule` and registering it in `registry.ts` (and adding the id to `DiceProps['texture']` in `dice/types.ts` if it is new).

---

## 1. Minimal skeleton

```ts
// myTheme.ts
import Zdog from 'zdog'
import type { ZdogDiceMaterial, ZdogDicePalette } from '../../zdogMaterials'
import type { ZdogDiceThemeModule } from './types'
import { standardFaceMaterialExtras } from './sharedMaterialParts'

export const myPalette = {
  cube: '#334455',
  dot: '#111111',
  accent: '#ff4444',
} satisfies ZdogDicePalette

export const myTheme: ZdogDiceThemeModule = {
  id: 'wood', // must match DiceProps['texture'] for this slot, or use a new id + registry
  palette: myPalette,
  materialExtras: standardFaceMaterialExtras, // or a custom function (see §3)
  applyFaceTexture: (group, boxSize, material) => {
    // optional Zdog shapes on each face (legacy path: after chamfer, before pips)
  },
}
```

---

## 2. Two composition modes (pick one per theme)

| Mode | You implement | Engine does |
|------|----------------|------------|
| **Legacy** | `applyFaceTexture` only | Chamfered inset → your art → standard pips |
| **Full control** | `renderFace` | Nothing on that face except your code + whatever you call |

- If you set **`renderFace`**, it **replaces** the default chamfer and **`applyFaceTexture`** for that face. You decide order: background → `renderPips()` → foreground, or skip `renderPips()` and draw your own markers.
- **`renderPips()`** draws the correct standard pips for **that** face (count, positions, and accent on the 1-face are already baked in).

---

## 3. `materialExtras(cube, shiftLightness)`

Returns the extra fields merged into `ZdogDiceMaterial` (dot shadow, edge stroke color, inset colors, `grain`, `moss`, `gridLine`, etc.).

- **Reuse defaults:** `materialExtras: standardFaceMaterialExtras` (same as wood/hearts/forest/default).
- **Override:** copy `cyberpunkTheme.ts` or `lavaTheme.ts`: call `standardFaceMaterialExtras(cube, s)` and spread overrides (`dotShadow`, `edge`, `gridLine`, `insetFill`, …).

**Note:** The six **lit face colors** on the outer box (`faceFront`, …) are still computed in `zdogMaterials.ts` from `cube` + `shiftLightness`. For extreme relighting per theme, extend `resolveZdogDiceMaterial` or add theme hooks there later.

---

## 4. `modifyBox(box, material)`

Runs once on the root **`Zdog.Box`** after it is created. The `box` argument is the same instance the engine rotates when rolling.

Examples of what you can do (Zdog supports it on shapes/boxes):

- `;(box as { stroke?: number }).stroke = 4`
- Set `visible` on the box or on face properties if you access internal face rects (advanced)
- Swap `color` / per-face colors by mutating the box if you read Zdog’s Box API

Use this when the theme should change the **die body**, not only the face groups.

---

## 5. `renderFace(group, boxSize, stroke, material, renderPips)` — full face control

- **`group`:** `Zdog.Group` for one face (already positioned on the cube). Add all children with `addTo: group`.
- **`boxSize` / `stroke`:** same as the global die build (inset/chamfer math).
- **`material`:** full resolved material (pip colors, shadows, your `materialExtras` fields).
- **`renderPips`:** call when you want the default hemisphere pips (with correct layout for this face).

**Depth:** Pips sit near `ZDOG_DICE_FACE_Z + 0.08` (see `zdogDicePrimitives.ts`). Put “behind” decor at more negative `z` in the face’s local space; put “in front” at less negative or positive `z`.

**Imports helpers:**

```ts
import { addChamferedInset, ZDOG_DICE_FACE_Z, zdogTextureZ } from '../../zdogDicePrimitives'
```

- **`addChamferedInset(group, boxSize, stroke, fill, rim)`** — same inset as the default theme.
- **`zdogTextureZ(0.02)`** — small offset from the face plane for flat decals (grids, cracks).

**Raw Zdog:** `Zdog.Shape`, `Zdog.Ellipse`, `Zdog.RoundedRect`, `Zdog.Hemisphere`, `Zdog.Group`, etc. — all can use `addTo: group`.

---

## 6. What stays in the engine (not in the theme file)

`buildZdogDice` in `zdogDiceScene.ts` still:

- Creates the **`Illustration`**, **`Box`**, and **six face groups** (standard die topology).
- Chooses **which value** each face shows via rotation (game logic).

So you **cannot** change “there are six faces” or “face 5 is +Z” from the theme alone without editing `zdogDiceScene.ts`. You **can** change everything **drawn on** each face and **tweak** the box via `modifyBox`.

---

## 7. Registering your theme

1. Add **`src/.../dice/zdog/themes/myTheme.ts`** exporting `myTheme`.
2. In **`registry.ts`**, import it and add **`myTexture: myTheme`** to `byTexture`.
3. In **`dice/types.ts`**, extend **`texture?:`** with **`'myTexture'`** so props and stores type-check.

---

## 8. Checklist for a “single-file everything” theme

- [ ] `palette` — `cube` / `dot` / `accent`
- [ ] `materialExtras` — standard or custom
- [ ] **`renderFace`** for full stacking control **or** **`applyFaceTexture`** for light decals only
- [ ] Optional **`modifyBox`** for body changes
- [ ] Register in **`registry.ts`** + **`DiceProps`**
- [ ] Optional: omit **`applyFaceTexture`** when using **`renderFace`**

---

## 9. Reference files in this folder

| File | Purpose |
|------|--------|
| `types.ts` | `ZdogDiceThemeModule`, `ZdogDiceRenderFace`, … |
| `sharedMaterialParts.ts` | `standardFaceMaterialExtras` |
| `zdogFacePlane.ts` | `ZDOG_DICE_FACE_Z`, `zdogTextureZ` |
| `../zdogDicePrimitives.ts` | `addChamferedInset`, `placePip` |
| `../zdogMaterials.ts` | `ZdogDiceMaterial`, `shiftLightness`, face lighting |
| `../zdogDiceScene.ts` | `buildZdogDice`, face list |
