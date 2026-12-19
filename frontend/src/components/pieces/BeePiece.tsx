import { useEffect, useRef } from 'react'
import Zdog from 'zdog'

interface BeeTokenProps {
  color?: string
  size?: number
}

export default function BeeToken({ color = '#F2EA00', size = 400 }: BeeTokenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const TAU = Zdog.TAU
    const BLACK = '#3D3D3D'
    const WHITE = '#FEFEFE'
    const PRIMARY = color

    // Slight turn on Y (not dead-on front) so it reads friendlier than full symmetry
    const illo: any = new Zdog.Illustration({
      element: canvasRef.current,
      dragRotate: true,
      zoom: size / 300,
      translate: { y: -20 },
      rotate: { x: -TAU / 16, y: -TAU / 14 },
    })

    const BEEIdle = new (Zdog as any).Anchor({ addTo: illo })

    const head = new Zdog.Shape({
      addTo: BEEIdle,
      stroke: 80,
      color: BLACK,
    })

    const eyeGroup: any = new Zdog.Group({
      addTo: head,
      translate: { x: -35, z: 20 },
      rotate: { y: TAU / 8 },
    })

    const pupil = new Zdog.Ellipse({
      addTo: eyeGroup,
      diameter: 35,
      fill: true,
      color: WHITE,
    })

    new Zdog.Ellipse({
      addTo: pupil,
      diameter: 20,
      fill: true,
      color: BLACK,
    })

    eyeGroup.copyGraph({
      translate: { x: 35, z: 20 },
      rotate: { y: -TAU / 8 },
    })

    const antlerAnchor: any = new (Zdog as any).Anchor({
      addTo: head,
      translate: { y: -40 },
    })

    new Zdog.Shape({
      addTo: antlerAnchor,
      path: [
        { y: 0, x: -10, z: 0 },
        { y: -30, x: -18, z: -12 },
      ],
      stroke: 10,
      color: BLACK,
    })

    new Zdog.Shape({
      addTo: antlerAnchor,
      path: [
        { y: 0, x: 10, z: 0 },
        { y: -30, x: 18, z: -12 },
      ],
      stroke: 10,
      color: BLACK,
    })

    const bodyAnchor = new (Zdog as any).Anchor({
      addTo: BEEIdle,
      translate: { z: -30 },
    })

    const partOne: any = new Zdog.Shape({
      addTo: bodyAnchor,
      stroke: 90,
      color: PRIMARY,
    })

    const partTwo = partOne.copy({
      stroke: 100,
      color: BLACK,
      translate: { z: -20 },
    })

    partTwo.copy({ stroke: 110, color: PRIMARY, translate: { z: -40 } })
    partTwo.copy({ stroke: 100, color: BLACK, translate: { z: -50 } })
    partOne.copy({ stroke: 80, color: PRIMARY, translate: { z: -65 } })

    new Zdog.Cone({
      addTo: bodyAnchor,
      diameter: 50,
      length: 30,
      color: BLACK,
      translate: { z: -70 },
      rotate: { x: TAU / 2 },
    })

    const rightWingAnchor: any = new (Zdog as any).Anchor({
      addTo: bodyAnchor,
      translate: { z: -40, y: -30 },
    })

    const leftWingAnchor = rightWingAnchor.copy()

    const rightWing: any = new Zdog.Ellipse({
      addTo: rightWingAnchor,
      width: 50,
      height: 100,
      color: WHITE,
      fill: true,
      rotate: { x: TAU / 6, z: -TAU / 4 },
      translate: { x: 70 },
    })

    rightWing.copy({
      addTo: leftWingAnchor,
      rotate: { x: TAU / 6, z: TAU / 4 },
      translate: { x: -70 },
    })

    let n = 0
    let frameId: number

    const renderLoop = () => {
      rightWingAnchor.rotate.z = (TAU / 8) * Math.sin(n / 2)
      leftWingAnchor.rotate.z = -(TAU / 8) * Math.sin(n / 2)
      antlerAnchor.rotate.x = (TAU / 32) * Math.sin(n / 12)
      BEEIdle.translate.y = 4 * Math.sin(n / 16)

      illo.updateRenderGraph()
      n++
      frameId = requestAnimationFrame(renderLoop)
    }

    renderLoop()

    return () => {
      cancelAnimationFrame(frameId)
    }
  }, [color, size])

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size * 0.75}
      style={{ cursor: 'grab', touchAction: 'none', display: 'block', maxWidth: '100%' }}
    />
  )
}
