import useGameStore from '@/stores/gameStore'
import { useLudoStore } from '@/stores/ludoStore'
import React, { useEffect, useRef, useState } from 'react'
import { type LudoHomeThemeProps, positions } from './types'

const positionToColor: Record<'tl' | 'tr' | 'bl' | 'br', string> = {
  tl: 'blue',
  tr: 'yellow',
  bl: 'red',
  br: 'green',
}

// Pre-computed static sprinkle positions for outer area
const OUTER_SPRINKLES = [
  { w: 3.5, h: 8, hue: 15, top: 8, left: 12, rotation: 45 },
  { w: 2.8, h: 6, hue: 90, top: 18, left: 72, rotation: 120 },
  { w: 4.0, h: 10, hue: 180, top: 28, left: 35, rotation: 200 },
  { w: 3.2, h: 7, hue: 270, top: 38, left: 85, rotation: 80 },
  { w: 2.5, h: 5, hue: 330, top: 48, left: 22, rotation: 160 },
  { w: 3.8, h: 9, hue: 45, top: 58, left: 55, rotation: 240 },
  { w: 3.0, h: 6, hue: 120, top: 68, left: 42, rotation: 30 },
  { w: 4.2, h: 8, hue: 200, top: 78, left: 78, rotation: 300 },
  { w: 2.8, h: 7, hue: 280, top: 88, left: 18, rotation: 110 },
  { w: 3.5, h: 5, hue: 350, top: 5, left: 45, rotation: 190 },
  { w: 3.0, h: 9, hue: 60, top: 15, left: 88, rotation: 260 },
  { w: 4.0, h: 6, hue: 150, top: 25, left: 58, rotation: 50 },
  { w: 2.5, h: 8, hue: 220, top: 35, left: 8, rotation: 320 },
  { w: 3.8, h: 7, hue: 310, top: 45, left: 65, rotation: 140 },
  { w: 3.2, h: 5, hue: 30, top: 55, left: 32, rotation: 210 },
  { w: 4.2, h: 9, hue: 100, top: 65, left: 92, rotation: 280 },
  { w: 2.8, h: 6, hue: 190, top: 75, left: 48, rotation: 70 },
  { w: 3.5, h: 8, hue: 260, top: 85, left: 25, rotation: 340 },
  { w: 3.0, h: 7, hue: 340, top: 95, left: 72, rotation: 160 },
  { w: 4.0, h: 5, hue: 75, top: 12, left: 38, rotation: 230 },
  { w: 2.5, h: 9, hue: 165, top: 22, left: 82, rotation: 100 },
  { w: 3.8, h: 6, hue: 240, top: 32, left: 52, rotation: 10 },
  { w: 3.2, h: 8, hue: 320, top: 42, left: 15, rotation: 290 },
  { w: 4.2, h: 7, hue: 50, top: 52, left: 68, rotation: 180 },
  { w: 2.8, h: 5, hue: 135, top: 62, left: 5, rotation: 250 },
  { w: 3.5, h: 9, hue: 210, top: 72, left: 58, rotation: 90 },
  { w: 3.0, h: 6, hue: 295, top: 82, left: 35, rotation: 360 },
  { w: 4.0, h: 8, hue: 25, top: 92, left: 88, rotation: 130 },
  { w: 2.5, h: 7, hue: 110, top: 3, left: 62, rotation: 200 },
  { w: 3.8, h: 5, hue: 185, top: 33, left: 28, rotation: 270 },
  { w: 3.2, h: 9, hue: 255, top: 43, left: 95, rotation: 60 },
  { w: 4.2, h: 6, hue: 335, top: 53, left: 42, rotation: 330 },
  { w: 2.8, h: 8, hue: 85, top: 63, left: 75, rotation: 150 },
  { w: 3.5, h: 7, hue: 170, top: 73, left: 12, rotation: 220 },
  { w: 3.0, h: 5, hue: 245, top: 83, left: 65, rotation: 80 },
]

// Pre-computed static confetti positions for inner area
const INNER_CONFETTI = [
  { w: 7, h: 7, hue: 340, top: 15, left: 25 },
  { w: 5, h: 5, hue: 60, top: 35, left: 72 },
  { w: 8, h: 8, hue: 180, top: 55, left: 45 },
  { w: 6, h: 6, hue: 280, top: 75, left: 18 },
  { w: 9, h: 9, hue: 120, top: 25, left: 85 },
  { w: 5, h: 5, hue: 220, top: 65, left: 62 },
]

// Sprinkle explosion particles
const EXPLOSION_SPRINKLES = Array.from({ length: 12 }, (_, i) => ({
  angle: i * 30 + Math.random() * 15,
  distance: 25 + Math.random() * 20,
  size: 3 + Math.random() * 3,
  hue: (i * 30) % 360,
  delay: i * 0.03,
}))

const CandylandThemeComponent: React.FC<LudoHomeThemeProps> = ({ position, positionClass }) => {
  const gameStore = useGameStore()
  const ludoStore = useLudoStore()

  const currentPlayerColor = ludoStore.ludoPlayers.find(
    (player) => player.playerId === gameStore.currentPlayerUid
  )?.color

  const isActiveHome = currentPlayerColor === positionToColor[position]

  // Smooth transition state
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
      baseColor: '#3b82f6',
      lightColor: '#60a5fa',
      paleColor: '#93c5fd',
      glowColor: 'rgba(59, 130, 246, 0.6)',
      candyGradient: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 50%, #93c5fd 100%)',
    },
    tr: {
      baseColor: '#f59e0b',
      lightColor: '#fbbf24',
      paleColor: '#fde047',
      glowColor: 'rgba(245, 158, 11, 0.6)',
      candyGradient: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 50%, #fde047 100%)',
    },
    bl: {
      baseColor: '#ef4444',
      lightColor: '#f87171',
      paleColor: '#fca5a5',
      glowColor: 'rgba(239, 68, 68, 0.6)',
      candyGradient: 'linear-gradient(135deg, #ef4444 0%, #f87171 50%, #fca5a5 100%)',
    },
    br: {
      baseColor: '#22c55e',
      lightColor: '#4ade80',
      paleColor: '#86efac',
      glowColor: 'rgba(34, 197, 94, 0.6)',
      candyGradient: 'linear-gradient(135deg, #22c55e 0%, #4ade80 50%, #86efac 100%)',
    },
  }

  const config = colorConfig[position]

  return (
    <>
      <style>
        {`
          /* ===== CANDY LAND ANIMATIONS ===== */
          
          /* Rainbow pulse on tokens when active */
          @keyframes candyPulse-${position} {
            0%, 100% { 
              box-shadow: 0 4px 15px ${config.glowColor}, 0 0 0 3px ${config.lightColor}40;
              transform: scale(1);
            }
            50% { 
              box-shadow: 0 6px 25px ${config.glowColor}, 0 0 0 5px ${config.lightColor}60, 0 0 30px ${config.paleColor}50;
              transform: scale(1.05);
            }
          }
          
          /* Lollipop swirls in from top with spin */
          @keyframes lollipopSwirl-${position} {
            0% { 
              transform: translateX(-50%) translateY(-40px) rotate(-180deg) scale(0);
              opacity: 0;
            }
            60% { 
              transform: translateX(-50%) translateY(5px) rotate(20deg) scale(1.15);
              opacity: 1;
            }
            80% { 
              transform: translateX(-50%) translateY(-3px) rotate(-10deg) scale(0.95);
            }
            100% { 
              transform: translateX(-50%) translateY(0) rotate(0deg) scale(1);
              opacity: 1;
            }
          }
          
          @keyframes lollipopWobble-${position} {
            0%, 100% { 
              transform: translateX(-50%) rotate(-5deg);
            }
            25% { 
              transform: translateX(-50%) rotate(5deg);
            }
            50% { 
              transform: translateX(-50%) rotate(-3deg);
            }
            75% { 
              transform: translateX(-50%) rotate(3deg);
            }
          }
          
          /* Cupcake pops up from bottom */
          @keyframes cupcakePop-${position} {
            0% { 
              transform: translateX(-50%) translateY(30px) scale(0);
              opacity: 0;
            }
            50% { 
              transform: translateX(-50%) translateY(-8px) scale(1.2);
              opacity: 1;
            }
            70% { 
              transform: translateX(-50%) translateY(3px) scale(0.9);
            }
            100% { 
              transform: translateX(-50%) translateY(0) scale(1);
              opacity: 1;
            }
          }
          
          @keyframes cupcakeBounce-${position} {
            0%, 100% { 
              transform: translateX(-50%) translateY(0);
            }
            50% { 
              transform: translateX(-50%) translateY(-4px);
            }
          }
          
          /* Wrapped candy slides in from side */
          @keyframes candySlide-${position} {
            0% { 
              transform: translateY(-50%) translateX(${position === 'tl' || position === 'bl' ? '-40px' : '40px'}) rotate(${position === 'tl' || position === 'bl' ? '-45deg' : '45deg'}) scale(0);
              opacity: 0;
            }
            60% { 
              transform: translateY(-50%) translateX(${position === 'tl' || position === 'bl' ? '5px' : '-5px'}) rotate(${position === 'tl' || position === 'bl' ? '10deg' : '-10deg'}) scale(1.1);
              opacity: 1;
            }
            100% { 
              transform: translateY(-50%) translateX(0) rotate(0deg) scale(1);
              opacity: 1;
            }
          }
          
          @keyframes candyTwist-${position} {
            0%, 100% { 
              transform: translateY(-50%) rotate(0deg);
            }
            25% { 
              transform: translateY(-50%) rotate(8deg);
            }
            75% { 
              transform: translateY(-50%) rotate(-8deg);
            }
          }
          
          /* Sugar sparkle twinkle */
          @keyframes sugarSparkle-${position} {
            0%, 100% { 
              opacity: 0;
              transform: scale(0) rotate(0deg);
            }
            50% { 
              opacity: 1;
              transform: scale(1) rotate(180deg);
            }
          }
          
          /* Sprinkle explosion */
          @keyframes sprinkleExplode-${position} {
            0% { 
              transform: translate(-50%, -50%) scale(0);
              opacity: 1;
            }
            60% { 
              opacity: 1;
            }
            100% { 
              transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1);
              opacity: 0;
            }
          }
          
          /* Sweet glow background */
          @keyframes sweetGlow-${position} {
            0% { 
              transform: translate(-50%, -50%) scale(0);
              opacity: 0;
            }
            100% { 
              transform: translate(-50%, -50%) scale(1);
              opacity: 1;
            }
          }
          
          @keyframes sweetGlowPulse-${position} {
            0%, 100% { 
              opacity: 0.3;
              transform: translate(-50%, -50%) scale(1);
            }
            50% { 
              opacity: 0.5;
              transform: translate(-50%, -50%) scale(1.1);
            }
          }
          
          /* Border sparkle animation */
          @keyframes borderSparkle-${position} {
            0%, 100% { 
              box-shadow: 
                inset 0 0 0 2px ${config.baseColor}40,
                0 0 10px ${config.glowColor};
            }
            50% { 
              box-shadow: 
                inset 0 0 0 3px ${config.lightColor}60,
                0 0 25px ${config.glowColor},
                0 0 40px ${config.paleColor}40;
            }
          }
          
          /* Frosting drip animation */
          @keyframes frostingDrip-${position} {
            0% { 
              height: 0;
              opacity: 0;
            }
            30% { 
              opacity: 1;
            }
            100% { 
              height: 12px;
              opacity: 0.8;
            }
          }
        `}
      </style>
      <div
        className={`token-hub-${position} h-[40%] w-[40%] flex justify-center items-center absolute ${positionClass[position]}`}
        style={{
          boxShadow: effectOpacity > 0 ? `0 0 35px ${config.glowColor}` : 'none',
          transition: 'box-shadow 500ms ease-in-out',
        }}
      >
        <div
          className={`h-full w-full p-2 relative overflow-hidden rounded-lg`}
          style={{
            background:
              position === 'tl'
                ? 'linear-gradient(135deg, #60a5fa 0%, #93c5fd 50%, #3b82f6 100%)'
                : position === 'tr'
                  ? 'linear-gradient(135deg, #fbbf24 0%, #fde047 50%, #f59e0b 100%)'
                  : position === 'bl'
                    ? 'linear-gradient(135deg, #f87171 0%, #fca5a5 50%, #ef4444 100%)'
                    : 'linear-gradient(135deg, #4ade80 0%, #86efac 50%, #22c55e 100%)',
            animation: showEffect ? `borderSparkle-${position} 2s ease-in-out infinite` : 'none',
          }}
        >
          {/* Candy wrapper shimmer effect */}
          <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ zIndex: 0 }}>
            <div
              className="absolute top-0 left-0 w-full h-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.8) 0%, transparent 50%)',
              }}
            ></div>
          </div>

          {/* Diagonal candy stripes in corners */}
          <div
            className="absolute top-0 left-0 w-16 h-16 opacity-20 pointer-events-none"
            style={{ zIndex: 0 }}
          >
            <div
              className="w-full h-full pointer-events-none"
              style={{
                background: `repeating-linear-gradient(
                  45deg,
                  rgba(255,255,255,0.5) 0px,
                  rgba(255,255,255,0.5) 5px,
                  transparent 5px,
                  transparent 10px
                )`,
              }}
            ></div>
          </div>
          <div
            className="absolute bottom-0 right-0 w-16 h-16 opacity-20 pointer-events-none"
            style={{ zIndex: 0 }}
          >
            <div
              className="w-full h-full pointer-events-none"
              style={{
                background: `repeating-linear-gradient(
                  -45deg,
                  rgba(255,255,255,0.5) 0px,
                  rgba(255,255,255,0.5) 5px,
                  transparent 5px,
                  transparent 10px
                )`,
              }}
            ></div>
          </div>

          {/* Colorful sprinkles scattered around */}
          <div className="absolute inset-0 opacity-50 pointer-events-none" style={{ zIndex: 0 }}>
            {OUTER_SPRINKLES.map((sprinkle, i) => (
              <div
                key={i}
                className="absolute rounded-full pointer-events-none"
                style={{
                  width: `${sprinkle.w}px`,
                  height: `${sprinkle.h}px`,
                  background: `hsl(${sprinkle.hue}, 85%, 60%)`,
                  top: `${sprinkle.top}%`,
                  left: `${sprinkle.left}%`,
                  transform: `rotate(${sprinkle.rotation}deg)`,
                }}
              ></div>
            ))}
          </div>

          {/* Main playing area with frosting look */}
          <div
            className="h-full w-full rounded-lg shadow-2xl relative border-4"
            style={{
              borderColor:
                position === 'tl'
                  ? '#3b82f6'
                  : position === 'tr'
                    ? '#f59e0b'
                    : position === 'bl'
                      ? '#ef4444'
                      : '#22c55e',
              background: 'linear-gradient(135deg, #ffffff 0%, #fffbeb 50%, #ffffff 100%)',
            }}
          >
            {/* Frosting swirls pattern */}
            <div
              className="absolute inset-0 opacity-15 pointer-events-none"
              style={{
                zIndex: 0,
                backgroundImage: `
                  radial-gradient(ellipse 40px 30px at 15% 20%, rgba(255,192,203,0.8) 0%, transparent 100%),
                  radial-gradient(ellipse 35px 25px at 85% 25%, rgba(173,216,230,0.8) 0%, transparent 100%),
                  radial-gradient(ellipse 45px 35px at 25% 75%, rgba(255,255,224,0.8) 0%, transparent 100%),
                  radial-gradient(ellipse 30px 40px at 75% 70%, rgba(221,160,221,0.8) 0%, transparent 100%),
                  radial-gradient(ellipse 38px 28px at 50% 45%, rgba(152,251,152,0.8) 0%, transparent 100%)
                `,
              }}
            ></div>

            {/* Large candy confetti */}
            <div className="absolute inset-0 opacity-40 pointer-events-none" style={{ zIndex: 0 }}>
              {INNER_CONFETTI.map((confetti, i) => (
                <div
                  key={i}
                  className="absolute rounded-full shadow-sm pointer-events-none"
                  style={{
                    width: `${confetti.w}px`,
                    height: `${confetti.h}px`,
                    background: `hsl(${confetti.hue}, 90%, 65%)`,
                    top: `${confetti.top}%`,
                    left: `${confetti.left}%`,
                  }}
                ></div>
              ))}
            </div>

            {/* ===== CANDY SHOWCASE - Current Player Indicator ===== */}
            {showEffect && (
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '50%',
                  height: '50%',
                  zIndex: 1,
                  pointerEvents: 'none',
                }}
              >
                {/* Sweet glow background */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: '150%',
                    height: '150%',
                    background: `radial-gradient(ellipse, ${config.paleColor}80 0%, ${config.lightColor}40 40%, transparent 70%)`,
                    animation: `sweetGlow-${position} 0.4s ease-out forwards, sweetGlowPulse-${position} 2s ease-in-out 0.4s infinite`,
                    zIndex: 0,
                    pointerEvents: 'none',
                  }}
                />

                {/* Sprinkle explosion particles */}
                {EXPLOSION_SPRINKLES.map((sprinkle, i) => {
                  const radians = (sprinkle.angle * Math.PI) / 180
                  const tx = Math.cos(radians) * sprinkle.distance
                  const ty = Math.sin(radians) * sprinkle.distance
                  return (
                    <div
                      key={i}
                      style={
                        {
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          width: `${sprinkle.size}px`,
                          height: `${sprinkle.size * 2.5}px`,
                          background: `hsl(${sprinkle.hue}, 90%, 60%)`,
                          borderRadius: '50%',
                          animation: `sprinkleExplode-${position} 0.8s ease-out ${sprinkle.delay}s forwards`,
                          opacity: 0,
                          zIndex: 2,
                          pointerEvents: 'none',
                          // @ts-ignore - CSS custom properties
                          '--tx': `${tx}px`,
                          '--ty': `${ty}px`,
                        } as React.CSSProperties
                      }
                    />
                  )
                })}

                {/* Sugar sparkles */}
                {[...Array(8)].map((_, i) => (
                  <div
                    key={`sparkle-${i}`}
                    style={{
                      position: 'absolute',
                      top: `${20 + Math.random() * 60}%`,
                      left: `${20 + Math.random() * 60}%`,
                      width: '6px',
                      height: '6px',
                      background: 'white',
                      clipPath:
                        'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
                      animation: `sugarSparkle-${position} ${1 + Math.random() * 0.5}s ease-in-out ${0.5 + i * 0.15}s infinite`,
                      filter: `drop-shadow(0 0 3px white)`,
                      zIndex: 3,
                      pointerEvents: 'none',
                    }}
                  />
                ))}

                {/* 🍭 LOLLIPOP - Top center */}
                <div
                  style={{
                    position: 'absolute',
                    top: '-5px',
                    left: '50%',
                    zIndex: 10,
                    opacity: 0,
                    animation: `lollipopSwirl-${position} 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s forwards, lollipopWobble-${position} 1.5s ease-in-out 0.7s infinite`,
                    filter: `drop-shadow(0 0 8px ${config.glowColor}) drop-shadow(0 3px 4px rgba(0,0,0,0.25))`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="32" height="38" viewBox="0 0 40 48" fill="none">
                    {/* Lollipop stick */}
                    <rect
                      x="18"
                      y="24"
                      width="4"
                      height="22"
                      rx="1"
                      fill="#f5deb3"
                      stroke="#d4a574"
                      strokeWidth="0.5"
                    />

                    {/* Lollipop swirl - outer */}
                    <circle
                      cx="20"
                      cy="14"
                      r="13"
                      fill={config.baseColor}
                      stroke={config.baseColor}
                      strokeWidth="1"
                    />

                    {/* Swirl pattern */}
                    <path
                      d="M20 1 C28 1 33 6 33 14 C33 22 28 27 20 27 C12 27 7 22 7 14 C7 6 12 1 20 1"
                      fill="none"
                      stroke="white"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray="6 8"
                    />
                    <circle
                      cx="20"
                      cy="14"
                      r="8"
                      fill="none"
                      stroke={config.lightColor}
                      strokeWidth="3"
                      strokeDasharray="4 6"
                    />
                    <circle cx="20" cy="14" r="4" fill="white" opacity="0.7" />

                    {/* Glossy shine */}
                    <ellipse cx="15" cy="10" rx="3" ry="4" fill="white" opacity="0.5" />
                  </svg>
                </div>

                {/* 🧁 CUPCAKE - Bottom center */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '-8px',
                    left: '50%',
                    zIndex: 10,
                    opacity: 0,
                    animation: `cupcakePop-${position} 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s forwards, cupcakeBounce-${position} 1.8s ease-in-out 1s infinite`,
                    filter: `drop-shadow(0 0 6px ${config.glowColor}) drop-shadow(0 2px 4px rgba(0,0,0,0.3))`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="30" height="28" viewBox="0 0 36 34" fill="none">
                    {/* Cupcake wrapper */}
                    <path
                      d="M6 18 L8 32 L28 32 L30 18 Z"
                      fill={config.baseColor}
                      stroke={config.baseColor}
                      strokeWidth="1"
                    />
                    {/* Wrapper ridges */}
                    <path d="M8 20 L9 32" stroke={config.lightColor} strokeWidth="1.5" />
                    <path d="M12 20 L13 32" stroke={config.lightColor} strokeWidth="1.5" />
                    <path d="M16 20 L17 32" stroke={config.lightColor} strokeWidth="1.5" />
                    <path d="M20 20 L21 32" stroke={config.lightColor} strokeWidth="1.5" />
                    <path d="M24 20 L25 32" stroke={config.lightColor} strokeWidth="1.5" />
                    <path d="M28 20 L29 32" stroke={config.lightColor} strokeWidth="1.5" />

                    {/* Frosting swirl */}
                    <path
                      d="M4 18 Q8 14 12 18 Q16 22 18 16 Q20 10 22 16 Q24 22 28 18 Q32 14 32 18 Q32 20 28 20 Q24 24 20 20 Q16 24 12 20 Q8 24 4 20 Q4 18 4 18 Z"
                      fill={config.paleColor}
                      stroke="white"
                      strokeWidth="0.5"
                    />

                    {/* Cherry on top */}
                    <circle cx="18" cy="8" r="5" fill="#ef4444" stroke="#dc2626" strokeWidth="1" />
                    <path
                      d="M18 3 Q22 1 23 4"
                      stroke="#22c55e"
                      strokeWidth="2"
                      fill="none"
                      strokeLinecap="round"
                    />
                    <ellipse cx="16" cy="6" rx="1.5" ry="2" fill="white" opacity="0.5" />

                    {/* Frosting shine */}
                    <ellipse cx="12" cy="17" rx="2" ry="1" fill="white" opacity="0.4" />
                  </svg>
                </div>

                {/* 🍬 WRAPPED CANDY - Side */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    [position === 'tl' || position === 'bl' ? 'right' : 'left']: '-10px',
                    zIndex: 10,
                    opacity: 0,
                    animation: `candySlide-${position} 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.5s forwards, candyTwist-${position} 2s ease-in-out 1.1s infinite`,
                    filter: `drop-shadow(0 0 6px ${config.glowColor}) drop-shadow(2px 2px 3px rgba(0,0,0,0.25))`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="36" height="22" viewBox="0 0 44 28" fill="none">
                    {/* Left wrapper twist */}
                    <path
                      d="M0 14 L8 8 L8 20 Z"
                      fill={config.lightColor}
                      stroke={config.baseColor}
                      strokeWidth="1"
                    />
                    <path d="M2 14 L6 11" stroke={config.paleColor} strokeWidth="1" />
                    <path d="M2 14 L6 17" stroke={config.paleColor} strokeWidth="1" />

                    {/* Candy body */}
                    <ellipse
                      cx="22"
                      cy="14"
                      rx="14"
                      ry="10"
                      fill={config.baseColor}
                      stroke={config.baseColor}
                      strokeWidth="1"
                    />

                    {/* Candy stripes */}
                    <path
                      d="M12 6 Q22 14 12 22"
                      stroke="white"
                      strokeWidth="2.5"
                      fill="none"
                      opacity="0.6"
                    />
                    <path
                      d="M18 5 Q28 14 18 23"
                      stroke="white"
                      strokeWidth="2.5"
                      fill="none"
                      opacity="0.6"
                    />
                    <path
                      d="M26 5 Q36 14 26 23"
                      stroke="white"
                      strokeWidth="2.5"
                      fill="none"
                      opacity="0.6"
                    />
                    <path
                      d="M32 6 Q42 14 32 22"
                      stroke="white"
                      strokeWidth="2.5"
                      fill="none"
                      opacity="0.6"
                    />

                    {/* Right wrapper twist */}
                    <path
                      d="M44 14 L36 8 L36 20 Z"
                      fill={config.lightColor}
                      stroke={config.baseColor}
                      strokeWidth="1"
                    />
                    <path d="M42 14 L38 11" stroke={config.paleColor} strokeWidth="1" />
                    <path d="M42 14 L38 17" stroke={config.paleColor} strokeWidth="1" />

                    {/* Glossy shine */}
                    <ellipse cx="18" cy="10" rx="4" ry="2" fill="white" opacity="0.5" />
                  </svg>
                </div>

                {/* Frosting drips on active border */}
                {showEffect &&
                  [...Array(4)].map((_, i) => (
                    <div
                      key={`drip-${i}`}
                      style={{
                        position: 'absolute',
                        top: i < 2 ? '-8px' : 'auto',
                        bottom: i >= 2 ? '-8px' : 'auto',
                        left: `${25 + i * 20}%`,
                        width: '8px',
                        height: '0px',
                        background: config.paleColor,
                        borderRadius: '0 0 4px 4px',
                        animation: `frostingDrip-${position} 0.8s ease-out ${0.1 + i * 0.1}s forwards`,
                        filter: `drop-shadow(0 2px 3px ${config.glowColor})`,
                        zIndex: 1,
                        pointerEvents: 'none',
                      }}
                    />
                  ))}
              </div>
            )}

            {/* Token positions with candy style */}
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
                style={{ zIndex: 20 }}
              >
                <div
                  className="w-full h-full rounded-full shadow-xl border-4 border-white relative overflow-hidden"
                  style={{
                    background:
                      position === 'tl'
                        ? 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 50%, #93c5fd 100%)'
                        : position === 'tr'
                          ? 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 50%, #fde047 100%)'
                          : position === 'bl'
                            ? 'linear-gradient(135deg, #ef4444 0%, #f87171 50%, #fca5a5 100%)'
                            : 'linear-gradient(135deg, #22c55e 0%, #4ade80 50%, #86efac 100%)',
                    boxShadow: isActiveHome
                      ? `0 4px 20px ${config.glowColor}, 0 0 0 4px ${config.lightColor}50, 0 0 30px ${config.paleColor}40`
                      : `0 4px 10px ${
                          position === 'tl'
                            ? 'rgba(59, 130, 246, 0.5)'
                            : position === 'tr'
                              ? 'rgba(245, 158, 11, 0.5)'
                              : position === 'bl'
                                ? 'rgba(239, 68, 68, 0.5)'
                                : 'rgba(34, 197, 94, 0.5)'
                        }`,
                    animationName: isActiveHome ? `candyPulse-${position}` : 'none',
                    animationDuration: '1.5s',
                    animationTimingFunction: 'ease-in-out',
                    animationIterationCount: 'infinite',
                    animationDelay: `${index * 0.2}s`,
                  }}
                >
                  {/* Glossy candy shine */}
                  <div
                    className="absolute inset-0 rounded-full opacity-60 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9) 0%, transparent 60%)',
                    }}
                  ></div>

                  {/* Striped pattern inside token */}
                  <div
                    className="absolute inset-[30%] rounded-full opacity-20 pointer-events-none"
                    style={{
                      background: `repeating-linear-gradient(
                        45deg,
                        transparent,
                        transparent 2px,
                        rgba(255,255,255,0.8) 2px,
                        rgba(255,255,255,0.8) 4px
                      )`,
                    }}
                  ></div>

                  {/* Inner white highlight circle */}
                  <div className="absolute inset-[25%] bg-white rounded-full opacity-40 pointer-events-none"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export const CandylandTheme = React.memo(CandylandThemeComponent)
