import { useEffect, useRef } from 'react'
import Zdog from 'zdog';

interface BirdTokenProps {
  color?: string; // Changes the bird's feather color
  size?: number;  // Changes the overall scale of the canvas
}

export default function BirdToken({ color = "#EA0", size = 200 }: BirdTokenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // --- Configuration ---
    const orange = '#E62';
    const purple = '#636';
    const pink = '#C25';
    const TAU = Zdog.TAU;
    let isSpinning = true;

    // --- 1. Illustration Setup ---
    const illo: any = new Zdog.Illustration({
      element: canvasRef.current,
      dragRotate: true,
      zoom: size / 150, // Scales nicely based on the prop
      translate: { y: -2 },
      rotate: { z: -TAU / 50 },
      onDragStart: () => {
        isSpinning = false; // Pause spin on grab
      },
      onDragEnd: () => {
        isSpinning = true; // Resume spin on release
      },
    });

    // --- 2. Body ---
    new Zdog.Hemisphere({
      addTo: illo,
      diameter: 40,
      stroke: 50,
      rotate: { x: TAU / 4 },
      translate: { y: 40 },
      color: color, // Uses your prop!
    });

    // --- 3. Wings ---
    const wing: any = new Zdog.Shape({
      addTo: illo,
      path: [
        { x: 0, y: 0 },
        {
          arc: [
            { x: 0, y: -20, z: -10 },
            { x: 0, y: 0, z: -20 },
          ],
        },
      ],
      rotate: { z: TAU / 8 },
      translate: { x: -45, y: 35 },
      fill: true,
      color: color,
      stroke: 16,
      scale: 1.2,
    });

    // Right wing
    wing.copy({
      translate: { x: 45, y: 35 },
      rotate: { z: -TAU / 8 },
    });

    // --- 4. Head ---
    const head = new Zdog.Shape({
      addTo: illo,
      translate: { y: -13, z: 10 },
      color: color,
      stroke: 60,
    });

    // --- 5. Beak ---
    new Zdog.Shape({
      addTo: head,
      path: [
        { x: 0, y: 0 },
        { x: 8, y: 10, z: 10 },
        { x: -8, y: 10, z: 10 },
        { x: 0, y: 0 },
        { x: 10, y: 10 },
        { x: 8, y: 10, z: 10 },
        { x: 0, y: 0 },
        { x: -10, y: 10 },
        { x: -8, y: 10, z: 10 },
        { x: 8, y: 10, z: 10 },
        { x: 10, y: 10 },
        { x: -10, y: 10 },
      ],
      translate: { z: 25 },
      color: orange,
      stroke: 10,
      fill: true,
    });

    // --- 6. Eyes ---
    const eye: any = new Zdog.Ellipse({
      addTo: head,
      diameter: 5,
      quarters: 2,
      translate: { x: -14, y: -3, z: 20 },
      rotate: { z: -TAU / 4 },
      color: purple,
      stroke: 2,
      backface: false,
    });

    // Right eye
    eye.copy({
      translate: { x: 14, y: -3, z: 20 },
    });

    // --- 7. Eyebrows (Angry/Determined look!) ---
    const eyebrow: any = new Zdog.Shape({
      addTo: head,
      path: [
        { x: 0, y: 0 },
        { x: 5, y: 1.7 },
      ],
      translate: { x: -16.5, y: -9, z: 20 },
      color: pink,
      stroke: 2,
      backface: false,
    });

    // Right eyebrow
    eyebrow.copy({
      path: [
        { x: 5, y: 0 },
        { x: 0, y: 1.7 },
      ],
      translate: { x: 11.5, y: -9, z: 20 },
    });

    // --- Animation Loop ---
    let frameId: number;
    const animate = () => {
      if (isSpinning) {
        illo.rotate.y += 0.03;
      }
      illo.updateRenderGraph();
      frameId = requestAnimationFrame(animate);
    };

    animate();

    // Cleanup on unmount
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [color, size]);

  return (
    <div className="relative inline-flex flex-col items-center justify-center">
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        style={{ cursor: 'grab', touchAction: 'none' }}
      />
      {/* Optional shadow to anchor the bird to the board */}
      <div 
        style={{
          width: size * 0.5,
          height: size * 0.1,
          background: 'rgba(0,0,0,0.15)',
          borderRadius: '50%',
          filter: 'blur(4px)',
          marginTop: '-10px'
        }}
      />
    </div>
  );
}