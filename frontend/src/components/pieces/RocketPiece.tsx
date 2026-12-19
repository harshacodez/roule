import { useEffect, useRef } from 'react'
import Zdog from 'zdog'

interface RocketPieceProps {
  color?: string
  size?: number
}

type ZdogIllustration = {
  rotate: { x: number; y: number; z?: number }
  updateRenderGraph: () => void
}

export default function RocketPiece({ color = '#fafafa', size = 200 }: RocketPieceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const DIAMETER = 70
    const SHIP_COLOR = color
    const LENGTH = 150
    const RADIUS = 20
    const ROCKET_DIAMETER = DIAMETER * 0.75

    const Scene = new Zdog.Illustration({
      element: canvasRef.current,
      dragRotate: true,
      zoom: size / 200,
      rotate: {
        y: Zdog.TAU * 0.05,
        x: Zdog.TAU * 0.05,
      },
    }) as ZdogIllustration

    const main = new Zdog.Cylinder({
      addTo: Scene,
      length: LENGTH,
      diameter: DIAMETER,
      rotate: { x: Zdog.TAU / 4 },
      stroke: false,
      color: SHIP_COLOR,
    })

    new Zdog.Shape({
      addTo: main,
      color: 'silver',
      stroke: 5,
      fill: true,
      path: [
        { z: 20, y: 0 },
        { y: DIAMETER * 0.5, z: -30 },
        { y: 0, z: -30 },
      ],
      translate: {
        z: -40,
        y: DIAMETER / 2,
      },
    })

    new Zdog.Ellipse({
      addTo: main,
      width: DIAMETER,
      height: DIAMETER,
      color: 'dodgerblue',
      quarters: 1,
      stroke: 10,
      translate: { z: 60, y: 5 },
      rotate: { z: Zdog.TAU / 2.65 },
    })

    new Zdog.Hemisphere({
      addTo: main,
      diameter: DIAMETER,
      color: '#333',
      translate: { x: 0, y: 0, z: LENGTH / 2 },
    })

    const thrusterPositions = [
      { x: -RADIUS, z: RADIUS },
      { x: RADIUS, z: RADIUS },
      { x: -RADIUS, z: -RADIUS },
      { x: RADIUS, z: -RADIUS },
    ]

    thrusterPositions.forEach((pos) => {
      const bottomAnchor = new Zdog.Group({
        addTo: Scene,
        translate: { x: pos.x, y: 90, z: pos.z },
      })

      new Zdog.Cylinder({
        addTo: bottomAnchor,
        diameter: ROCKET_DIAMETER,
        length: LENGTH * 0.15,
        stroke: false,
        color: '#333',
        rotate: { x: Zdog.TAU / 4 },
      })

      new Zdog.Hemisphere({
        addTo: bottomAnchor,
        diameter: ROCKET_DIAMETER,
        color: SHIP_COLOR,
        rotate: { x: Zdog.TAU / 4 },
        translate: { y: -DIAMETER * 0.15 },
      })

      new Zdog.Ellipse({
        addTo: bottomAnchor,
        diameter: ROCKET_DIAMETER * 0.5,
        stroke: 5,
        fill: true,
        color: 'orange',
        rotate: { x: Zdog.TAU / 4 },
        translate: { y: 15 },
      })
    })

    const wings = new Zdog.Shape({
      addTo: Scene,
      stroke: 10,
      color: 'silver',
      fill: true,
      translate: {
        z: DIAMETER / -2 - 5,
      },
      path: [
        { x: DIAMETER * 0.25, y: -60 },
        { x: DIAMETER * -0.25, y: -60 },
        { x: DIAMETER * -0.75, y: 20 },
        { x: -100, y: LENGTH / 2 - 10 },
        { x: 100, y: LENGTH / 2 - 10 },
        { x: DIAMETER * 0.75, y: 20 },
      ],
    })

    new Zdog.Ellipse({
      addTo: wings,
      diameter: 15,
      fill: true,
      stroke: 2,
      color: '#e74c3c',
      backface: 'silver',
      translate: { x: 50, y: 50, z: 4 },
    })

    let frameId = 0
    const renderLoop = () => {
      Scene.rotate.y += 0.001
      Scene.updateRenderGraph()
      frameId = requestAnimationFrame(renderLoop)
    }
    renderLoop()

    return () => {
      cancelAnimationFrame(frameId)
    }
  }, [color, size])

  return (
    <div
      className="relative inline-flex flex-col items-center justify-center overflow-hidden"
      style={{
        width: size,
        height: size,
      }}
    >
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        style={{
          width: '100%',
          height: '100%',
          cursor: 'grab',
          touchAction: 'none',
        }}
      />
    </div>
  )
}
