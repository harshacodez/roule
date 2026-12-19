import type { CSSProperties } from 'react'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import Zdog from 'zdog'
import { valueToClass } from './dice/constants'
import './dice/ZdogDice.css'
import { useKeyboardTrigger } from './dice/hooks'
import type { DiceProps, DiceRef } from './dice/types'
import { buildZdogDice } from './dice/zdogDiceScene'
import { materialCacheKey, resolveZdogDiceMaterial } from './dice/zdogMaterials'
import { getPlacementStyles } from './dice/utils'

type ZdogDice = {
  rotate: { x: number; y: number; z: number }
}

type ZdogIllu = {
  rotate: { x: number; y: number; z: number }
  updateRenderGraph: () => void
  zoom: number
}

/**
 * Dice root rotation so the rolled face sits on +Z (toward the camera) in local space.
 * Matches `zdogDiceScene` face layout: 5 → +Z, 2 → −Z, 1 → −Y, 6 → +Y, 3 → −X, 4 → +X.
 */
function faceRotationsForValue(TAU: number): Record<number, { x: number; y: number; z: number }> {
  return {
    5: { x: 0, y: 0, z: 0 },
    2: { x: 0, y: TAU / 2, z: 0 },
    4: { x: 0, y: -TAU / 4, z: 0 },
    3: { x: 0, y: TAU / 4, z: 0 },
    1: { x: -TAU / 4, y: 0, z: 0 },
    6: { x: TAU / 4, y: 0, z: 0 },
  }
}

function spinAxis(current: number, targetMod: number, spins: number, TAU: number): number {
  const tm = ((targetMod % TAU) + TAU) % TAU
  const base = current + spins * TAU
  const modBase = ((base % TAU) + TAU) % TAU
  let adjust = tm - modBase
  if (adjust < 0) adjust += TAU
  return base + adjust
}

const Dice = forwardRef<DiceRef, DiceProps>(
  (
    {
      rollingTime = 1000,
      onRoll,
      defaultValue = 6,
      size = 250,
      faceBg,
      faceColor,
      dotColor,
      faces: _faces,
      disabled = false,
      disabledDisplay = false,
      cheatValue,
      placement,
      sound,
      triggers = ['click'],
      style = {},
      className = '',
      texture,
      viewRotateX = 0,
      viewRotateY = 0,
      chromeless = false,
      frontEmphasisLighting = false,
      autoRotate = false,
      autoRotateSpeed = 0.012,
      zoomMultiplier = 1,
    },
    ref
  ) => {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const illustrationRef = useRef<ZdogIllu | null>(null)
    const diceRef = useRef<ZdogDice | null>(null)
    const frameRef = useRef<number | null>(null)
    const stateRef = useRef<'wait' | 'roll'>('wait')
    const isRollingRef = useRef(false)

    const cheatValueRef = useRef(cheatValue)
    const disabledRef = useRef(disabled)
    const disabledDisplayRef = useRef(disabledDisplay)

    useEffect(() => {
      cheatValueRef.current = cheatValue
    }, [cheatValue])
    useEffect(() => {
      disabledRef.current = disabled
    }, [disabled])
    useEffect(() => {
      disabledDisplayRef.current = disabledDisplay
    }, [disabledDisplay])

    const [currentValue, setCurrentValue] = useState(defaultValue)
    const [isRolling, setIsRolling] = useState(false)
    const valueForSceneRef = useRef(currentValue)

    useEffect(() => {
      valueForSceneRef.current = currentValue
    }, [currentValue])

    const material = useMemo(
      () =>
        resolveZdogDiceMaterial({
          texture,
          faceBg,
          faceColor,
          dotColor,
          frontEmphasisLighting,
        }),
      [texture, faceBg, faceColor, dotColor, frontEmphasisLighting]
    )

    const placementStyles = useMemo(() => getPlacementStyles(placement, size), [placement, size])

    const materialKey = useMemo(
      () => materialCacheKey(material, texture, frontEmphasisLighting),
      [material, texture, frontEmphasisLighting]
    )

    useEffect(() => {
      isRollingRef.current = isRolling
    }, [isRolling])

    useEffect(() => {
      const canvas = canvasRef.current
      if (!canvas) return

      const TAU = Zdog.TAU as number
      const faceRot = faceRotationsForValue(TAU)

      // Zdog Illustration#setSizeCanvas(width) treats `width` as logical size, then sets
      // buffer = width * devicePixelRatio and (when dpr>1) style.width = width + 'px'.
      // We must use logicalPx ≈ display size so the canvas never spills wider than `size`px
      // (previously we pre-multiplied by dpr, so Zdog doubled DPR and used width≈size*1.22 for CSS — die sat on the right).
      const canvasPad = 1.22
      const logicalPx = Math.max(1, Math.round(size * canvasPad))
      canvas.width = logicalPx
      canvas.height = logicalPx

      const boxSize = Math.max(12, size * 0.2)
      const stroke = Math.max(2, size * 0.08)
      const diameter = Math.max(2.5, size * 0.028)
      const offset = boxSize * 0.32

      const baseZoom = (size * 0.29) / (boxSize + stroke)
      // Tilted view projects a smaller silhouette — bump zoom so the die fills the square.
      const tiltMag = Math.hypot(viewRotateX, viewRotateY)
      const tiltZoomBoost = tiltMag > 0.001 ? 1.48 : 1

      const illustration = new Zdog.Illustration({
        element: canvas,
        // Zoom from display `size`; Zdog applies scale = devicePixelRatio * zoom in prerender.
        zoom: baseZoom * tiltZoomBoost * zoomMultiplier,
        // Optional view tilt (Monopoly, etc.): small angles read as 3D; keep modest so pips stay clear.
        rotate: {
          x: viewRotateX,
          y: viewRotateY,
          z: 0,
        },
      }) as ZdogIllu

      // Restore layout size; Zdog may set style to logicalPx when dpr > 1.
      canvas.style.width = `${size}px`
      canvas.style.height = `${size}px`

      const dice = buildZdogDice(illustration, material, texture, boxSize, stroke, diameter, offset, {
        frontEmphasisLighting: !!frontEmphasisLighting,
      })

      const v = valueForSceneRef.current
      const show = faceRot[v] ?? faceRot[6]
      dice.rotate.x = show.x
      dice.rotate.y = show.y
      dice.rotate.z = show.z

      illustration.updateRenderGraph()

      illustrationRef.current = illustration
      diceRef.current = dice

      return () => {
        if (frameRef.current != null) {
          cancelAnimationFrame(frameRef.current)
          frameRef.current = null
        }
        illustrationRef.current = null
        diceRef.current = null
      }
    }, [size, materialKey, viewRotateX, viewRotateY, frontEmphasisLighting, zoomMultiplier])

    useEffect(() => {
      if (!autoRotate) return
      let raf = 0
      let alive = true
      const tick = () => {
        if (!alive) return
        const illu = illustrationRef.current
        if (illu) {
          illu.rotate.y += autoRotateSpeed
          illu.updateRenderGraph()
        }
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
      return () => {
        alive = false
        cancelAnimationFrame(raf)
      }
    }, [autoRotate, autoRotateSpeed, size, materialKey, viewRotateX, viewRotateY, frontEmphasisLighting, zoomMultiplier])

    const rollDice = useCallback(
      (forcedValue?: number) => {
        if (disabledRef.current || isRollingRef.current || disabledDisplayRef.current) return
        if (stateRef.current !== 'wait') return

        const illustration = illustrationRef.current
        const dice = diceRef.current
        if (!illustration || !dice) return

        let newValue = Math.floor(Math.random() * 6) + 1
        if (cheatValueRef.current != null && cheatValueRef.current >= 1 && cheatValueRef.current <= 6) {
          newValue = cheatValueRef.current
        }
        if (forcedValue != null && forcedValue >= 1 && forcedValue <= 6) {
          newValue = forcedValue
        }

        let audio: HTMLAudioElement | undefined
        if (sound) {
          audio = new Audio(sound)
          void audio.play().catch(console.warn)
        }

        setIsRolling(true)
        stateRef.current = 'roll'

        const TAU = Zdog.TAU as number
        const easeInOut = Zdog.easeInOut as (t: number, p?: number) => number
        const faceRot = faceRotationsForValue(TAU)

        const angles = {
          x: dice.rotate.x,
          y: dice.rotate.y,
          z: dice.rotate.z,
        }

        const target = faceRot[newValue] ?? faceRot[6]
        const spinCount = 2 + Math.floor(Math.random() * 3)

        const anglesNext = {
          x: spinAxis(angles.x, target.x, spinCount, TAU),
          y: spinAxis(angles.y, target.y, spinCount, TAU),
          z: spinAxis(angles.z, target.z, spinCount, TAU),
        }

        // Wall-clock duration so the spin reads ~`rollingTime` ms on any display refresh rate.
        const durationMs = Math.max(rollingTime, 1)
        const startedAt = performance.now()

        const animate = () => {
          const elapsed = performance.now() - startedAt
          if (elapsed >= durationMs) {
            const norm = (a: number) => ((a % TAU) + TAU) % TAU
            dice.rotate.x = norm(anglesNext.x)
            dice.rotate.y = norm(anglesNext.y)
            dice.rotate.z = norm(anglesNext.z)
            illustration.updateRenderGraph()

            setCurrentValue(newValue)
            setIsRolling(false)
            stateRef.current = 'wait'
            if (frameRef.current != null) {
              cancelAnimationFrame(frameRef.current)
              frameRef.current = null
            }
            if (audio) {
              audio.pause()
            }
            onRoll?.(newValue)
            return
          }

          const t = elapsed / durationMs
          const ease = easeInOut(t, 3)
          dice.rotate.x = angles.x + (anglesNext.x - angles.x) * ease
          dice.rotate.y = angles.y + (anglesNext.y - angles.y) * ease
          dice.rotate.z = angles.z + (anglesNext.z - angles.z) * ease
          illustration.updateRenderGraph()
          frameRef.current = requestAnimationFrame(animate)
        }

        frameRef.current = requestAnimationFrame(animate)
      },
      [rollingTime, onRoll, sound]
    )

    useImperativeHandle(ref, () => ({
      rollDice,
    }))

    useKeyboardTrigger(triggers, () => rollDice())

    const containerStyles = useMemo(
      (): CSSProperties => ({
        ...placementStyles,
        width: `${size}px`,
        height: `${size}px`,
        cursor: disabledDisplay ? 'pointer' : undefined,
        ...style,
      }),
      [placementStyles, size, disabledDisplay, style]
    )

    const handleClick = () => {
      if (triggers?.length && triggers.includes('click')) {
        rollDice()
      }
    }

    return (
      <button
        type="button"
        disabled={disabled || isRolling}
        onClick={handleClick}
        style={containerStyles}
        className={`zdog-dice-root ${chromeless ? 'zdog-dice-chromeless ' : ''}${valueToClass[currentValue]} ${isRolling ? 'rolling' : ''} ${className}`.trim()}
        aria-busy={isRolling}
        tabIndex={chromeless ? -1 : undefined}
      >
        <span className="zdog-dice-canvas-wrap">
          <canvas ref={canvasRef} />
        </span>
      </button>
    )
  }
)

Dice.displayName = 'Dice'

export default Dice
export type { DiceProps, DiceRef }
