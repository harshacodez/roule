import { useEffect, useRef } from 'react';
import Zdog from 'zdog';

interface DonutTokenProps {
  color?: string;
  size?: number;
}

export default function DonutToken({ color = "#7c4de1", size = 200 }: DonutTokenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const sceneStartRotation = { x: 0.25, y: 0.2 };
    let isSpinning = true;

    // Cast to 'any' to bypass TS 'unknown' errors
    const illo = new Zdog.Illustration({
      element: canvasRef.current,
      zoom: size / 240,
      dragRotate: true,
      rotate: sceneStartRotation,
      onDragStart: () => {
        isSpinning = false;
      },
      onDragEnd: () => {
        isSpinning = true;
      },
    }) as any; 

    new Zdog.Ellipse({
      addTo: illo,
      width: 140,
      height: 140,
      stroke: 70,
      color: '#e6c051',
    });

    const frostingGroup = new Zdog.Group({ addTo: illo });
    new Zdog.Ellipse({
      addTo: frostingGroup,
      width: 120,
      height: 120,
      stroke: 60,
      translate: { z: 30 },
      color: color, 
    });

    const sprinkleGroup = new Zdog.Group({
      addTo: illo,
      translate: { z: 60 },
    });

    // Cast to 'any' so TS allows us to use the .copy() method later
    const sprinkle = new Zdog.Shape({
      addTo: sprinkleGroup,
      path: [{ x: -10 }, { x: 10 }],
      translate: { y: -68 },
      rotate: { z: 0.5 },
      stroke: 7,
      color: '#ffffff',
    }) as any;

    const sprinkleData = [
      { translate: { x: -30, y: -45 }, rotate: { z: -0.3 } },
      { translate: { x: 25, y: -45 }, rotate: { z: -0.5 } },
      { translate: { x: 57, y: -30 }, rotate: { z: 0.2 } },
      { translate: { x: 45, y: -3 }, rotate: { z: -0.9 } },
      { translate: { x: 60, y: 20 }, rotate: { z: 0.6 } },
      { translate: { x: 32, y: 32 }, rotate: { z: -0.3 } },
      { translate: { x: 5, y: 50 }, rotate: { z: 1 } },
      { translate: { x: 42, y: 52 }, rotate: { z: 0.5 } },
      { translate: { x: 15, y: 72 }, rotate: { z: 0 } },
      { translate: { x: -25, y: 55 }, rotate: { z: -0.7 } },
      { translate: { x: -55, y: 35 }, rotate: { z: 0.7 } },
      { translate: { x: -50, y: 5 }, rotate: { z: -0.7 } },
      { translate: { x: -60, y: -22 }, rotate: { z: 0.3 } }
    ];

    sprinkleData.forEach(data => {
      sprinkle.copy({
        translate: data.translate,
        rotate: data.rotate,
      });
    });

    let t = 0;
    let frameId: number; 

    const animate = () => {
      if (isSpinning) {
        t += 1 / 140;
        const theta = Zdog.easeInOut(t % 1) * Zdog.TAU;
        illo.rotate.x = Math.cos(theta) / 3;
      }
      illo.updateRenderGraph();
      
      frameId = requestAnimationFrame(animate); 
    };

    animate();

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
    
  }, [color, size]);

  return (
    <div className="relative inline-flex flex-col items-center">
      <canvas 
        ref={canvasRef} 
        width={size} 
        height={size} 
        style={{ cursor: 'grab', touchAction: 'none' }} 
      />
      <div 
        style={{
          width: size * 0.6,
          height: size * 0.15,
          background: 'rgba(0,0,0,0.15)',
          borderRadius: '50%',
          filter: 'blur(4px)',
          marginTop: '-10px'
        }}
      />
    </div>
  );
}