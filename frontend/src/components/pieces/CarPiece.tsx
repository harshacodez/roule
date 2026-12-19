import { useEffect, useRef } from 'react'
import Zdog from 'zdog'

interface CarPieceProps {
  color?: string
  size?: number
}

type ZdogIllu = {
  updateRenderGraph: () => void
}

type Rotatable = { rotate: { x?: number; y?: number; z?: number } }
type Translatable = { translate: { x?: number; y?: number; z?: number } }

export default function CarPiece({ color = 'hsl(348 100% 84%)', size = 200 }: CarPieceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const colors = {
      car: color,
      window: 'hsl(177 100% 96%)',
      wheel: ['hsl(213 16% 89%)', 'hsl(356 20% 58%)'],
      crank: 'hsl(356 20% 58%)',
    }

    const strokes = [2, 4, 6]
    const offsets = [6, 12]
    const depth = 50
    const z = depth * -1
    const TAU = Zdog.TAU

    const illo = new Zdog.Illustration({
      element: canvasRef.current,
      dragRotate: true,
      zoom: size / 160,
      onPrerender: (context: CanvasRenderingContext2D) => {
        context.lineCap = 'round'
        context.lineJoin = 'round'
      },
    }) as ZdogIllu

    const root = new Zdog.Group({
      addTo: illo,
      translate: { y: 8 },
      rotate: { y: -0.2 },
    }) as Rotatable & Translatable

    const car = new Zdog.Shape({
      addTo: root,
      color: colors.car,
      stroke: strokes[0],
      fill: true,
      path: [
        { x: 0, y: 0 },
        { bezier: [{ x: 30, y: 0 }, { x: 35, y: 30 }, { x: 35, y: 40 }] },
        { bezier: [{ x: 45, y: 45 }, { x: 45, y: 55 }, { x: 45, y: 60 }] },
        { x: -45, y: 60 },
        { bezier: [{ x: -45, y: 40 }, { x: -45, y: 0 }, { x: 0, y: 0 }] },
      ],
    }) as {
      path: Array<Record<string, unknown>>
      color: string
      stroke: number
    }

    new Zdog.Shape({
      addTo: car,
      color: colors.window,
      stroke: strokes[0],
      fill: true,
      path: [
        { x: 0, y: 0 },
        { bezier: [{ x: 20, y: 0 }, { x: 25, y: 20 }, { x: 25, y: 30 }] },
        { x: 0, y: 30 },
      ],
      translate: { x: 2.5, y: 5, z: offsets[0] },
    })

    new Zdog.Shape({
      addTo: car,
      color: colors.window,
      stroke: strokes[0],
      fill: true,
      path: [
        { x: 0, y: 0 },
        { bezier: [{ x: -25, y: 0 }, { x: -35, y: 20 }, { x: -35, y: 30 }] },
        { x: 0, y: 30 },
      ],
      translate: { x: -2.5, y: 5, z: offsets[0] },
    })

    const wheel = new Zdog.Ellipse({
      color: colors.wheel[0],
      stroke: strokes[2],
      fill: true,
      diameter: 18,
    }) as { copyGraph: (opts: Record<string, unknown>) => void }

    new Zdog.Ellipse({
      addTo: wheel as any,
      color: colors.wheel[1],
      stroke: strokes[1],
      fill: true,
      diameter: 8,
      translate: { z: strokes[2] },
    })

    ;[
      [22.5, 59, offsets[1]],
      [-27.5, 59, offsets[1]],
    ].forEach(([wx, wy, wz]) => {
      wheel.copyGraph({
        addTo: car,
        translate: { x: wx, y: wy, z: wz },
      })

      wheel.copyGraph({
        addTo: car,
        translate: { x: wx, y: wy, z: (depth + wz) * -1 },
        rotate: { y: TAU / 2 },
      })
    })

    const crank = new Zdog.Shape({
      addTo: car,
      color: colors.crank,
      stroke: strokes[1],
      path: [{ y: 0 }, { y: -17 }],
      translate: { z: z / 2, x: -3, y: -2 },
    }) as Rotatable

    new Zdog.Box({
      addTo: crank as any,
      color: colors.crank,
      stroke: strokes[1],
      width: 6,
      height: 6,
      depth: 6,
      translate: { y: -20 },
    })

    ;[-12.5, 12.5].forEach((cx) => {
      new Zdog.Ellipse({
        addTo: crank as any,
        color: colors.crank,
        stroke: strokes[1],
        diameter: 20,
        translate: { x: cx, y: -20 },
        scale: { y: 0.6 },
      })
    })

    const path = car.path
    for (let i = 0; i < path.length; i++) {
      let pathThickness: Array<Record<string, unknown>> = []
      const p1 = path[i] as {
        bezier?: [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }]
        x?: number
        y?: number
      }
      const p2 = path[(i + 1) % path.length] as typeof p1

      const p1Bezier = !!p1.bezier
      const p2Bezier = !!p2.bezier

      const { x: x1, y: y1 } = p1Bezier ? p1.bezier![2] : p1

      if (p2Bezier && p2.bezier) {
        const { x: xc1, y: yc1 } = p2.bezier[0]
        const { x: xc2, y: yc2 } = p2.bezier[1]
        const { x: x2, y: y2 } = p2.bezier[2]

        pathThickness = [
          { x: x1, y: y1, z: 0 },
          { x: x1, y: y1, z },
          { bezier: [{ x: xc1, y: yc1, z }, { x: xc2, y: yc2, z }, { x: x2, y: y2, z }] },
          { x: x2, y: y2, z: 0 },
          { bezier: [{ x: xc2, y: yc2, z: 0 }, { x: xc1, y: yc1, z: 0 }, { x: x1, y: y1, z: 0 }] },
        ]
      } else if (!p2Bezier && p2.x !== undefined && p2.y !== undefined) {
        const { x: x2, y: y2 } = p2
        pathThickness = [
          { x: x1, y: y1, z: 0 },
          { x: x1, y: y1, z },
          { x: x2, y: y2, z },
          { x: x2, y: y2, z: 0 },
        ]
      }

      new Zdog.Shape({
        addTo: car,
        color: car.color,
        stroke: car.stroke,
        fill: true,
        path: pathThickness,
      })
    }

    illo.updateRenderGraph()

    let frameId = 0
    const idle = () => {
      crank.rotate.y = (crank.rotate.y ?? 0) + 0.04
      illo.updateRenderGraph()
      frameId = requestAnimationFrame(idle)
    }
    frameId = requestAnimationFrame(idle)

    return () => {
      cancelAnimationFrame(frameId)
    }
  }, [color, size])

  return (
    <div className="relative inline-flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          maxWidth: size,
          cursor: 'grab',
          touchAction: 'none',
        }}
      />
    </div>
  )
}
