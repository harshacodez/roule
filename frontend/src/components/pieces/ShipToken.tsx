import { useEffect, useRef } from 'react'
import Zdog from 'zdog'

interface CruiserTokenProps {
  /** HSL works well with hull shadow extrusion math, e.g. "hsl(180 6% 94%)" */
  color?: string
  size?: number
}

type ZdogIllu = {
  updateRenderGraph: () => void
}

type StreamInstance = {
  translate: { x: number }
  scale: { z: number }
}

type PuffInstance = {
  translate: { x: number; y: number }
  stroke: number
}

type ShipRoot = {
  translate: { x: number; y: number; z?: number }
  rotate: { x: number; y: number; z?: number }
}

export default function CruiserToken({ color = 'hsl(180 6% 94%)', size = 200 }: CruiserTokenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const strokeWidth = 0.2
    const offsets = [1, 2, 3]
    const depth = 10
    const z = depth * -1
    const TAU = Zdog.TAU

    const cruiserOffset = -5
    const cruiserAngle = TAU / 30

    const streamsOffset = 16
    const streamsSpeed = 0.05
    const streamsOffsets = Array(4)
      .fill(0)
      .map((_, i, arr) => (streamsOffset / arr.length) * i)
    const streamsScale = (offset: number) => (streamsOffset - offset) / streamsOffset

    const puffsOffset = -12
    const puffsSpeed = 0.05
    const puffsOffsets = Array(3)
      .fill(0)
      .map((_, i, arr) => (puffsOffset / arr.length) * i)
    const puffsOffsetX = (offset: number) =>
      Zdog.easeInOut(1 - (puffsOffset - offset) / puffsOffset) * 8
    const puffsStroke = (offset: number) => ((puffsOffset - offset) / puffsOffset) * 4

    const colors = {
      stream: 'hsl(214 50% 51%)',
      hull: color,
      deck: 'hsl(48 85% 61%)',
      cabin: 'hsl(180 6% 94%)',
      chinmey: 'hsl(180 6% 94%)',
      exhaust: 'hsl(48 85% 61%)',
      windows: 'hsl(245 12% 37%)',
      puffs: 'hsl(225 100% 99%)',
    }

    const illo = new Zdog.Illustration({
      element: canvasRef.current,
      dragRotate: true,
      zoom: 6 * (size / 400),
      onPrerender: (context: CanvasRenderingContext2D) => {
        context.lineCap = 'round'
        context.lineJoin = 'round'
      },
    }) as ZdogIllu

    const root = new Zdog.Group({
      addTo: illo,
      translate: { y: 4 },
      rotate: { x: (TAU / 8) * -1 },
    }) as ShipRoot

    const streams = new Zdog.Group({
      addTo: root,
      translate: { x: 7, y: 9, z: z / 2 - 0.5 },
    })

    const streamShape = new Zdog.Shape({
      color: colors.stream,
      stroke: 2,
      path: [{ z: depth / 2 }, { z: (depth / 2) * -1 }],
    }) as { copy: (opts: Record<string, unknown>) => StreamInstance }

    const streamObjects = streamsOffsets.map((offset) =>
      streamShape.copy({
        addTo: streams,
        translate: { x: offset },
        scale: { z: streamsScale(offset) },
      }),
    )

    const hull: any = new Zdog.Shape({
      addTo: root,
      color: colors.hull,
      stroke: strokeWidth,
      fill: true,
      path: [
        { x: 13.5, y: 2.5 },
        { arc: [{ x: 13.5, y: 10 }, { x: 6, y: 10 }] },
        { x: -6, y: 10 },
        { arc: [{ x: -13.5, y: 10 }, { x: -13.5, y: 2.5 }] },
      ],
    })

    const deck: any = new Zdog.Shape({
      addTo: root,
      color: colors.deck,
      stroke: strokeWidth,
      fill: true,
      path: [
        { x: 3, y: 0 },
        { x: 11, y: 0 },
        { arc: [{ x: 13.5, y: 0 }, { x: 13.5, y: 2.5 }] },
        { x: -13.5, y: 2.5 },
        { x: -13.5, y: -2.5 },
        { arc: [{ x: -13.5, y: -5 }, { x: -11, y: -5 }] },
        { x: -8, y: -5 },
        { bezier: [{ x: -2, y: -5 }, { x: -2, y: 0 }, { x: 3, y: 0 }] },
      ],
    })

    const obloo: any = new Zdog.Ellipse({
      diameter: 2,
      color: colors.windows,
      stroke: 1,
      fill: true,
    })

    ;[-10, -5].forEach((x) => {
      obloo.copy({
        addTo: root,
        translate: { x, y: -1, z: offsets[2] },
      })
    })

    const cabin: any = new Zdog.Shape({
      addTo: root,
      color: colors.cabin,
      stroke: strokeWidth,
      fill: true,
      path: [
        { x: -8, y: -5 },
        { x: -8, y: -9 },
        { arc: [{ x: -8, y: -11.5 }, { x: -5.5, y: -11.5 }] },
        { x: 1.5, y: -11.5 },
        { arc: [{ x: 3, y: -11.5 }, { x: 3, y: -9 }] },
        { x: 3, y: 0 },
        { bezier: [{ x: -2, y: 0 }, { x: -2, y: -5 }, { x: -8, y: -5 }] },
      ],
    })

    const cabinWindow = new Zdog.RoundedRect({
      color: colors.windows,
      stroke: 1,
      fill: true,
      width: 2.5,
      height: 2.5,
      cornerRadius: 0.5,
    }) as { copy: (opts: Record<string, unknown>) => void }

    ;[
      [-4.5, -8],
      [-0.5, -8],
    ].forEach(([x, y]) => {
      cabinWindow.copy({
        addTo: root,
        translate: { x, y, z: offsets[0] },
      })
    })

    const chimney: any = new Zdog.Shape({
      addTo: root,
      color: colors.chinmey,
      stroke: strokeWidth,
      fill: true,
      path: [
        { x: 4.5, y: 0 },
        { x: 4.5, y: -8 },
        { x: 9.5, y: -8 },
        { x: 11, y: 0 },
      ],
    })

    const exhaust: any = new Zdog.Shape({
      addTo: root,
      color: colors.exhaust,
      stroke: strokeWidth,
      fill: true,
      path: [
        { x: 4.5, y: -8 },
        { x: 4.5, y: -9.5 },
        { x: 9.5, y: -9.5 },
        { x: 9.5, y: -8 },
      ],
    })

    const puffs = new Zdog.Group({
      addTo: root,
      translate: { x: 7, y: -12, z: z / 2 },
    })

    const puffObjects: PuffInstance[] = puffsOffsets.map((offset) => {
      return new Zdog.Shape({
        addTo: puffs,
        stroke: puffsStroke(offset),
        color: colors.puffs,
        translate: { x: puffsOffsetX(offset), y: offset },
      }) as PuffInstance
    })

    ;[hull, deck, cabin, chimney, exhaust].forEach((shape) => {
      const { color: shapeColor, stroke: shapeStroke, fill, path } = shape

      let colorShadow = shapeColor
      const hslMatch = shapeColor.match(/\d+(\.\d+)?/g)
      if (shapeColor.startsWith('hsl') && hslMatch && hslMatch.length >= 3) {
        colorShadow = `hsl(${hslMatch[0]} ${hslMatch[1]}% ${parseFloat(hslMatch[2]) * 0.8}%)`
      }

      for (let i = 0; i < path.length; i++) {
        let pathShadow: any[] = []
        const p1 = path[i]
        const p2 = path[(i + 1) % path.length]

        const p1Bezier = !!p1.bezier
        const p2Bezier = !!p2.bezier
        const p1Arc = !!p1.arc
        const p2Arc = !!p2.arc

        const { x: x1, y: y1 } = p1Bezier ? p1.bezier[2] : p1Arc ? p1.arc[1] : p1

        if (p2Bezier) {
          const { x: xc1, y: yc1 } = p2.bezier[0]
          const { x: xc2, y: yc2 } = p2.bezier[1]
          const { x: x2, y: y2 } = p2.bezier[2]

          pathShadow = [
            { x: x1, y: y1, z: 0 },
            { x: x1, y: y1, z },
            { bezier: [{ x: xc1, y: yc1, z }, { x: xc2, y: yc2, z }, { x: x2, y: y2, z }] },
            { x: x2, y: y2, z: 0 },
            { bezier: [{ x: xc2, y: yc2, z: 0 }, { x: xc1, y: yc1, z: 0 }, { x: x1, y: y1, z: 0 }] },
          ]
        } else if (p2Arc) {
          const { x: xc, y: yc } = p2.arc[0]
          const { x: x2, y: y2 } = p2.arc[1]

          pathShadow = [
            { x: x1, y: y1, z: 0 },
            { x: x1, y: y1, z },
            { arc: [{ x: xc, y: yc, z }, { x: x2, y: y2, z }] },
            { x: x2, y: y2, z: 0 },
            { arc: [{ x: xc, y: yc, z: 0 }, { x: x1, y: y1, z: 0 }] },
          ]
        } else {
          const { x: x2, y: y2 } = p2
          pathShadow = [
            { x: x1, y: y1, z: 0 },
            { x: x1, y: y1, z },
            { x: x2, y: y2, z },
            { x: x2, y: y2, z: 0 },
          ]
        }

        new Zdog.Shape({
          addTo: shape,
          color: colorShadow,
          stroke: shapeStroke,
          fill,
          path: pathShadow,
        })
      }
    })

    illo.updateRenderGraph()

    let frameId = 0
    let ticker = 0
    let direction = 1
    const cycle = 1000

    const animate = () => {
      streamObjects.forEach((stream) => {
        stream.translate.x += streamsSpeed
        if (stream.translate.x >= streamsOffset) {
          stream.translate.x = 0
        }
        stream.scale.z = streamsScale(stream.translate.x)
      })

      puffObjects.forEach((puff) => {
        puff.translate.y -= puffsSpeed
        if (puff.translate.y <= puffsOffset) {
          puff.translate.y = 0
        }
        puff.stroke = puffsStroke(puff.translate.y)
        puff.translate.x = puffsOffsetX(puff.translate.y)
      })

      ticker += direction
      if (ticker >= cycle) {
        ticker = cycle
        direction = -1
      } else if (ticker <= 0) {
        ticker = 0
        direction = 1
      }

      const ease = Zdog.easeInOut(ticker / cycle, 3)
      root.translate.x = cruiserOffset * ease
      root.rotate.y = cruiserAngle * ease

      illo.updateRenderGraph()
      frameId = requestAnimationFrame(animate)
    }

    const reducedMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)')
    if (!reducedMotion.matches) {
      frameId = requestAnimationFrame(animate)
    }

    const listener = (e: MediaQueryListEvent) => {
      if (e.matches && frameId) {
        cancelAnimationFrame(frameId)
      } else if (!e.matches) {
        frameId = requestAnimationFrame(animate)
      }
    }

    reducedMotion.addEventListener('change', listener)

    return () => {
      if (frameId) cancelAnimationFrame(frameId)
      reducedMotion.removeEventListener('change', listener)
    }
  }, [color, size])

  return (
    <div className="relative inline-flex items-center justify-center overflow-hidden">
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        style={{
          display: 'block',
          maxWidth: '100%',
          cursor: 'grab',
          touchAction: 'none',
        }}
      />
    </div>
  )
}
