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

// Pre-computed static positions for floating ghosts and bats
const GHOST_BAT_POSITIONS = [
  { top: 15, left: 22, emoji: '👻' },
  { top: 38, left: 75, emoji: '🦇' },
  { top: 62, left: 35, emoji: '👻' },
  { top: 85, left: 68, emoji: '🦇' },
  { top: 28, left: 48, emoji: '👻' },
  { top: 52, left: 88, emoji: '🦇' },
  { top: 78, left: 15, emoji: '👻' },
  { top: 42, left: 55, emoji: '🦇' },
]

// Pre-computed static positions for bones and skulls
const BONES_POSITIONS = [
  { top: 18, left: 28, rotation: 45, emoji: '💀' },
  { top: 42, left: 72, rotation: 120, emoji: '🦴' },
  { top: 65, left: 38, rotation: 200, emoji: '☠️' },
  { top: 82, left: 58, rotation: 80, emoji: '💀' },
  { top: 35, left: 85, rotation: 280, emoji: '🦴' },
  { top: 55, left: 15, rotation: 160, emoji: '☠️' },
]

// Floating ghost spirits for the center showcase
const SPIRIT_WISPS = Array.from({ length: 8 }, (_, i) => ({
  angle: i * 45,
  distance: 20 + (i % 2) * 10,
  size: 6 + (i % 3) * 2,
  delay: i * 0.1,
}))

const HalloweenThemeComponent: React.FC<LudoHomeThemeProps> = ({ position, positionClass }) => {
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
      baseColor: '#7c3aed', // Purple
      darkColor: '#581c87',
      glowColor: 'rgba(124, 58, 237, 0.7)',
      neonColor: '#a78bfa',
      accentColor: '#c4b5fd',
      spiritColor: 'rgba(167, 139, 250, 0.6)',
    },
    tr: {
      baseColor: '#f97316', // Orange (pumpkin)
      darkColor: '#c2410c',
      glowColor: 'rgba(249, 115, 22, 0.7)',
      neonColor: '#fb923c',
      accentColor: '#fdba74',
      spiritColor: 'rgba(251, 146, 60, 0.6)',
    },
    bl: {
      baseColor: '#dc2626', // Blood red
      darkColor: '#7f1d1d',
      glowColor: 'rgba(220, 38, 38, 0.7)',
      neonColor: '#f87171',
      accentColor: '#fca5a5',
      spiritColor: 'rgba(248, 113, 113, 0.6)',
    },
    br: {
      baseColor: '#22c55e', // Zombie green
      darkColor: '#14532d',
      glowColor: 'rgba(34, 197, 94, 0.7)',
      neonColor: '#4ade80',
      accentColor: '#86efac',
      spiritColor: 'rgba(134, 239, 172, 0.6)',
    },
  }

  const config = colorConfig[position]

  return (
    <>
      <style>
        {`
          /* ===== HALLOWEEN SPOOKTACULAR ANIMATIONS ===== */
          
          /* Eerie token pulse with ghostly glow */
          @keyframes hauntedPulse-${position} {
            0%, 100% { 
              box-shadow: 0 0 15px ${config.glowColor}, 0 0 0 3px ${config.neonColor}40, 0 0 30px ${config.spiritColor};
              transform: scale(1);
            }
            50% { 
              box-shadow: 0 0 25px ${config.glowColor}, 0 0 0 5px ${config.neonColor}60, 0 0 50px ${config.spiritColor}, 0 0 80px ${config.darkColor}40;
              transform: scale(1.03);
            }
          }
          
          /* Main ghost floats down with supernatural wobble */
          @keyframes ghostDescend-${position} {
            0% { 
              transform: translateX(-50%) translateY(-50px) scale(0) rotate(-30deg);
              opacity: 0;
              filter: blur(8px);
            }
            50% { 
              transform: translateX(-50%) translateY(8px) scale(1.2) rotate(10deg);
              opacity: 0.9;
              filter: blur(0px);
            }
            70% { 
              transform: translateX(-50%) translateY(-5px) scale(0.9) rotate(-5deg);
            }
            100% { 
              transform: translateX(-50%) translateY(0) scale(1) rotate(0deg);
              opacity: 1;
              filter: blur(0px);
            }
          }
          
          @keyframes ghostFloat-${position} {
            0%, 100% { 
              transform: translateX(-50%) translateY(0) rotate(-3deg);
            }
            25% {
              transform: translateX(-48%) translateY(-5px) rotate(2deg);
            }
            50% { 
              transform: translateX(-50%) translateY(-8px) rotate(-2deg);
            }
            75% {
              transform: translateX(-52%) translateY(-3px) rotate(3deg);
            }
          }
          
          /* Pumpkin bounces up from below */
          @keyframes pumpkinRise-${position} {
            0% { 
              transform: translateX(-50%) translateY(40px) scale(0) rotate(20deg);
              opacity: 0;
            }
            60% { 
              transform: translateX(-50%) translateY(-10px) scale(1.15) rotate(-10deg);
              opacity: 1;
            }
            80% { 
              transform: translateX(-50%) translateY(5px) scale(0.95) rotate(5deg);
            }
            100% { 
              transform: translateX(-50%) translateY(0) scale(1) rotate(0deg);
              opacity: 1;
            }
          }
          
          @keyframes pumpkinGlow-${position} {
            0%, 100% { 
              transform: translateX(-50%) translateY(0);
              filter: drop-shadow(0 0 8px ${config.glowColor}) drop-shadow(0 3px 4px rgba(0,0,0,0.4));
            }
            50% { 
              transform: translateX(-50%) translateY(-3px);
              filter: drop-shadow(0 0 15px ${config.glowColor}) drop-shadow(0 0 25px rgba(255, 150, 0, 0.5)) drop-shadow(0 3px 4px rgba(0,0,0,0.4));
            }
          }
          
          /* Bat swoops in from side */
          @keyframes batSwoop-${position} {
            0% { 
              transform: translateY(-50%) translateX(${position === 'tl' || position === 'bl' ? '-50px' : '50px'}) rotate(${position === 'tl' || position === 'bl' ? '-45deg' : '45deg'}) scale(0);
              opacity: 0;
            }
            40% {
              transform: translateY(-60%) translateX(${position === 'tl' || position === 'bl' ? '10px' : '-10px'}) rotate(${position === 'tl' || position === 'bl' ? '15deg' : '-15deg'}) scale(1.2);
              opacity: 1;
            }
            70% { 
              transform: translateY(-40%) translateX(${position === 'tl' || position === 'bl' ? '-5px' : '5px'}) rotate(${position === 'tl' || position === 'bl' ? '-10deg' : '10deg'}) scale(0.9);
            }
            100% { 
              transform: translateY(-50%) translateX(0) rotate(0deg) scale(1);
              opacity: 1;
            }
          }
          
          @keyframes batFlap-${position} {
            0%, 100% { 
              transform: translateY(-50%) rotate(0deg) scaleY(1);
            }
            25% { 
              transform: translateY(-52%) rotate(-3deg) scaleY(0.9);
            }
            50% { 
              transform: translateY(-48%) rotate(3deg) scaleY(1.1);
            }
            75% { 
              transform: translateY(-50%) rotate(-2deg) scaleY(0.95);
            }
          }
          
          /* Spirit wisps orbiting */
          @keyframes spiritOrbit-${position} {
            0% { 
              transform: translate(-50%, -50%) rotate(0deg) translateX(var(--orbit-radius)) scale(0.5);
              opacity: 0;
            }
            50% { 
              opacity: 0.8;
              transform: translate(-50%, -50%) rotate(180deg) translateX(var(--orbit-radius)) scale(1);
            }
            100% { 
              transform: translate(-50%, -50%) rotate(360deg) translateX(var(--orbit-radius)) scale(0.5);
              opacity: 0.4;
            }
          }
          
          /* Spooky mist swirling */
          @keyframes mistSwirl-${position} {
            0% { 
              transform: translate(-50%, -50%) scale(0) rotate(0deg);
              opacity: 0;
            }
            100% { 
              transform: translate(-50%, -50%) scale(1) rotate(0deg);
              opacity: 1;
            }
          }
          
          @keyframes mistPulse-${position} {
            0%, 100% { 
              opacity: 0.25;
              transform: translate(-50%, -50%) scale(1) rotate(0deg);
            }
            50% { 
              opacity: 0.4;
              transform: translate(-50%, -50%) scale(1.1) rotate(10deg);
            }
          }
          
          /* Ghostly eyes blinking */
          @keyframes eyesBlink-${position} {
            0%, 45%, 55%, 100% { 
              transform: scaleY(1);
            }
            50% { 
              transform: scaleY(0.1);
            }
          }
          
          /* Candle flame flicker */
          @keyframes flameFlicker-${position} {
            0%, 100% { 
              transform: scaleY(1) scaleX(1) translateY(0);
              opacity: 1;
            }
            25% { 
              transform: scaleY(1.1) scaleX(0.9) translateY(-1px);
              opacity: 0.9;
            }
            50% { 
              transform: scaleY(0.9) scaleX(1.1) translateY(1px);
              opacity: 1;
            }
            75% { 
              transform: scaleY(1.05) scaleX(0.95) translateY(-0.5px);
              opacity: 0.95;
            }
          }
          
          /* Border haunted glow */
          @keyframes hauntedBorder-${position} {
            0%, 100% { 
              box-shadow: 
                inset 0 0 0 3px ${config.darkColor}50,
                0 0 20px ${config.spiritColor};
            }
            50% { 
              box-shadow: 
                inset 0 0 0 4px ${config.neonColor}70,
                0 0 40px ${config.spiritColor},
                0 0 60px ${config.glowColor};
            }
          }
          
          /* Skull shake */
          @keyframes skullShake-${position} {
            0%, 100% { 
              transform: translateY(-50%) rotate(0deg);
            }
            10% { 
              transform: translateY(-50%) rotate(-15deg);
            }
            20% { 
              transform: translateY(-50%) rotate(15deg);
            }
            30% { 
              transform: translateY(-50%) rotate(-10deg);
            }
            40% { 
              transform: translateY(-50%) rotate(10deg);
            }
            50% { 
              transform: translateY(-50%) rotate(0deg);
            }
          }
          
          @keyframes skullIdle-${position} {
            0%, 100% { 
              transform: translateY(-50%) rotate(0deg);
            }
            50% { 
              transform: translateY(-52%) rotate(3deg);
            }
          }
          
          /* Spider web spin */
          @keyframes webSpin-${position} {
            0% { 
              transform: scale(0) rotate(-180deg);
              opacity: 0;
            }
            100% { 
              transform: scale(1) rotate(0deg);
              opacity: 0.3;
            }
          }
        `}
      </style>
      <div
        className={`token-hub-${position} h-[40%] w-[40%] flex justify-center items-center absolute ${positionClass[position]}`}
        style={{
          boxShadow: effectOpacity > 0 ? `0 0 40px ${config.spiritColor}` : 'none',
          transition: 'box-shadow 500ms ease-in-out',
        }}
      >
        <div
          className={`h-full w-full p-2 relative overflow-hidden rounded-lg`}
          style={{
            background:
              position === 'tl'
                ? 'linear-gradient(135deg, #581c87 0%, #7c3aed 50%, #6b21a8 100%)'
                : position === 'tr'
                  ? 'linear-gradient(135deg, #c2410c 0%, #f97316 50%, #ea580c 100%)'
                  : position === 'bl'
                    ? 'linear-gradient(135deg, #7f1d1d 0%, #dc2626 50%, #991b1b 100%)'
                    : 'linear-gradient(135deg, #14532d 0%, #22c55e 50%, #166534 100%)',
            boxShadow: '0 0 30px rgba(0, 0, 0, 0.8)',
            animation: showEffect ? `hauntedBorder-${position} 2s ease-in-out infinite` : 'none',
          }}
        >
          {/* Spooky mist/fog effect */}
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <div
              className="absolute top-0 left-0 w-full h-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.4) 0%, transparent 50%)',
              }}
            ></div>
          </div>

          {/* Cobweb corners */}
          <div className="absolute top-0 left-0 w-12 h-12 opacity-40 pointer-events-none">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gray-300 pointer-events-none"></div>
            <div className="absolute top-0 left-0 w-[1px] h-full bg-gray-300 pointer-events-none"></div>
            <div
              className="absolute top-0 left-0 w-full h-full border-l border-t border-gray-300 pointer-events-none"
              style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
            ></div>
            <div className="absolute top-1 left-1 text-xs pointer-events-none">🕷️</div>
          </div>
          <div className="absolute bottom-0 right-0 w-12 h-12 opacity-40 rotate-180 pointer-events-none">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gray-300 pointer-events-none"></div>
            <div className="absolute top-0 left-0 w-[1px] h-full bg-gray-300 pointer-events-none"></div>
            <div
              className="absolute top-0 left-0 w-full h-full border-l border-t border-gray-300 pointer-events-none"
              style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
            ></div>
            <div className="absolute top-1 left-1 text-xs pointer-events-none">🕷️</div>
          </div>

          {/* Floating ghosts and bats */}
          <div className="absolute inset-0 opacity-30 pointer-events-none">
            {GHOST_BAT_POSITIONS.map((item, i) => (
              <div
                key={i}
                className="absolute text-xs pointer-events-none"
                style={{
                  top: `${item.top}%`,
                  left: `${item.left}%`,
                }}
              >
                {item.emoji}
              </div>
            ))}
          </div>

          {/* Blood/slime drips from top */}
          <div
            className="absolute top-0 left-[20%] w-1 h-8 bg-gradient-to-b opacity-50 pointer-events-none"
            style={{
              background:
                position === 'bl'
                  ? 'linear-gradient(to bottom, #dc2626, transparent)'
                  : 'linear-gradient(to bottom, #22c55e, transparent)',
            }}
          ></div>
          <div
            className="absolute top-0 left-[50%] w-1 h-6 bg-gradient-to-b opacity-50 pointer-events-none"
            style={{
              background:
                position === 'bl'
                  ? 'linear-gradient(to bottom, #dc2626, transparent)'
                  : 'linear-gradient(to bottom, #22c55e, transparent)',
            }}
          ></div>
          <div
            className="absolute top-0 left-[75%] w-1 h-10 bg-gradient-to-b opacity-50 pointer-events-none"
            style={{
              background:
                position === 'bl'
                  ? 'linear-gradient(to bottom, #dc2626, transparent)'
                  : 'linear-gradient(to bottom, #22c55e, transparent)',
            }}
          ></div>

          {/* Main playing area with dark spooky background */}
          <div
            className="h-full w-full rounded-lg shadow-2xl relative border-4 overflow-hidden"
            style={{
              borderColor:
                position === 'tl'
                  ? '#7c3aed'
                  : position === 'tr'
                    ? '#f97316'
                    : position === 'bl'
                      ? '#dc2626'
                      : '#22c55e',
              background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)',
            }}
          >
            {/* Creepy fog texture */}
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage: `
                  radial-gradient(ellipse 60px 40px at 15% 20%, rgba(139, 92, 246, 0.6) 0%, transparent 100%),
                  radial-gradient(ellipse 50px 35px at 85% 30%, rgba(249, 115, 22, 0.6) 0%, transparent 100%),
                  radial-gradient(ellipse 55px 45px at 30% 75%, rgba(34, 197, 94, 0.6) 0%, transparent 100%),
                  radial-gradient(ellipse 45px 50px at 70% 70%, rgba(220, 38, 38, 0.6) 0%, transparent 100%)
                `,
              }}
            ></div>

            {/* Scattered bones and skulls */}
            <div className="absolute inset-0 opacity-25 pointer-events-none">
              {BONES_POSITIONS.map((item, i) => (
                <div
                  key={i}
                  className="absolute text-sm pointer-events-none"
                  style={{
                    top: `${item.top}%`,
                    left: `${item.left}%`,
                    transform: `rotate(${item.rotation}deg)`,
                  }}
                >
                  {item.emoji}
                </div>
              ))}
            </div>

            {/* ===== HALLOWEEN SHOWCASE - Current Player Indicator ===== */}
            {showEffect && (
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '50%',
                  height: '50%',
                  zIndex: 5,
                  pointerEvents: 'none',
                }}
              >
                {/* Spooky mist background */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: '160%',
                    height: '160%',
                    background: `radial-gradient(ellipse, ${config.spiritColor} 0%, ${config.glowColor}40 50%, transparent 70%)`,
                    animation: `mistSwirl-${position} 0.5s ease-out forwards, mistPulse-${position} 3s ease-in-out 0.5s infinite`,
                    zIndex: 0,
                    pointerEvents: 'none',
                  }}
                />

                {/* Orbiting spirit wisps */}
                {SPIRIT_WISPS.map((wisp, i) => (
                  <div
                    key={`wisp-${i}`}
                    style={
                      {
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        width: `${wisp.size}px`,
                        height: `${wisp.size}px`,
                        background: `radial-gradient(circle, ${config.neonColor} 0%, ${config.spiritColor} 50%, transparent 70%)`,
                        borderRadius: '50%',
                        animation: `spiritOrbit-${position} ${3 + (i % 2)}s linear ${wisp.delay}s infinite`,
                        // @ts-ignore - CSS custom properties
                        '--orbit-radius': `${wisp.distance}px`,
                        zIndex: 1,
                        pointerEvents: 'none',
                      } as React.CSSProperties
                    }
                  />
                ))}

                {/* 👻 MAIN GHOST - Top center */}
                <div
                  style={{
                    position: 'absolute',
                    top: '-10px',
                    left: '50%',
                    zIndex: 10,
                    opacity: 0,
                    animation: `ghostDescend-${position} 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s forwards, ghostFloat-${position} 3s ease-in-out 0.8s infinite`,
                    filter: `drop-shadow(0 0 10px ${config.spiritColor}) drop-shadow(0 3px 6px rgba(0,0,0,0.5))`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="36" height="42" viewBox="0 0 48 56" fill="none">
                    {/* Ghost body */}
                    <path
                      d="M8 28 C8 12 18 4 24 4 C30 4 40 12 40 28 L40 48 L35 42 L30 48 L24 42 L18 48 L13 42 L8 48 Z"
                      fill="white"
                      stroke={config.baseColor}
                      strokeWidth="2"
                      opacity="0.95"
                    />
                    {/* Ghost gradient overlay */}
                    <defs>
                      <linearGradient
                        id={`ghostGrad-${position}`}
                        x1="0%"
                        y1="0%"
                        x2="0%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor="white" stopOpacity="1" />
                        <stop offset="100%" stopColor={config.accentColor} stopOpacity="0.6" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M10 28 C10 14 18 6 24 6 C30 6 38 14 38 28 L38 46 L34 41 L29 46 L24 41 L19 46 L14 41 L10 46 Z"
                      fill={`url(#ghostGrad-${position})`}
                    />
                    {/* Ghost eyes - with blinking animation */}
                    <g
                      style={{
                        animation: `eyesBlink-${position} 4s ease-in-out infinite`,
                        transformOrigin: 'center',
                      }}
                    >
                      <ellipse cx="18" cy="22" rx="4" ry="5" fill="#1a1a1a" />
                      <ellipse cx="30" cy="22" rx="4" ry="5" fill="#1a1a1a" />
                      {/* Eye shine */}
                      <circle cx="16" cy="20" r="1.5" fill="white" />
                      <circle cx="28" cy="20" r="1.5" fill="white" />
                    </g>
                    {/* Spooky mouth */}
                    <ellipse cx="24" cy="32" rx="5" ry="3" fill="#1a1a1a" />
                    {/* Cheek blush */}
                    <circle cx="14" cy="26" r="3" fill={config.neonColor} opacity="0.3" />
                    <circle cx="34" cy="26" r="3" fill={config.neonColor} opacity="0.3" />
                  </svg>
                </div>

                {/* 🎃 JACK-O-LANTERN - Bottom center */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '-8px',
                    left: '50%',
                    zIndex: 10,
                    opacity: 0,
                    animation: `pumpkinRise-${position} 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.35s forwards, pumpkinGlow-${position} 2s ease-in-out 1.05s infinite`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="34" height="32" viewBox="0 0 44 42" fill="none">
                    {/* Pumpkin stem */}
                    <rect
                      x="19"
                      y="0"
                      width="6"
                      height="8"
                      rx="2"
                      fill="#22c55e"
                      stroke="#15803d"
                      strokeWidth="1"
                    />
                    {/* Vine curl */}
                    <path
                      d="M25 4 Q30 2 32 6 Q34 10 30 12"
                      stroke="#22c55e"
                      strokeWidth="2"
                      fill="none"
                      strokeLinecap="round"
                    />
                    {/* Pumpkin body */}
                    <ellipse
                      cx="22"
                      cy="26"
                      rx="20"
                      ry="14"
                      fill="#f97316"
                      stroke="#c2410c"
                      strokeWidth="2"
                    />
                    {/* Pumpkin ridges */}
                    <path d="M22 12 Q22 26 22 40" stroke="#ea580c" strokeWidth="2" opacity="0.5" />
                    <path
                      d="M10 14 Q10 26 10 38"
                      stroke="#ea580c"
                      strokeWidth="1.5"
                      opacity="0.4"
                    />
                    <path
                      d="M34 14 Q34 26 34 38"
                      stroke="#ea580c"
                      strokeWidth="1.5"
                      opacity="0.4"
                    />
                    {/* Carved triangle eyes - glowing */}
                    <path
                      d="M12 22 L17 28 L7 28 Z"
                      fill="#fbbf24"
                      stroke="#f59e0b"
                      strokeWidth="1"
                    />
                    <path
                      d="M32 22 L37 28 L27 28 Z"
                      fill="#fbbf24"
                      stroke="#f59e0b"
                      strokeWidth="1"
                    />
                    {/* Carved nose */}
                    <path
                      d="M22 26 L25 32 L19 32 Z"
                      fill="#fbbf24"
                      stroke="#f59e0b"
                      strokeWidth="0.5"
                    />
                    {/* Carved scary smile */}
                    <path
                      d="M10 34 L14 32 L18 36 L22 32 L26 36 L30 32 L34 34"
                      stroke="#fbbf24"
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Inner glow effect */}
                    <ellipse cx="22" cy="28" rx="10" ry="6" fill="#fbbf24" opacity="0.3" />
                    {/* Candle flame inside - with flicker */}
                    <g
                      style={{
                        animation: `flameFlicker-${position} 0.5s ease-in-out infinite`,
                        transformOrigin: 'center bottom',
                      }}
                    >
                      <ellipse cx="22" cy="27" rx="3" ry="4" fill="#fde047" opacity="0.8" />
                      <ellipse cx="22" cy="28" rx="1.5" ry="2" fill="white" opacity="0.6" />
                    </g>
                  </svg>
                </div>

                {/* 🦇 BAT - Side */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    [position === 'tl' || position === 'bl' ? 'left' : 'right']: '-12px',
                    zIndex: 10,
                    opacity: 0,
                    animation: `batSwoop-${position} 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.55s forwards, batFlap-${position} 0.4s ease-in-out 1.15s infinite`,
                    filter: `drop-shadow(0 0 6px ${config.spiritColor}) drop-shadow(2px 2px 4px rgba(0,0,0,0.5))`,
                    pointerEvents: 'none',
                    transform: position === 'tl' || position === 'bl' ? 'scaleX(-1)' : 'scaleX(1)',
                  }}
                >
                  <svg width="32" height="24" viewBox="0 0 40 30" fill="none">
                    {/* Bat body */}
                    <ellipse cx="20" cy="15" rx="6" ry="8" fill="#1a1a1a" />
                    {/* Left wing */}
                    <path
                      d="M14 15 Q8 8 2 4 Q4 10 2 15 Q4 12 8 15 Q4 18 2 22 Q8 18 14 15"
                      fill="#2d2d2d"
                      stroke="#1a1a1a"
                      strokeWidth="1"
                    />
                    {/* Right wing */}
                    <path
                      d="M26 15 Q32 8 38 4 Q36 10 38 15 Q36 12 32 15 Q36 18 38 22 Q32 18 26 15"
                      fill="#2d2d2d"
                      stroke="#1a1a1a"
                      strokeWidth="1"
                    />
                    {/* Bat ears */}
                    <path d="M16 8 L18 4 L20 8" fill="#1a1a1a" />
                    <path d="M20 8 L22 4 L24 8" fill="#1a1a1a" />
                    {/* Bat eyes - glowing */}
                    <circle cx="17" cy="12" r="2" fill={config.neonColor} />
                    <circle cx="23" cy="12" r="2" fill={config.neonColor} />
                    <circle cx="17" cy="12" r="1" fill="white" />
                    <circle cx="23" cy="12" r="1" fill="white" />
                    {/* Fangs */}
                    <path d="M18 18 L19 22 L20 18" fill="white" />
                    <path d="M20 18 L21 22 L22 18" fill="white" />
                  </svg>
                </div>

                {/* 💀 SKULL - Opposite side */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    [position === 'tl' || position === 'bl' ? 'right' : 'left']: '-10px',
                    zIndex: 10,
                    opacity: 0,
                    animation: `skullShake-${position} 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) 0.7s forwards, skullIdle-${position} 2s ease-in-out 1.5s infinite`,
                    filter: `drop-shadow(0 0 5px rgba(255,255,255,0.4)) drop-shadow(2px 2px 3px rgba(0,0,0,0.5))`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="24" height="28" viewBox="0 0 32 38" fill="none">
                    {/* Skull */}
                    <ellipse
                      cx="16"
                      cy="14"
                      rx="14"
                      ry="12"
                      fill="white"
                      stroke="#e5e5e5"
                      strokeWidth="1"
                    />
                    {/* Eye sockets */}
                    <ellipse cx="10" cy="12" rx="4" ry="5" fill="#1a1a1a" />
                    <ellipse cx="22" cy="12" rx="4" ry="5" fill="#1a1a1a" />
                    {/* Eye glow */}
                    <circle cx="10" cy="12" r="2" fill={config.neonColor} opacity="0.7" />
                    <circle cx="22" cy="12" r="2" fill={config.neonColor} opacity="0.7" />
                    {/* Nose hole */}
                    <path d="M16 16 L18 22 L14 22 Z" fill="#1a1a1a" />
                    {/* Teeth */}
                    <rect
                      x="8"
                      y="24"
                      width="16"
                      height="6"
                      rx="1"
                      fill="white"
                      stroke="#e5e5e5"
                      strokeWidth="0.5"
                    />
                    <path d="M10 24 L10 30" stroke="#d4d4d4" strokeWidth="0.5" />
                    <path d="M14 24 L14 30" stroke="#d4d4d4" strokeWidth="0.5" />
                    <path d="M18 24 L18 30" stroke="#d4d4d4" strokeWidth="0.5" />
                    <path d="M22 24 L22 30" stroke="#d4d4d4" strokeWidth="0.5" />
                    {/* Jaw */}
                    <path
                      d="M6 26 Q8 32 16 34 Q24 32 26 26"
                      fill="none"
                      stroke="#e5e5e5"
                      strokeWidth="1"
                    />
                    {/* Crack details */}
                    <path d="M12 4 L14 8 L12 10" stroke="#d4d4d4" strokeWidth="0.5" fill="none" />
                    <path d="M20 6 L22 9" stroke="#d4d4d4" strokeWidth="0.5" fill="none" />
                  </svg>
                </div>

                {/* Animated spider web that appears */}
                {showEffect && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: '80%',
                      height: '80%',
                      animation: `webSpin-${position} 0.8s ease-out 0.2s forwards`,
                      opacity: 0,
                      pointerEvents: 'none',
                    }}
                  >
                    <svg
                      viewBox="0 0 100 100"
                      fill="none"
                      style={{ width: '100%', height: '100%' }}
                    >
                      {/* Web lines */}
                      <line
                        x1="50"
                        y1="0"
                        x2="50"
                        y2="100"
                        stroke={config.accentColor}
                        strokeWidth="0.5"
                        opacity="0.3"
                      />
                      <line
                        x1="0"
                        y1="50"
                        x2="100"
                        y2="50"
                        stroke={config.accentColor}
                        strokeWidth="0.5"
                        opacity="0.3"
                      />
                      <line
                        x1="15"
                        y1="15"
                        x2="85"
                        y2="85"
                        stroke={config.accentColor}
                        strokeWidth="0.5"
                        opacity="0.3"
                      />
                      <line
                        x1="85"
                        y1="15"
                        x2="15"
                        y2="85"
                        stroke={config.accentColor}
                        strokeWidth="0.5"
                        opacity="0.3"
                      />
                      {/* Web rings */}
                      <circle
                        cx="50"
                        cy="50"
                        r="15"
                        fill="none"
                        stroke={config.accentColor}
                        strokeWidth="0.5"
                        opacity="0.2"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="30"
                        fill="none"
                        stroke={config.accentColor}
                        strokeWidth="0.5"
                        opacity="0.2"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        stroke={config.accentColor}
                        strokeWidth="0.5"
                        opacity="0.2"
                      />
                    </svg>
                  </div>
                )}
              </div>
            )}

            {/* Token positions with spooky style */}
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
                  className="w-full h-full rounded-full shadow-xl border-4 relative overflow-hidden"
                  style={{
                    background:
                      position === 'tl'
                        ? 'linear-gradient(135deg, #581c87 0%, #7c3aed 50%, #a78bfa 100%)'
                        : position === 'tr'
                          ? 'linear-gradient(135deg, #c2410c 0%, #f97316 50%, #fb923c 100%)'
                          : position === 'bl'
                            ? 'linear-gradient(135deg, #7f1d1d 0%, #dc2626 50%, #f87171 100%)'
                            : 'linear-gradient(135deg, #14532d 0%, #22c55e 50%, #86efac 100%)',
                    borderColor: '#000000',
                    boxShadow: isActiveHome
                      ? `0 0 15px ${config.glowColor}, 0 0 30px ${config.spiritColor}`
                      : `0 0 15px ${
                          position === 'tl'
                            ? 'rgba(124, 58, 237, 0.6)'
                            : position === 'tr'
                              ? 'rgba(249, 115, 22, 0.6)'
                              : position === 'bl'
                                ? 'rgba(220, 38, 38, 0.6)'
                                : 'rgba(34, 197, 94, 0.6)'
                        }`,
                    animationName: isActiveHome ? `hauntedPulse-${position}` : 'none',
                    animationDuration: '2s',
                    animationTimingFunction: 'ease-in-out',
                    animationIterationCount: 'infinite',
                    animationDelay: `${index * 0.15}s`,
                  }}
                >
                  {/* Eerie glow */}
                  <div
                    className="absolute inset-0 rounded-full opacity-40 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6) 0%, transparent 60%)',
                    }}
                  ></div>

                  {/* Dark shadowy pattern */}
                  <div
                    className="absolute inset-[30%] rounded-full opacity-30 pointer-events-none"
                    style={{
                      background: 'radial-gradient(circle, rgba(0,0,0,0.8) 0%, transparent 70%)',
                    }}
                  ></div>

                  {/* Spooky emoji in center */}
                  <div className="absolute inset-0 flex items-center justify-center text-2xl pointer-events-none">
                    {position === 'tl'
                      ? '🔮'
                      : position === 'tr'
                        ? '🎃'
                        : position === 'bl'
                          ? '🦇'
                          : '🧟'}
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

export const HalloweenTheme = React.memo(HalloweenThemeComponent)
