import { useEffect, useRef } from 'react'
import Zdog from 'zdog'
import { Animation } from '@motionone/animation'

interface StarTokenProps {
  color?: string
  size?: number
}

export default function StarToken({ color = 'hsl(45, 100%, 58%)', size = 250 }: StarTokenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    // Cast Zdog instances so we can use runtime APIs (rotate, copyGraph, etc.) omitted from ambient types.
    const illo = new Zdog.Illustration({
      element: canvasRef.current,
      dragRotate: true,
      zoom: size / 500,
    }) as {
      updateRenderGraph: () => void
    }

    const shadow = new Zdog.Ellipse({
      addTo: illo,
      diameter: 100,
      stroke: false,
      fill: true,
      color: 'hsla(45, 100%, 58%, 0.4)',
      translate: { x: 50, y: 100 },
      rotate: { x: Math.PI / 1.7 },
    }) as { translate: { x: number; y: number; z: number } }

    const starPivot = new Zdog.Group({
      addTo: illo,
      translate: { y: 100 },
      rotate: { z: Math.PI / 10 },
    }) as { rotate: { z: number } }

    const starGroup = new Zdog.Group({
      addTo: starPivot,
      translate: { x: -70, y: -170 },
    })

    new Zdog.Shape({
      addTo: starGroup,
      path: [
        { x: 0, y: 45 },
        { x: 45, y: 45 },
        { x: 70, y: 0 },
        { x: 95, y: 45 },
        { x: 140, y: 45 },
        { x: 105, y: 80 },
        { x: 120, y: 130 },
        { x: 70, y: 105 },
        { x: 20, y: 130 },
        { x: 35, y: 80 },
        { x: 0, y: 45 },
      ],
      stroke: 40,
      color,
    })

    new Zdog.Rect({
      addTo: starGroup,
      width: 40,
      height: 50,
      stroke: 40,
      translate: { x: 70, y: 70 },
      color,
    })

    const eyesGroup = new Zdog.Group({
      addTo: starGroup,
      translate: { x: 70, y: 72.5, z: 20 },
    })

    const eye = new Zdog.Ellipse({
      addTo: eyesGroup,
      diameter: 5,
      stroke: 15,
      translate: { x: -32.5 },
      color: 'hsl(0, 0%, 0%)',
    }) as { copy: (opts: Record<string, unknown>) => void }

    eye.copy({ translate: { x: 32.5 } })

    const leftEyePivot = new Zdog.Group({
      addTo: eyesGroup,
      translate: { x: -32.5, z: 0.5 },
    }) as {
      rotate: { z: number }
      copyGraph: (opts: Record<string, unknown>) => { rotate: { z: number } }
    }

    new Zdog.Ellipse({
      addTo: leftEyePivot,
      diameter: 1,
      stroke: 5,
      color: 'hsl(0, 100%, 100%)',
      translate: { x: -3.5 },
    })

    const rightEyePivot = leftEyePivot.copyGraph({
      translate: { x: 32.5, z: 0.5 },
    })

    const mouthPivot = new Zdog.Group({
      addTo: starGroup,
      translate: { x: 70, y: 95, z: 20 },
    }) as { scale: number }

    mouthPivot.scale = 0.8

    new Zdog.Shape({
      addTo: mouthPivot,
      path: [
        { x: -8, y: 0 },
        { x: 8, y: 0 },
        { arc: [{ x: 4, y: 6 }, { x: 0, y: 6 }] },
        { arc: [{ x: -4, y: 6 }, { x: -8, y: 0 }] },
      ],
      stroke: 10,
      color: 'hsl(358, 100%, 65%)',
    })

    illo.updateRenderGraph()

    const animations = [
      new Animation(
        (v: number) => {
          starPivot.rotate.z = v
          illo.updateRenderGraph()
        },
        [Math.PI / 10, -Math.PI / 10],
        {
          duration: 1.1,
          direction: 'alternate',
          repeat: Infinity,
          easing: 'ease-in-out',
        },
      ),

      new Animation(
        (v: number) => {
          shadow.translate.x = v
          illo.updateRenderGraph()
        },
        [50, -50],
        {
          duration: 1.1,
          delay: 0.05,
          direction: 'alternate',
          repeat: Infinity,
          easing: 'ease-in-out',
        },
      ),

      new Animation(
        (v: number) => {
          mouthPivot.scale = v
          illo.updateRenderGraph()
        },
        [0.8, 1.2],
        {
          duration: 0.8,
          direction: 'alternate',
          repeat: Infinity,
          easing: 'ease-in-out',
        },
      ),

      new Animation(
        (v: number) => {
          leftEyePivot.rotate.z = v
          rightEyePivot.rotate.z = v
          illo.updateRenderGraph()
        },
        [0, Math.PI / 2],
        {
          duration: 0.9,
          delay: 0.1,
          direction: 'alternate',
          repeat: Infinity,
          easing: 'ease-in-out',
        },
      ),
    ]

    return () => {
      animations.forEach((anim) => anim.stop())
    }
  }, [color, size])

  return (
    <div className="relative inline-flex flex-col items-center justify-center">
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        style={{ cursor: 'grab', touchAction: 'none' }}
      />
    </div>
  )
}
