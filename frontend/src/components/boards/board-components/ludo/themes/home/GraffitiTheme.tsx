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

// Pre-computed static splatter positions
const MAIN_SPLATTERS = [
  { w: 5, h: 4, top: 12, left: 18, opacity: 0.35 },
  { w: 3, h: 6, top: 28, left: 72, opacity: 0.4 },
  { w: 6, h: 3, top: 55, left: 35, opacity: 0.3 },
  { w: 4, h: 5, top: 78, left: 55, opacity: 0.45 },
  { w: 5, h: 5, top: 42, left: 85, opacity: 0.35 },
  { w: 3, h: 4, top: 88, left: 22, opacity: 0.4 },
  { w: 4, h: 3, top: 15, left: 45, opacity: 0.3 },
  { w: 6, h: 4, top: 65, left: 68, opacity: 0.35 },
  { w: 3, h: 5, top: 35, left: 12, opacity: 0.4 },
  { w: 5, h: 3, top: 72, left: 42, opacity: 0.45 },
  { w: 4, h: 6, top: 48, left: 28, opacity: 0.35 },
  { w: 3, h: 3, top: 22, left: 58, opacity: 0.3 },
  { w: 5, h: 4, top: 82, left: 75, opacity: 0.4 },
  { w: 4, h: 5, top: 38, left: 92, opacity: 0.35 },
  { w: 6, h: 3, top: 58, left: 8, opacity: 0.4 },
]

// Pre-computed token inner splatters
const TOKEN_SPLATTERS = [
  { w: 3, h: 2, top: 15, left: 25, opacity: 0.4 },
  { w: 2, h: 3, top: 35, left: 65, opacity: 0.35 },
  { w: 3, h: 3, top: 55, left: 40, opacity: 0.45 },
  { w: 2, h: 2, top: 75, left: 55, opacity: 0.4 },
  { w: 3, h: 2, top: 45, left: 80, opacity: 0.35 },
  { w: 2, h: 3, top: 85, left: 30, opacity: 0.4 },
  { w: 3, h: 2, top: 25, left: 50, opacity: 0.45 },
  { w: 2, h: 3, top: 65, left: 70, opacity: 0.35 },
]

const GraffitiThemeComponent: React.FC<LudoHomeThemeProps> = ({
  position,
  positionClass,
  colors,
}) => {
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
      darkColor: '#1e40af',
      glowColor: 'rgba(59, 130, 246, 0.6)',
      neonColor: '#60a5fa',
      neonGlow: 'rgba(96, 165, 250, 0.7)',
      accentColor: '#93c5fd',
    },
    tr: {
      baseColor: '#eab308',
      darkColor: '#ca8a04',
      glowColor: 'rgba(234, 179, 8, 0.6)',
      neonColor: '#fde047',
      neonGlow: 'rgba(253, 224, 71, 0.7)',
      accentColor: '#fef08a',
    },
    bl: {
      baseColor: '#dc2626',
      darkColor: '#991b1b',
      glowColor: 'rgba(220, 38, 38, 0.6)',
      neonColor: '#f87171',
      neonGlow: 'rgba(248, 113, 113, 0.7)',
      accentColor: '#fca5a5',
    },
    br: {
      baseColor: '#22c55e',
      darkColor: '#15803d',
      glowColor: 'rgba(34, 197, 94, 0.6)',
      neonColor: '#4ade80',
      neonGlow: 'rgba(74, 222, 128, 0.7)',
      accentColor: '#86efac',
    },
  }

  const config = colorConfig[position]

  return (
    <>
      <style>
        {`
          @keyframes graffitiPulse-${position} {
            0%, 100% { box-shadow: 0 0 0 3px ${colors.glow}, 4px 4px 0px rgba(0,0,0,0.3), 8px 8px 20px rgba(0,0,0,0.4); }
            50% { box-shadow: 0 0 0 5px ${colors.glow}, 4px 4px 0px rgba(0,0,0,0.3), 8px 8px 25px ${config.glowColor}; }
          }
          
          /* Crown drops in from top with bounce */
          @keyframes crownDrop-${position} {
            0% { 
              transform: translateX(-50%) translateY(-30px) scale(0.5) rotate(-20deg);
              opacity: 0;
            }
            60% { 
              transform: translateX(-50%) translateY(3px) scale(1.1) rotate(5deg);
              opacity: 1;
            }
            80% { 
              transform: translateX(-50%) translateY(-2px) scale(0.95) rotate(-3deg);
            }
            100% { 
              transform: translateX(-50%) translateY(0) scale(1) rotate(0deg);
              opacity: 1;
            }
          }
          
          @keyframes crownFloat-${position} {
            0%, 100% { 
              transform: translateX(-50%) translateY(0) rotate(0deg);
            }
            50% { 
              transform: translateX(-50%) translateY(-3px) rotate(2deg);
            }
          }
          
          /* Spray can slides in from right */
          @keyframes spraySlide-${position} {
            0% { 
              transform: translateY(-50%) translateX(30px) rotate(45deg) scale(0.3);
              opacity: 0;
            }
            70% { 
              transform: translateY(-50%) translateX(-3px) rotate(-10deg) scale(1.1);
              opacity: 1;
            }
            100% { 
              transform: translateY(-50%) translateX(0) rotate(-15deg) scale(1);
              opacity: 1;
            }
          }
          
          @keyframes sprayShake-${position} {
            0%, 100% { transform: translateY(-50%) rotate(-15deg) translateX(0); }
            25% { transform: translateY(-50%) rotate(-12deg) translateX(-1px); }
            75% { transform: translateY(-50%) rotate(-18deg) translateX(1px); }
          }
          
          @keyframes sprayMist-${position} {
            0% { 
              transform: translateX(-50%) scale(0) translateY(0);
              opacity: 0;
            }
            30% { 
              opacity: 0.7;
            }
            100% { 
              transform: translateX(-50%) scale(1.8) translateY(-15px);
              opacity: 0;
            }
          }
          
          /* Sneaker slides in from left */
          @keyframes sneakerSlide-${position} {
            0% { 
              transform: translateY(-50%) translateX(-30px) rotate(-20deg) scale(0.3);
              opacity: 0;
            }
            60% { 
              transform: translateY(-50%) translateX(5px) rotate(8deg) scale(1.1);
              opacity: 1;
            }
            80% { 
              transform: translateY(-50%) translateX(-2px) rotate(-3deg) scale(0.95);
            }
            100% { 
              transform: translateY(-50%) translateX(0) rotate(5deg) scale(1);
              opacity: 1;
            }
          }
          
          @keyframes sneakerBounce-${position} {
            0%, 100% { 
              transform: translateY(-50%) rotate(5deg) translateX(0);
            }
            50% { 
              transform: translateY(-50%) rotate(7deg) translateX(2px);
            }
          }
          
          /* Background spotlight effect */
          @keyframes spotlight-${position} {
            0% { 
              transform: translate(-50%, -50%) scale(0);
              opacity: 0;
            }
            100% { 
              transform: translate(-50%, -50%) scale(1);
              opacity: 1;
            }
          }
          
          @keyframes spotlightPulse-${position} {
            0%, 100% { 
              opacity: 0.2;
              transform: translate(-50%, -50%) scale(1);
            }
            50% { 
              opacity: 0.35;
              transform: translate(-50%, -50%) scale(1.05);
            }
          }
          
          @keyframes borderPulse-${position} {
            0%, 100% { 
              box-shadow: 
                inset 0 0 0 3px ${config.baseColor}50,
                0 0 15px ${config.neonGlow};
            }
            50% { 
              box-shadow: 
                inset 0 0 0 4px ${config.neonColor}70,
                0 0 30px ${config.neonGlow};
            }
          }
        `}
      </style>
      <div
        className={`token-hub-${position} h-[40%] w-[40%] flex justify-center items-center absolute ${positionClass[position]}`}
        style={{
          boxShadow: effectOpacity > 0 ? `0 0 30px ${config.glowColor}` : 'none',
          transition: 'box-shadow 500ms ease-in-out',
        }}
      >
        <div
          className={`h-full w-full bg-gradient-to-br ${colors.outer} p-2 relative overflow-hidden`}
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, rgba(0,0,0,0.03) 0px, transparent 1px, transparent 10px, rgba(0,0,0,0.03) 11px), repeating-linear-gradient(0deg, rgba(0,0,0,0.03) 0px, transparent 1px, transparent 10px, rgba(0,0,0,0.03) 11px)`,
            animation: showEffect ? `borderPulse-${position} 2s ease-in-out infinite` : 'none',
          }}
        >
          <div className="absolute inset-0 opacity-40">
            <div
              className="w-full h-full"
              style={{
                backgroundImage: `linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px)`,
                backgroundSize: '40px 20px',
              }}
            ></div>
          </div>
          <div className="absolute top-0 left-[20%] w-1 h-12 bg-gradient-to-b from-white/60 to-transparent blur-[1px]"></div>
          <div className="absolute top-0 left-[45%] w-1 h-16 bg-gradient-to-b from-white/50 to-transparent blur-[1px]"></div>
          <div className="absolute top-0 left-[70%] w-1 h-10 bg-gradient-to-b from-white/55 to-transparent blur-[1px]"></div>
          <div className="absolute top-0 right-[15%] w-1 h-14 bg-gradient-to-b from-white/50 to-transparent blur-[1px]"></div>
          <div className="absolute top-3 left-3 w-6 h-6 bg-white/20 rotate-12 rounded-sm"></div>
          <div className="absolute bottom-3 right-3 w-8 h-8 bg-black/20 -rotate-6 rounded-full"></div>

          <div
            className="h-full w-full rounded-sm shadow-2xl relative border-4 border-black/40 overflow-hidden"
            style={{
              background: `linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(245,245,245,0.9) 50%, rgba(255,255,255,0.95) 100%)`,
            }}
          >
            {/* ===== CENTER GRAFFITI SHOWCASE - pointer-events: none to not interfere ===== */}
            {showEffect && (
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '45%',
                  height: '45%',
                  zIndex: 5,
                  pointerEvents: 'none', // Won't interfere with token clicks
                }}
              >
                {/* Spotlight background */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: '140%',
                    height: '140%',
                    background: `radial-gradient(ellipse, ${config.neonGlow} 0%, transparent 65%)`,
                    animation: `spotlight-${position} 0.4s ease-out forwards, spotlightPulse-${position} 2s ease-in-out 0.4s infinite`,
                    zIndex: 0,
                    pointerEvents: 'none',
                  }}
                />

                {/* 👑 CROWN - Top center */}
                <div
                  style={{
                    position: 'absolute',
                    top: '-2px',
                    left: '50%',
                    zIndex: 10,
                    opacity: 0,
                    animation: `crownDrop-${position} 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s forwards, crownFloat-${position} 2s ease-in-out 0.6s infinite`,
                    filter: `drop-shadow(0 0 6px ${config.neonGlow}) drop-shadow(0 2px 3px rgba(0,0,0,0.3))`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="28" height="22" viewBox="0 0 38 30" fill="none">
                    <path
                      d="M3 24L7 8L14 16L19 5L24 16L31 8L35 24H3Z"
                      fill={config.baseColor}
                      stroke="black"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <rect
                      x="3"
                      y="24"
                      width="32"
                      height="4"
                      rx="1"
                      fill={config.darkColor}
                      stroke="black"
                      strokeWidth="1"
                    />
                    <circle
                      cx="11"
                      cy="20"
                      r="2"
                      fill={config.neonColor}
                      stroke="black"
                      strokeWidth="0.5"
                    />
                    <circle
                      cx="19"
                      cy="20"
                      r="2"
                      fill={config.neonColor}
                      stroke="black"
                      strokeWidth="0.5"
                    />
                    <circle
                      cx="27"
                      cy="20"
                      r="2"
                      fill={config.neonColor}
                      stroke="black"
                      strokeWidth="0.5"
                    />
                    <circle cx="7" cy="8" r="2.5" fill={config.accentColor} />
                    <circle cx="19" cy="5" r="2.5" fill={config.accentColor} />
                    <circle cx="31" cy="8" r="2.5" fill={config.accentColor} />
                  </svg>
                </div>

                {/* 🎨 SPRAY CAN - Right side */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    right: '-8px',
                    zIndex: 10,
                    opacity: 0,
                    animation: `spraySlide-${position} 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s forwards, sprayShake-${position} 0.3s ease-in-out 0.8s infinite`,
                    filter: `drop-shadow(0 0 5px ${config.neonGlow}) drop-shadow(2px 2px 2px rgba(0,0,0,0.3))`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="18" height="28" viewBox="0 0 24 36" fill="none">
                    <rect
                      x="4"
                      y="10"
                      width="16"
                      height="24"
                      rx="3"
                      fill={config.darkColor}
                      stroke="black"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="6"
                      y="5"
                      width="12"
                      height="6"
                      rx="1.5"
                      fill={config.baseColor}
                      stroke="black"
                      strokeWidth="1"
                    />
                    <rect
                      x="9"
                      y="1"
                      width="6"
                      height="5"
                      rx="2"
                      fill={config.neonColor}
                      stroke="black"
                      strokeWidth="0.5"
                    />
                    <rect
                      x="6"
                      y="14"
                      width="4"
                      height="14"
                      rx="1"
                      fill={config.neonColor}
                      opacity="0.7"
                    />
                    <circle cx="12" cy="22" r="4" fill="white" opacity="0.4" />
                    <circle cx="12" cy="22" r="2" fill={config.baseColor} />
                  </svg>

                  {/* Spray mist */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '-6px',
                      left: '50%',
                      width: '14px',
                      height: '14px',
                      background: `radial-gradient(circle, ${config.neonColor} 0%, ${config.neonColor}50 40%, transparent 70%)`,
                      borderRadius: '50%',
                      animation: `sprayMist-${position} 0.5s ease-out 0.85s infinite`,
                      opacity: 0,
                      pointerEvents: 'none',
                    }}
                  />
                </div>

                {/* 🍔 BURGER - Left side */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '-8px',
                    zIndex: 10,
                    opacity: 0,
                    animation: `sneakerSlide-${position} 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.5s forwards, sneakerBounce-${position} 1.8s ease-in-out 1.1s infinite`,
                    filter: `drop-shadow(0 0 5px ${config.neonGlow}) drop-shadow(2px 2px 3px rgba(0,0,0,0.4))`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="32" height="28" viewBox="0 0 40 36" fill="none">
                    {/* Top bun */}
                    <path
                      d="M4 14 C4 6 12 2 20 2 C28 2 36 6 36 14 L4 14Z"
                      fill={config.baseColor}
                      stroke={config.darkColor}
                      strokeWidth="1.5"
                    />
                    {/* Sesame seeds */}
                    <ellipse cx="12" cy="8" rx="2" ry="1.2" fill={config.accentColor} />
                    <ellipse cx="20" cy="6" rx="2" ry="1.2" fill={config.accentColor} />
                    <ellipse cx="28" cy="8" rx="2" ry="1.2" fill={config.accentColor} />
                    <ellipse cx="16" cy="11" rx="1.5" ry="1" fill={config.accentColor} />
                    <ellipse cx="24" cy="10" rx="1.5" ry="1" fill={config.accentColor} />

                    {/* Lettuce - wavy */}
                    <path
                      d="M2 16 Q6 14 10 16 Q14 18 18 16 Q22 14 26 16 Q30 18 34 16 Q38 14 38 16 L38 18 Q34 20 30 18 Q26 16 22 18 Q18 20 14 18 Q10 16 6 18 Q2 20 2 18 Z"
                      fill={config.neonColor}
                      stroke={config.baseColor}
                      strokeWidth="0.5"
                    />

                    {/* Cheese - melted slice */}
                    <path
                      d="M3 18 L37 18 L38 22 L36 20 L34 24 L32 20 L30 22 L28 20 L26 24 L24 20 L22 22 L20 20 L18 24 L16 20 L14 22 L12 20 L10 24 L8 20 L6 22 L4 20 L2 22 Z"
                      fill={config.accentColor}
                      stroke={config.darkColor}
                      strokeWidth="0.5"
                    />

                    {/* Patty */}
                    <rect
                      x="3"
                      y="22"
                      width="34"
                      height="6"
                      rx="2"
                      fill={config.darkColor}
                      stroke="black"
                      strokeWidth="1"
                    />

                    {/* Bottom bun */}
                    <path
                      d="M4 28 L36 28 C36 32 32 34 20 34 C8 34 4 32 4 28Z"
                      fill={config.baseColor}
                      stroke={config.darkColor}
                      strokeWidth="1.5"
                    />
                  </svg>
                </div>
              </div>
            )}

            {/* Static decorative elements */}
            <div className="absolute top-[10%] left-[15%] w-16 h-16 rounded-full blur-md opacity-20 pointer-events-none">
              <div
                className={`w-full h-full rounded-full ${position === 'tl' ? 'bg-blue-500' : position === 'tr' ? 'bg-yellow-500' : position === 'bl' ? 'bg-red-500' : 'bg-green-500'}`}
              ></div>
            </div>
            <div className="absolute bottom-[20%] right-[20%] w-20 h-20 rounded-full blur-lg opacity-15 pointer-events-none">
              <div
                className={`w-full h-full rounded-full ${position === 'tl' ? 'bg-blue-400' : position === 'tr' ? 'bg-yellow-400' : position === 'bl' ? 'bg-red-400' : 'bg-green-400'}`}
              ></div>
            </div>
            <div className="absolute inset-0 opacity-30 pointer-events-none">
              {MAIN_SPLATTERS.map((splatter, i) => (
                <div
                  key={i}
                  className={`absolute rounded-full ${position === 'tl' ? 'bg-blue-600' : position === 'tr' ? 'bg-yellow-600' : position === 'bl' ? 'bg-red-600' : 'bg-green-600'}`}
                  style={{
                    width: `${splatter.w}px`,
                    height: `${splatter.h}px`,
                    top: `${splatter.top}%`,
                    left: `${splatter.left}%`,
                    opacity: splatter.opacity,
                  }}
                ></div>
              ))}
            </div>
            <div
              className="absolute inset-3 border-2 border-black/20 rounded-sm pointer-events-none"
              style={{ borderStyle: 'dashed' }}
            ></div>

            {/* Token positions - these need to be clickable */}
            {positions.map((pos, index) => (
              <div
                key={index}
                className={`h-[20%] token-start-${position}-${index + 1} w-[20%] absolute ${pos === 'tl' ? 'top-5 left-5' : pos === 'tr' ? 'top-5 right-5' : pos === 'bl' ? 'bottom-5 left-5' : 'bottom-5 right-5'}`}
                style={{ zIndex: 20 }}
              >
                <div
                  className={`w-full h-full bg-gradient-to-br ${colors.token} rounded-full ${colors.shadow} shadow-xl border-4 border-black relative overflow-hidden`}
                  style={{
                    boxShadow: isActiveHome
                      ? `0 0 0 3px ${colors.glow}, 0 0 15px ${config.neonGlow}, 4px 4px 0px rgba(0,0,0,0.3), 8px 8px 20px rgba(0,0,0,0.4)`
                      : `0 0 0 3px ${colors.glow}, 4px 4px 0px rgba(0,0,0,0.3), 8px 8px 20px rgba(0,0,0,0.4)`,
                    animationName: isActiveHome ? `graffitiPulse-${position}` : 'none',
                    animationDuration: '2s',
                    animationTimingFunction: 'ease-in-out',
                    animationIterationCount: 'infinite',
                    animationDelay: `${index * 0.15}s`,
                  }}
                >
                  <div
                    className="absolute inset-0 rounded-full opacity-40 pointer-events-none"
                    style={{
                      background: `linear-gradient(135deg, rgba(255,255,255,0.8) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.3) 100%)`,
                    }}
                  ></div>
                  <div className="absolute inset-0 rounded-full opacity-20 pointer-events-none">
                    {TOKEN_SPLATTERS.map((splatter, i) => (
                      <div
                        key={i}
                        className="absolute bg-white rounded-full"
                        style={{
                          width: `${splatter.w}px`,
                          height: `${splatter.h}px`,
                          top: `${splatter.top}%`,
                          left: `${splatter.left}%`,
                          opacity: splatter.opacity,
                        }}
                      ></div>
                    ))}
                  </div>
                  <div
                    className="absolute inset-[15%] rounded-full border-2 border-white/60 pointer-events-none"
                    style={{ boxShadow: `inset 0 0 15px ${colors.glow}` }}
                  ></div>
                  <div
                    className="absolute inset-0 flex items-center justify-center text-white text-xl font-black opacity-80 pointer-events-none"
                    style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}
                  >
                    ★
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export const GraffitiTheme = React.memo(GraffitiThemeComponent)
