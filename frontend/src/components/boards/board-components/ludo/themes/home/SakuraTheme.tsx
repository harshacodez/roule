import React, { useEffect, useRef, useState } from 'react'
import { type LudoHomeThemeProps, positions } from './types'

// 40 petals with RANDOM delays, sizes, positions, and durations
// Precomputed random values for performance
const PETALS = [
  { id: 1, y: 3, size: 9, delay: 0.12, dur: 3.1 },
  { id: 2, y: 87, size: 11, delay: 0.67, dur: 3.8 },
  { id: 3, y: 42, size: 8, delay: 1.34, dur: 3.4 },
  { id: 4, y: 19, size: 10, delay: 0.89, dur: 3.6 },
  { id: 5, y: 71, size: 7, delay: 2.01, dur: 3.2 },
  { id: 6, y: 55, size: 12, delay: 0.23, dur: 3.9 },
  { id: 7, y: 8, size: 9, delay: 1.56, dur: 3.3 },
  { id: 8, y: 93, size: 8, delay: 0.45, dur: 3.7 },
  { id: 9, y: 31, size: 11, delay: 1.78, dur: 3.1 },
  { id: 10, y: 66, size: 10, delay: 0.34, dur: 3.5 },
  { id: 11, y: 14, size: 8, delay: 2.23, dur: 3.8 },
  { id: 12, y: 78, size: 9, delay: 0.56, dur: 3.2 },
  { id: 13, y: 47, size: 12, delay: 1.12, dur: 3.6 },
  { id: 14, y: 25, size: 7, delay: 1.89, dur: 3.4 },
  { id: 15, y: 83, size: 10, delay: 0.01, dur: 3.9 },
  { id: 16, y: 38, size: 9, delay: 2.45, dur: 3.3 },
  { id: 17, y: 61, size: 11, delay: 0.78, dur: 3.1 },
  { id: 18, y: 5, size: 8, delay: 1.45, dur: 3.7 },
  { id: 19, y: 52, size: 10, delay: 2.12, dur: 3.5 },
  { id: 20, y: 89, size: 9, delay: 0.23, dur: 3.2 },
  { id: 21, y: 16, size: 12, delay: 1.67, dur: 3.8 },
  { id: 22, y: 73, size: 7, delay: 0.89, dur: 3.4 },
  { id: 23, y: 34, size: 11, delay: 2.34, dur: 3.6 },
  { id: 24, y: 58, size: 8, delay: 0.12, dur: 3.1 },
  { id: 25, y: 11, size: 10, delay: 1.23, dur: 3.9 },
  { id: 26, y: 81, size: 9, delay: 0.56, dur: 3.3 },
  { id: 27, y: 44, size: 8, delay: 1.9, dur: 3.7 },
  { id: 28, y: 27, size: 11, delay: 2.56, dur: 3.2 },
  { id: 29, y: 69, size: 10, delay: 0.34, dur: 3.5 },
  { id: 30, y: 96, size: 7, delay: 1.78, dur: 3.8 },
  { id: 31, y: 21, size: 9, delay: 0.67, dur: 3.4 },
  { id: 32, y: 63, size: 12, delay: 2.01, dur: 3.6 },
  { id: 33, y: 7, size: 8, delay: 1.34, dur: 3.1 },
  { id: 34, y: 49, size: 10, delay: 0.45, dur: 3.9 },
  { id: 35, y: 85, size: 11, delay: 2.23, dur: 3.3 },
  { id: 36, y: 29, size: 9, delay: 0.01, dur: 3.7 },
  { id: 37, y: 76, size: 8, delay: 1.56, dur: 3.2 },
  { id: 38, y: 40, size: 10, delay: 0.89, dur: 3.5 },
  { id: 39, y: 91, size: 12, delay: 2.45, dur: 3.8 },
  { id: 40, y: 17, size: 7, delay: 1.12, dur: 3.4 },
]

const SakuraThemeComponent: React.FC<LudoHomeThemeProps> = ({
  position,
  positionClass,
  isActiveHome = false,
}) => {

  const [showEffect, setShowEffect] = useState(false)
  const [effectOpacity, setEffectOpacity] = useState(0)
  const prevActiveRef = useRef(isActiveHome)

  useEffect(() => {
    if (isActiveHome && !prevActiveRef.current) {
      setShowEffect(true)
      requestAnimationFrame(() => setEffectOpacity(1))
    } else if (!isActiveHome && prevActiveRef.current) {
      setEffectOpacity(0)
      const timer = setTimeout(() => setShowEffect(false), 800)
      return () => clearTimeout(timer)
    } else if (isActiveHome) {
      setShowEffect(true)
      setEffectOpacity(1)
    }
    prevActiveRef.current = isActiveHome
  }, [isActiveHome])

  const colorConfig = {
    tl: {
      baseColor: '#fb7185',
      glowColor: 'rgba(251, 113, 133, 0.5)',
      petalFill: '#fda4af',
      petalStroke: '#fb7185',
      petalHighlight: '#fecdd3',
    },
    tr: {
      baseColor: '#facc15',
      glowColor: 'rgba(250, 204, 21, 0.5)',
      petalFill: '#fde047',
      petalStroke: '#eab308',
      petalHighlight: '#fef9c3',
    },
    bl: {
      baseColor: '#dc2626',
      glowColor: 'rgba(220, 38, 38, 0.5)',
      petalFill: '#f87171',
      petalStroke: '#dc2626',
      petalHighlight: '#fecaca',
    },
    br: {
      baseColor: '#22c55e',
      glowColor: 'rgba(34, 197, 94, 0.5)',
      petalFill: '#4ade80',
      petalStroke: '#16a34a',
      petalHighlight: '#bbf7d0',
    },
  }

  const config = colorConfig[position]

  return (
    <>
      <style>
        {`
          @keyframes serenePulse-${position} {
            0%, 100% { box-shadow: 0 0 12px ${config.glowColor}; }
            50% { box-shadow: 0 0 22px ${config.glowColor}, 0 0 35px ${config.glowColor}; }
          }
          
          @keyframes softBorder-${position} {
            0%, 100% { box-shadow: inset 0 0 0 2px ${config.petalFill}30, 0 0 12px ${config.glowColor}; }
            50% { box-shadow: inset 0 0 0 3px ${config.petalFill}45, 0 0 25px ${config.glowColor}; }
          }
          
          /* ===== SINGLE SHARED ANIMATION - GPU OPTIMIZED ===== */
          /* Uses translateX instead of left for GPU acceleration */
          /* All petals share this one animation - different delays create randomness */
          @keyframes petalFlow-${position} {
            0% { transform: translateX(-15px) translateY(0px) rotate(0deg); opacity: 0; }
            3% { opacity: 0.95; }
            5% { transform: translateX(0px) translateY(-4px) rotate(18deg); }
            10% { transform: translateX(20px) translateY(-7px) rotate(36deg); }
            15% { transform: translateX(40px) translateY(-9px) rotate(54deg); }
            20% { transform: translateX(60px) translateY(-8px) rotate(72deg); }
            25% { transform: translateX(80px) translateY(-5px) rotate(90deg); }
            30% { transform: translateX(100px) translateY(-2px) rotate(108deg); }
            35% { transform: translateX(120px) translateY(2px) rotate(126deg); }
            40% { transform: translateX(140px) translateY(5px) rotate(144deg); }
            45% { transform: translateX(160px) translateY(7px) rotate(162deg); }
            50% { transform: translateX(180px) translateY(8px) rotate(180deg); }
            55% { transform: translateX(200px) translateY(7px) rotate(198deg); }
            60% { transform: translateX(220px) translateY(4px) rotate(216deg); }
            65% { transform: translateX(240px) translateY(1px) rotate(234deg); }
            70% { transform: translateX(260px) translateY(-2px) rotate(252deg); }
            75% { transform: translateX(280px) translateY(-4px) rotate(270deg); }
            80% { transform: translateX(300px) translateY(-5px) rotate(288deg); }
            85% { transform: translateX(320px) translateY(-4px) rotate(306deg); }
            90% { transform: translateX(340px) translateY(-2px) rotate(324deg); }
            95% { transform: translateX(360px) translateY(0px) rotate(342deg); opacity: 0.9; }
            100% { transform: translateX(380px) translateY(2px) rotate(360deg); opacity: 0; }
          }
        `}
      </style>
      <div
        className={`token-hub-${position} h-[40%] w-[40%] flex justify-center items-center absolute ${positionClass[position]}`}
        style={{
          boxShadow: effectOpacity > 0 ? `0 0 25px ${config.glowColor}` : 'none',
          transition: 'box-shadow 500ms ease-in-out',
        }}
      >
        <div
          className="h-full w-full p-2 relative overflow-hidden rounded-lg"
          style={{
            background:
              position === 'tl'
                ? 'linear-gradient(135deg, #fecdd3 0%, #fda4af 50%, #fb7185 100%)'
                : position === 'tr'
                  ? 'linear-gradient(135deg, #fef9c3 0%, #fde047 50%, #facc15 100%)'
                  : position === 'bl'
                    ? 'linear-gradient(135deg, #fecaca 0%, #f87171 50%, #dc2626 100%)'
                    : 'linear-gradient(135deg, #bbf7d0 0%, #4ade80 50%, #22c55e 100%)',
            animation: showEffect ? `softBorder-${position} 3s ease-in-out infinite` : 'none',
          }}
        >
          {/* Main area */}
          <div
            className="h-full w-full rounded-lg shadow-lg relative border-2"
            style={{
              borderColor: config.baseColor,
              background: 'linear-gradient(150deg, #fffbeb 0%, #fef3c7 50%, #fffbeb 100%)',
              overflow: 'hidden',
            }}
          >
            {/* ===== 40 RANDOMLY TIMED CHERRY BLOSSOM PETALS ===== */}
            {showEffect &&
              PETALS.map((petal) => (
                <div
                  key={petal.id}
                  style={{
                    position: 'absolute',
                    left: '-15px',
                    top: `${petal.y}%`,
                    width: petal.size,
                    height: petal.size,
                    zIndex: 5,
                    pointerEvents: 'none',
                    willChange: 'transform, opacity',
                    animation: `petalFlow-${position} ${petal.dur}s linear ${petal.delay}s infinite`,
                  }}
                >
                  <svg width="100%" height="100%" viewBox="0 0 20 20" fill="none">
                    <path
                      d="M10 1 C5 1 1 7 1 12 C1 17 5 19 10 19 C15 19 19 17 19 12 C19 7 15 1 10 1"
                      fill={config.petalFill}
                      stroke={config.petalStroke}
                      strokeWidth="1"
                    />
                    <path
                      d="M10 3 C7 3 4 7 4 11 C4 14 7 16 10 16"
                      fill={config.petalHighlight}
                      opacity="0.5"
                    />
                  </svg>
                </div>
              ))}

            {/* Token positions */}
            {positions.map((pos, index) => (
              <div
                key={index}
                className={`h-[20%] token-start-${position}-${index + 1} w-[20%] absolute ${
                  pos === 'tl'
                    ? 'top-5 left-5'
                    : pos === 'tr'
                      ? 'top-5 right-5'
                      : pos === 'bl'
                        ? 'bottom-5 left-5'
                        : 'bottom-5 right-5'
                }`}
                style={{ zIndex: 10 }}
              >
                <div
                  className="w-full h-full rounded-full shadow-md border-2 relative overflow-hidden"
                  style={{
                    background:
                      position === 'tl'
                        ? 'radial-gradient(circle at 30% 30%, #fda4af 0%, #fb7185 50%, #f43f5e 100%)'
                        : position === 'tr'
                          ? 'radial-gradient(circle at 30% 30%, #fde047 0%, #facc15 50%, #eab308 100%)'
                          : position === 'bl'
                            ? 'radial-gradient(circle at 30% 30%, #f87171 0%, #dc2626 50%, #b91c1c 100%)'
                            : 'radial-gradient(circle at 30% 30%, #4ade80 0%, #22c55e 50%, #16a34a 100%)',
                    borderColor: config.petalStroke,
                    boxShadow: isActiveHome
                      ? `0 0 12px ${config.glowColor}, 0 0 25px ${config.petalFill}40`
                      : `0 0 6px ${config.glowColor}`,
                    animationName: isActiveHome ? `serenePulse-${position}` : 'none',
                    animationDuration: '2.5s',
                    animationTimingFunction: 'ease-in-out',
                    animationIterationCount: 'infinite',
                    animationDelay: `${index * 0.2}s`,
                  }}
                >
                  <div
                    className="absolute inset-0 rounded-full opacity-30 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(255,255,255,0.7) 0%, transparent 50%)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export const SakuraTheme = React.memo(SakuraThemeComponent)
