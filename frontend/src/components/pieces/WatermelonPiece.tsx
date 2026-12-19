import { useEffect, useRef } from 'react';
import Zdog from 'zdog';

interface WatermelonTokenProps {
  color?: string;
  size?: number;
}

export default function WatermelonToken({ color = "#FF4846", size = 200 }: WatermelonTokenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // We pre-declare these variables so the illo's drag functions can access them
    // before they are fully built further down in the code.
    let isSpinning = true;
    let smile: any;
    let surpriseGroup: any;
    let faceGroup: any;

    const zoomLevel = size / 22;
    const strokeWidth = 1 / zoomLevel;

    // --- 1. Illustration Setup ---
    const illo: any = new Zdog.Illustration({
      element: canvasRef.current,
      zoom: zoomLevel,
      rotate: { x: Zdog.TAU / 64, z: Zdog.TAU / 64 },
      dragRotate: true,
      onDragStart: () => {
        isSpinning = false; // Pause the auto-spin so user can drag
        if (smile) smile.visible = false;
        if (surpriseGroup) surpriseGroup.visible = true;
        if (faceGroup) faceGroup.visible = false;
      },
      onDragEnd: () => {
        isSpinning = true; // Resume spin
        if (smile) smile.visible = true;
        if (surpriseGroup) surpriseGroup.visible = false;
        if (faceGroup) faceGroup.visible = true;
      },
    });

    // --- 2. The Outer Skin (Green) ---
    const skinColor = "#7AB13E";
    
    const skin: any = new Zdog.Shape({
      addTo: illo,
      path: [
        { x: -10, y: 2, z: 2 },
        { x: -4, y: 0, z: 2 },
        { x: 4, y: 0, z: 2 },
        { x: 10, y: 2, z: 2 },
        { x: 9, y: 4, z: 1.8 },
        { x: 3.5, y: 2, z: 1.8 },
        { x: -3.5, y: 2, z: 1.8 },
        { x: -9, y: 4, z: 1.8 }
      ],
      stroke: strokeWidth,
      fill: true,
      color: skinColor,
      translate: { y: -10 },
    });

    skin.copy({ rotate: { y: Zdog.TAU / 2 } });

    const skinTopLeft: any = new Zdog.Shape({
      addTo: skin,
      path: [
        { x: -10, y: 2, z: -2 },
        { x: -4, y: 0, z: -2 },
        { x: -4, y: 0, z: 2 },
        { x: -10, y: 2, z: 2 },
      ],
      closed: true,
      fill: true,
      color: skinColor,
      stroke: strokeWidth,
    });

    skinTopLeft.copy({ rotate: { y: Zdog.TAU / 2 } });

    new Zdog.Shape({
      addTo: skin,
      path: [
        { x: -4, y: 0, z: -2 },
        { x: 4, y: 0, z: -2 },
        { x: 4, y: 0, z: 2 },
        { x: -4, y: 0, z: 2 },
      ],
      closed: true,
      fill: true,
      color: skinColor,
      stroke: strokeWidth,
    });

    const skinEnd: any = new Zdog.Shape({
      addTo: skin,
      path: [
        { x: 10, y: 2, z: 2 },
        { x: 9, y: 4, z: 1.8 },
        { x: 9, y: 4, z: -1.8 },
        { x: 10, y: 2, z: -2 },
      ],
      stroke: strokeWidth,
      closed: true,
      fill: true,
      color: skinColor,
    });

    skinEnd.copy({ rotate: { y: Zdog.TAU / 2 } });

    // --- 3. The Rind (Yellow/White edge) ---
    const rindColor = "#EEEB9A";

    const rind: any = new Zdog.Shape({
      addTo: skin,
      path: [
        { x: -9, y: 4, z: 1.8 },
        { x: -3.5, y: 2, z: 1.8 },
        { x: 3.5, y: 2, z: 1.8 },
        { x: 9, y: 4, z: 1.8 },
        { x: 8.5, y: 5, z: 1.8 },
        { x: 3.5, y: 3, z: 1.8 },
        { x: -3.5, y: 3, z: 1.8 },
        { x: -8.5, y: 5, z: 1.8 },
        { x: -9, y: 4, z: 1.8 }
      ],
      closed: true,
      fill: true,
      color: rindColor,
      stroke: strokeWidth,
    });

    const rindEndLeft: any = new Zdog.Shape({
      addTo: skin,
      path: [
        { x: -8.5, y: 5, z: 1.8 },
        { x: -9, y: 4, z: 1.8 },
        { x: -9, y: 4, z: -1.8 },
        { x: -8.5, y: 5, z: -1.8 },
      ],
      closed: true,
      fill: true,
      color: rindColor,
      stroke: strokeWidth,
    });

    rindEndLeft.copy({ rotate: { y: Zdog.TAU / 2 } });
    rind.copy({ rotate: { y: Zdog.TAU / 2 } });

    // --- 4. The Flesh (Controlled by Color Prop) ---
    const flesh: any = new Zdog.Shape({
      addTo: rind,
      path: [
        { x: -8.5, y: 5, z: 1.8 },
        { x: -3.5, y: 3, z: 1.8 },
        { x: 3.5, y: 3, z: 1.8 },
        { x: 8.5, y: 5, z: 1.8 },
        { x: 0, y: 22 },
      ],
      fill: true,
      color: color, // Dynamic color injection here!
      stroke: strokeWidth,
    });

    const fleshEndLeft: any = new Zdog.Shape({
      addTo: rind,
      path: [
        { x: -8.5, y: 5, z: 1.8 },
        { x: -8.5, y: 5, z: -1.8 },
        { x: 0, y: 22 },
      ],
      closed: true,
      fill: true,
      color: color,
      stroke: strokeWidth,
    });

    fleshEndLeft.copy({ rotate: { y: Zdog.TAU / 2 } });
    flesh.copy({ rotate: { y: Zdog.TAU / 2 } });

    // --- 5. Faces ---
    surpriseGroup = new Zdog.Group({
      addTo: flesh,
      translate: { y: 7, z: 1.8 },
      visible: false,
    });

    new Zdog.Ellipse({
      addTo: surpriseGroup,
      diameter: 1.5,
      translate: { x: 0, y: 0.5, z: 0.2 },
      rotate: { z: Zdog.TAU / 4 },
      stroke: 0.5,
      color: '#20201E',
    });

    const surpriseEyeLeft: any = new Zdog.Shape({
      addTo: surpriseGroup,
      path: [
        { x: -3, y: -0.5 },
        { x: -2, y: 0 },
        { x: -3, y: 0.5 },
      ],
      closed: false,
      stroke: 0.5,
      color: '#20201E',
    });

    surpriseEyeLeft.copy({ rotate: { y: Zdog.TAU / 2 } });

    faceGroup = new Zdog.Group({
      addTo: flesh,
      translate: { y: 7, z: 1.8 },
      visible: true,
    });

    const eyeLeft: any = new Zdog.Shape({
      addTo: faceGroup,
      path: [{ x: -2.5 }],
      stroke: 1.5,
      color: '#20201E',
    });

    const sparkleLeft: any = new Zdog.Shape({
      addTo: faceGroup,
      path: [{ x: -2.8, y: -0.3 }],
      stroke: 0.5,
      color: '#FFF',
    });

    eyeLeft.copy({ rotate: { y: Zdog.TAU / 2 } });
    sparkleLeft.copy({ translate: { x: 5 } });

    smile = new Zdog.Ellipse({
      addTo: faceGroup,
      diameter: 1.5,
      quarters: 2,
      translate: { x: 0, y: 0.5, z: 0.2 },
      rotate: { z: Zdog.TAU / 4 },
      stroke: 0.5,
      color: '#20201E',
    });

    // --- 6. Seeds ---
    const seedGroupFront = new Zdog.Group({
      addTo: flesh,
      translate: { y: 7, z: 1.8 },
      rotate: { x: -Zdog.TAU / 80 },
    });

    const seedFront: any = new Zdog.Shape({
      addTo: seedGroupFront,
      path: [
        { x: 0, y: 0 },
        { bezier: [{ x: -0.5, y: 0 }, { x: -0.5, y: 0.75 }, { x: 0, y: 1.5 }] },
        { x: 0, y: 1.5 },
        { bezier: [{ x: 0.5, y: 0.75 }, { x: 0.5, y: 0 }, { x: 0, y: 0 }] },
      ],
      stroke: 0.2,
      fill: true,
      rotate: { z: Zdog.TAU / 2 },
      color: '#20201E',
      translate: { x: 4, y: 3 },
    });

    seedFront.copy({ translate: { x: -4, y: 3 } });
    seedFront.copy({ translate: { x: -2, y: 7 } });
    seedFront.copy({ translate: { x: 2, y: 7 } });
    seedFront.copy({ translate: { x: 0, y: 11 } });

    const seedGroupBack = new Zdog.Group({
      addTo: flesh,
      translate: { y: 7, z: -1.8 },
      rotate: { x: Zdog.TAU / 80 },
    });

    const seedBack: any = new Zdog.Shape({
      addTo: seedGroupBack,
      path: [
        { x: 0, y: 0 },
        { bezier: [{ x: -0.5, y: 0 }, { x: -0.5, y: 0.75 }, { x: 0, y: 1.5 }] },
        { x: 0, y: 1.5 },
        { bezier: [{ x: 0.5, y: 0.75 }, { x: 0.5, y: 0 }, { x: 0, y: 0 }] },
      ],
      stroke: 0.2,
      fill: true,
      rotate: { z: Zdog.TAU / 2 },
      color: '#20201E',
      translate: { x: 4, y: 2 },
    });

    seedBack.copy({ translate: { x: 0, y: -1 } });
    seedBack.copy({ translate: { x: -4, y: 2 } });
    seedBack.copy({ translate: { x: -2, y: 5.5 } });
    seedBack.copy({ translate: { x: 2, y: 5.5 } });
    seedBack.copy({ translate: { x: 0, y: 9 } });

    // --- Animation Loop ---
    let ticker = 0;
    const cycleCount = 180;
    let frameId: number;

    const animate = () => {
      const progress = ticker / cycleCount;
      const tween = Zdog.easeInOut(progress % 1, 3);
      
      if (isSpinning) {
        illo.rotate.y = tween * Zdog.TAU;
      }
      
      ticker++;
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
      {/* Base shadow for the token aesthetic */}
      <div 
        style={{
          width: size * 0.5,
          height: size * 0.1,
          background: 'rgba(0,0,0,0.15)',
          borderRadius: '50%',
          filter: 'blur(4px)',
          marginTop: '-15px'
        }}
      />
    </div>
  );
}