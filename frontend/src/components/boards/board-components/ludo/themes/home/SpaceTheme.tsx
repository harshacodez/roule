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

// Pre-computed static star positions for outer twinkling field
const OUTER_STARS = [
  { w: 2.5, h: 2.5, top: 5, left: 12, opacity: 0.6 },
  { w: 1.5, h: 1.5, top: 18, left: 78, opacity: 0.8 },
  { w: 2.0, h: 2.0, top: 32, left: 25, opacity: 0.5 },
  { w: 1.8, h: 1.8, top: 48, left: 85, opacity: 0.7 },
  { w: 2.2, h: 2.2, top: 62, left: 15, opacity: 0.6 },
  { w: 1.2, h: 1.2, top: 75, left: 65, opacity: 0.9 },
  { w: 2.8, h: 2.8, top: 88, left: 45, opacity: 0.5 },
  { w: 1.5, h: 1.5, top: 12, left: 55, opacity: 0.8 },
  { w: 2.0, h: 2.0, top: 28, left: 92, opacity: 0.6 },
  { w: 1.8, h: 1.8, top: 42, left: 35, opacity: 0.7 },
  { w: 2.5, h: 2.5, top: 58, left: 72, opacity: 0.5 },
  { w: 1.2, h: 1.2, top: 72, left: 8, opacity: 0.9 },
  { w: 2.2, h: 2.2, top: 85, left: 88, opacity: 0.6 },
  { w: 1.5, h: 1.5, top: 22, left: 42, opacity: 0.8 },
  { w: 2.0, h: 2.0, top: 38, left: 68, opacity: 0.5 },
  { w: 1.8, h: 1.8, top: 52, left: 5, opacity: 0.7 },
  { w: 2.5, h: 2.5, top: 68, left: 52, opacity: 0.6 },
  { w: 1.2, h: 1.2, top: 82, left: 28, opacity: 0.9 },
  { w: 2.2, h: 2.2, top: 95, left: 72, opacity: 0.5 },
  { w: 1.5, h: 1.5, top: 8, left: 88, opacity: 0.8 },
  { w: 2.0, h: 2.0, top: 35, left: 15, opacity: 0.6 },
  { w: 1.8, h: 1.8, top: 55, left: 48, opacity: 0.7 },
  { w: 2.5, h: 2.5, top: 78, left: 82, opacity: 0.5 },
  { w: 1.2, h: 1.2, top: 92, left: 18, opacity: 0.9 },
  { w: 2.2, h: 2.2, top: 15, left: 32, opacity: 0.6 },
  { w: 1.5, h: 1.5, top: 45, left: 95, opacity: 0.8 },
  { w: 2.0, h: 2.0, top: 65, left: 38, opacity: 0.5 },
  { w: 1.8, h: 1.8, top: 88, left: 58, opacity: 0.7 },
  { w: 2.5, h: 2.5, top: 25, left: 75, opacity: 0.6 },
  { w: 1.2, h: 1.2, top: 48, left: 22, opacity: 0.9 },
]

// Pre-computed static dust particle positions
const DUST_PARTICLES = [
  { w: 2.5, h: 2.5, top: 12, left: 18 },
  { w: 1.8, h: 1.8, top: 28, left: 72 },
  { w: 2.2, h: 2.2, top: 45, left: 35 },
  { w: 1.5, h: 1.5, top: 62, left: 85 },
  { w: 2.8, h: 2.8, top: 78, left: 48 },
  { w: 2.0, h: 2.0, top: 35, left: 92 },
  { w: 1.5, h: 1.5, top: 55, left: 15 },
  { w: 2.2, h: 2.2, top: 72, left: 65 },
  { w: 1.8, h: 1.8, top: 88, left: 28 },
  { w: 2.5, h: 2.5, top: 22, left: 55 },
  { w: 1.2, h: 1.2, top: 48, left: 78 },
  { w: 2.0, h: 2.0, top: 65, left: 42 },
  { w: 1.5, h: 1.5, top: 82, left: 88 },
  { w: 2.2, h: 2.2, top: 38, left: 8 },
  { w: 1.8, h: 1.8, top: 58, left: 52 },
]

// Pre-computed static star positions for inner field
const INNER_STARS = [
  { w: 2.0, h: 2.0, top: 15, left: 22, opacity: 0.6 },
  { w: 1.5, h: 1.5, top: 32, left: 68, opacity: 0.8 },
  { w: 2.2, h: 2.2, top: 48, left: 35, opacity: 0.5 },
  { w: 1.8, h: 1.8, top: 65, left: 78, opacity: 0.7 },
  { w: 2.5, h: 2.5, top: 82, left: 45, opacity: 0.6 },
  { w: 1.2, h: 1.2, top: 25, left: 85, opacity: 0.9 },
  { w: 2.0, h: 2.0, top: 42, left: 12, opacity: 0.5 },
  { w: 1.5, h: 1.5, top: 58, left: 55, opacity: 0.8 },
  { w: 2.2, h: 2.2, top: 75, left: 25, opacity: 0.6 },
  { w: 1.8, h: 1.8, top: 92, left: 72, opacity: 0.7 },
  { w: 2.5, h: 2.5, top: 18, left: 42, opacity: 0.5 },
  { w: 1.2, h: 1.2, top: 35, left: 88, opacity: 0.9 },
  { w: 2.0, h: 2.0, top: 52, left: 8, opacity: 0.6 },
  { w: 1.5, h: 1.5, top: 68, left: 62, opacity: 0.8 },
  { w: 2.2, h: 2.2, top: 85, left: 32, opacity: 0.5 },
  { w: 1.8, h: 1.8, top: 8, left: 75, opacity: 0.7 },
  { w: 2.5, h: 2.5, top: 28, left: 18, opacity: 0.6 },
  { w: 1.2, h: 1.2, top: 45, left: 92, opacity: 0.9 },
  { w: 2.0, h: 2.0, top: 62, left: 48, opacity: 0.5 },
  { w: 1.5, h: 1.5, top: 78, left: 82, opacity: 0.8 },
]

// Pre-computed token inner star positions
const TOKEN_STARS = [
  { top: 30, left: 35 },
  { top: 50, left: 65 },
  { top: 70, left: 45 },
  { top: 40, left: 55 },
]

// Orbiting mini planets/moons for the showcase
const ORBITING_OBJECTS = Array.from({ length: 6 }, (_, i) => ({
  angle: i * 60,
  distance: 22 + (i % 2) * 8,
  size: 4 + (i % 3) * 2,
  delay: i * 0.15,
  type: i % 3, // 0: planet, 1: asteroid, 2: moon
}))

// Star burst particles for explosion effect
const STARBURST_PARTICLES = Array.from({ length: 12 }, (_, i) => ({
  angle: i * 30,
  distance: 30 + (i % 3) * 10,
  delay: i * 0.03,
}))

const SpaceThemeComponent: React.FC<LudoHomeThemeProps> = ({ position, positionClass }) => {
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
      baseColor: '#3b82f6', // Blue
      darkColor: '#1e40af',
      glowColor: 'rgba(59, 130, 246, 0.7)',
      neonColor: '#60a5fa',
      accentColor: '#93c5fd',
      cosmicColor: 'rgba(96, 165, 250, 0.6)',
    },
    tr: {
      baseColor: '#fbbf24', // Yellow/Gold (Sun)
      darkColor: '#ca8a04',
      glowColor: 'rgba(251, 191, 36, 0.7)',
      neonColor: '#fde047',
      accentColor: '#fef08a',
      cosmicColor: 'rgba(253, 224, 71, 0.6)',
    },
    bl: {
      baseColor: '#dc2626', // Red (Mars)
      darkColor: '#991b1b',
      glowColor: 'rgba(220, 38, 38, 0.7)',
      neonColor: '#f87171',
      accentColor: '#fca5a5',
      cosmicColor: 'rgba(248, 113, 113, 0.6)',
    },
    br: {
      baseColor: '#8b5cf6', // Purple (Nebula)
      darkColor: '#6b21a8',
      glowColor: 'rgba(139, 92, 246, 0.7)',
      neonColor: '#a78bfa',
      accentColor: '#c4b5fd',
      cosmicColor: 'rgba(167, 139, 250, 0.6)',
    },
  }

  const config = colorConfig[position]

  return (
    <>
      <style>
        {`
          /* ===== SPACE ODYSSEY ANIMATIONS ===== */
          
          /* Cosmic token pulse with stellar glow */
          @keyframes cosmicPulse-${position} {
            0%, 100% { 
              box-shadow: 0 0 20px ${config.glowColor}, 0 0 0 3px ${config.neonColor}40, 0 0 40px ${config.cosmicColor};
              transform: scale(1);
            }
            50% { 
              box-shadow: 0 0 30px ${config.glowColor}, 0 0 0 5px ${config.neonColor}60, 0 0 60px ${config.cosmicColor}, 0 0 100px ${config.darkColor}30;
              transform: scale(1.03);
            }
          }
          
          /* 🚀 Rocket launch from bottom with thrust */
          @keyframes rocketLaunch-${position} {
            0% { 
              transform: translateX(-50%) translateY(60px) scale(0) rotate(0deg);
              opacity: 0;
            }
            30% { 
              transform: translateX(-50%) translateY(20px) scale(1.2) rotate(-5deg);
              opacity: 1;
            }
            50% { 
              transform: translateX(-50%) translateY(-10px) scale(0.95) rotate(3deg);
            }
            70% { 
              transform: translateX(-50%) translateY(-5px) scale(1.05) rotate(-2deg);
            }
            100% { 
              transform: translateX(-50%) translateY(0) scale(1) rotate(0deg);
              opacity: 1;
            }
          }
          
          @keyframes rocketHover-${position} {
            0%, 100% { 
              transform: translateX(-50%) translateY(0) rotate(-2deg);
            }
            25% {
              transform: translateX(-48%) translateY(-4px) rotate(1deg);
            }
            50% { 
              transform: translateX(-50%) translateY(-6px) rotate(2deg);
            }
            75% {
              transform: translateX(-52%) translateY(-3px) rotate(-1deg);
            }
          }
          
          @keyframes thrustFlame-${position} {
            0%, 100% { 
              transform: scaleY(1) scaleX(1);
              opacity: 0.9;
            }
            25% { 
              transform: scaleY(1.3) scaleX(0.8);
              opacity: 1;
            }
            50% { 
              transform: scaleY(0.8) scaleX(1.2);
              opacity: 0.8;
            }
            75% { 
              transform: scaleY(1.2) scaleX(0.9);
              opacity: 0.95;
            }
          }
          
          /* 🌍 Planet drops in with gravity effect */
          @keyframes planetDrop-${position} {
            0% { 
              transform: translateX(-50%) translateY(-50px) scale(0) rotate(-180deg);
              opacity: 0;
            }
            50% { 
              transform: translateX(-50%) translateY(8px) scale(1.15) rotate(20deg);
              opacity: 1;
            }
            70% { 
              transform: translateX(-50%) translateY(-4px) scale(0.95) rotate(-10deg);
            }
            100% { 
              transform: translateX(-50%) translateY(0) scale(1) rotate(0deg);
              opacity: 1;
            }
          }
          
          @keyframes planetSpin-${position} {
            0% { 
              transform: translateX(-50%) rotate(0deg);
            }
            100% { 
              transform: translateX(-50%) rotate(360deg);
            }
          }
          
          @keyframes planetFloat-${position} {
            0%, 100% { 
              transform: translateX(-50%) translateY(0) rotate(0deg);
            }
            50% { 
              transform: translateX(-50%) translateY(-3px) rotate(5deg);
            }
          }
          
          /* 🛸 UFO beam in from side */
          @keyframes ufoBeam-${position} {
            0% { 
              transform: translateY(-50%) translateX(${position === 'tl' || position === 'bl' ? '-60px' : '60px'}) scale(0) rotate(${position === 'tl' || position === 'bl' ? '-30deg' : '30deg'});
              opacity: 0;
            }
            40% {
              transform: translateY(-55%) translateX(${position === 'tl' || position === 'bl' ? '10px' : '-10px'}) scale(1.15) rotate(${position === 'tl' || position === 'bl' ? '10deg' : '-10deg'});
              opacity: 1;
            }
            70% { 
              transform: translateY(-45%) translateX(${position === 'tl' || position === 'bl' ? '-5px' : '5px'}) scale(0.95) rotate(${position === 'tl' || position === 'bl' ? '-5deg' : '5deg'});
            }
            100% { 
              transform: translateY(-50%) translateX(0) scale(1) rotate(0deg);
              opacity: 1;
            }
          }
          
          @keyframes ufoWobble-${position} {
            0%, 100% { 
              transform: translateY(-50%) rotate(0deg) translateX(0);
            }
            25% { 
              transform: translateY(-52%) rotate(-4deg) translateX(-2px);
            }
            50% { 
              transform: translateY(-48%) rotate(4deg) translateX(2px);
            }
            75% { 
              transform: translateY(-51%) rotate(-2deg) translateX(-1px);
            }
          }
          
          @keyframes beamPulse-${position} {
            0%, 100% { 
              opacity: 0.3;
              transform: scaleY(1);
            }
            50% { 
              opacity: 0.6;
              transform: scaleY(1.1);
            }
          }
          
          /* 👨‍🚀 Astronaut floats in from other side */
          @keyframes astronautFloat-${position} {
            0% { 
              transform: translateY(-50%) translateX(${position === 'tl' || position === 'bl' ? '60px' : '-60px'}) rotate(${position === 'tl' || position === 'bl' ? '45deg' : '-45deg'}) scale(0);
              opacity: 0;
            }
            50% { 
              transform: translateY(-60%) translateX(${position === 'tl' || position === 'bl' ? '-10px' : '10px'}) rotate(${position === 'tl' || position === 'bl' ? '-15deg' : '15deg'}) scale(1.1);
              opacity: 1;
            }
            75% { 
              transform: translateY(-45%) translateX(${position === 'tl' || position === 'bl' ? '5px' : '-5px'}) rotate(${position === 'tl' || position === 'bl' ? '5deg' : '-5deg'}) scale(0.95);
            }
            100% { 
              transform: translateY(-50%) translateX(0) rotate(0deg) scale(1);
              opacity: 1;
            }
          }
          
          @keyframes astronautDrift-${position} {
            0%, 100% { 
              transform: translateY(-50%) rotate(-5deg) translateX(0);
            }
            33% { 
              transform: translateY(-55%) rotate(5deg) translateX(3px);
            }
            66% { 
              transform: translateY(-48%) rotate(-3deg) translateX(-2px);
            }
          }
          
          /* Orbiting objects around center */
          @keyframes orbitSpin-${position} {
            0% { 
              transform: translate(-50%, -50%) rotate(var(--start-angle)) translateX(var(--orbit-radius)) scale(0);
              opacity: 0;
            }
            20% {
              opacity: 1;
              transform: translate(-50%, -50%) rotate(calc(var(--start-angle) + 30deg)) translateX(var(--orbit-radius)) scale(1);
            }
            100% { 
              transform: translate(-50%, -50%) rotate(calc(var(--start-angle) + 360deg)) translateX(var(--orbit-radius)) scale(1);
              opacity: 0.8;
            }
          }
          
          /* Starburst explosion effect */
          @keyframes starburstExplode-${position} {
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
          
          /* Nebula swirl background */
          @keyframes nebulaSwirl-${position} {
            0% { 
              transform: translate(-50%, -50%) scale(0) rotate(0deg);
              opacity: 0;
            }
            100% { 
              transform: translate(-50%, -50%) scale(1) rotate(0deg);
              opacity: 1;
            }
          }
          
          @keyframes nebulaPulse-${position} {
            0%, 100% { 
              opacity: 0.3;
              transform: translate(-50%, -50%) scale(1) rotate(0deg);
            }
            50% { 
              opacity: 0.5;
              transform: translate(-50%, -50%) scale(1.15) rotate(15deg);
            }
          }
          
          /* Warp speed lines */
          @keyframes warpLine-${position} {
            0% { 
              transform: translateX(-50%) scaleX(0);
              opacity: 0;
            }
            50% { 
              opacity: 1;
            }
            100% { 
              transform: translateX(-50%) scaleX(3);
              opacity: 0;
            }
          }
          
          /* Twinkling stars animation */
          @keyframes starTwinkle-${position} {
            0%, 100% { 
              opacity: 0.3;
              transform: scale(0.8);
            }
            50% { 
              opacity: 1;
              transform: scale(1.2);
            }
          }
          
          /* Ring rotation for Saturn-like planet */
          @keyframes ringRotate-${position} {
            0% { 
              transform: rotateX(70deg) rotate(0deg);
            }
            100% { 
              transform: rotateX(70deg) rotate(360deg);
            }
          }
          
          /* Border cosmic glow */
          @keyframes cosmicBorder-${position} {
            0%, 100% { 
              box-shadow: 
                inset 0 0 0 3px ${config.darkColor}50,
                0 0 25px ${config.cosmicColor};
            }
            50% { 
              box-shadow: 
                inset 0 0 0 4px ${config.neonColor}70,
                0 0 50px ${config.cosmicColor},
                0 0 80px ${config.glowColor};
            }
          }
        `}
      </style>
      <div
        className={`token-hub-${position} h-[40%] w-[40%] flex justify-center items-center absolute ${positionClass[position]}`}
        style={{
          boxShadow: effectOpacity > 0 ? `0 0 50px ${config.cosmicColor}` : 'none',
          transition: 'box-shadow 500ms ease-in-out',
        }}
      >
        <div
          className={`h-full w-full p-2 relative overflow-hidden rounded-lg`}
          style={{
            background:
              position === 'tl'
                ? 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #1e40af 100%)'
                : position === 'tr'
                  ? 'linear-gradient(135deg, #ca8a04 0%, #fbbf24 50%, #f59e0b 100%)'
                  : position === 'bl'
                    ? 'linear-gradient(135deg, #7f1d1d 0%, #dc2626 50%, #991b1b 100%)'
                    : 'linear-gradient(135deg, #581c87 0%, #8b5cf6 50%, #6b21a8 100%)',
            boxShadow: `0 0 40px ${
              position === 'tl'
                ? 'rgba(59, 130, 246, 0.5)'
                : position === 'tr'
                  ? 'rgba(251, 191, 36, 0.5)'
                  : position === 'bl'
                    ? 'rgba(220, 38, 38, 0.5)'
                    : 'rgba(139, 92, 246, 0.5)'
            }`,
            animation: showEffect ? `cosmicBorder-${position} 2.5s ease-in-out infinite` : 'none',
          }}
        >
          {/* Twinkling stars field */}
          <div className="absolute inset-0 opacity-70 pointer-events-none">
            {OUTER_STARS.map((star, i) => (
              <div
                key={i}
                className="absolute bg-white rounded-full pointer-events-none"
                style={{
                  width: `${star.w}px`,
                  height: `${star.h}px`,
                  top: `${star.top}%`,
                  left: `${star.left}%`,
                  opacity: star.opacity,
                }}
              ></div>
            ))}
          </div>

          {/* Nebula glow effect */}
          <div className="absolute inset-0 opacity-30 pointer-events-none">
            <div
              className="absolute top-0 left-0 w-full h-full pointer-events-none"
              style={{
                background: `radial-gradient(circle at 20% 30%, ${
                  position === 'tl'
                    ? 'rgba(96, 165, 250, 0.6)'
                    : position === 'tr'
                      ? 'rgba(253, 224, 71, 0.6)'
                      : position === 'bl'
                        ? 'rgba(248, 113, 113, 0.6)'
                        : 'rgba(167, 139, 250, 0.6)'
                } 0%, transparent 50%)`,
              }}
            ></div>
          </div>

          {/* Shooting stars/comets */}
          <div className="absolute top-[15%] right-[10%] w-16 h-[1px] bg-gradient-to-r from-white to-transparent opacity-60 pointer-events-none"></div>
          <div
            className="absolute bottom-[25%] left-[15%] w-12 h-[1px] bg-gradient-to-r from-cyan-300 to-transparent opacity-50 pointer-events-none"
            style={{ transform: 'rotate(-25deg)' }}
          ></div>

          {/* Floating planets/asteroids */}
          <div className="absolute top-3 right-3 flex gap-1 pointer-events-none">
            <div className="w-3 h-3 bg-gray-400 rounded-full border border-gray-500 shadow-lg pointer-events-none"></div>
            <div className="w-2 h-2 bg-orange-400 rounded-full border border-orange-600 shadow-lg pointer-events-none"></div>
          </div>

          {/* Cosmic dust particles */}
          <div className="absolute inset-0 opacity-40 pointer-events-none">
            {DUST_PARTICLES.map((dust, i) => (
              <div
                key={i}
                className="absolute rounded-full pointer-events-none"
                style={{
                  width: `${dust.w}px`,
                  height: `${dust.h}px`,
                  background: 'rgba(220, 230, 255, 0.6)',
                  top: `${dust.top}%`,
                  left: `${dust.left}%`,
                }}
              ></div>
            ))}
          </div>

          {/* Main playing area with deep space background */}
          <div
            className="h-full w-full rounded-lg shadow-2xl relative border-4 overflow-hidden"
            style={{
              borderColor:
                position === 'tl'
                  ? '#3b82f6'
                  : position === 'tr'
                    ? '#fbbf24'
                    : position === 'bl'
                      ? '#dc2626'
                      : '#8b5cf6',
              background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)',
              boxShadow: `inset 0 0 30px ${
                position === 'tl'
                  ? 'rgba(59, 130, 246, 0.3)'
                  : position === 'tr'
                    ? 'rgba(251, 191, 36, 0.3)'
                    : position === 'bl'
                      ? 'rgba(220, 38, 38, 0.3)'
                      : 'rgba(139, 92, 246, 0.3)'
              }`,
            }}
          >
            {/* Star field inside */}
            <div className="absolute inset-0 opacity-50 pointer-events-none">
              {INNER_STARS.map((star, i) => (
                <div
                  key={i}
                  className="absolute bg-white rounded-full pointer-events-none"
                  style={{
                    width: `${star.w}px`,
                    height: `${star.h}px`,
                    top: `${star.top}%`,
                    left: `${star.left}%`,
                    opacity: star.opacity,
                  }}
                ></div>
              ))}
            </div>

            {/* Nebula clouds */}
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage: `
                  radial-gradient(ellipse 80px 50px at 20% 30%, rgba(96, 165, 250, 0.6) 0%, transparent 100%),
                  radial-gradient(ellipse 70px 60px at 80% 40%, rgba(167, 139, 250, 0.6) 0%, transparent 100%),
                  radial-gradient(ellipse 60px 70px at 40% 80%, rgba(251, 191, 36, 0.5) 0%, transparent 100%),
                  radial-gradient(ellipse 90px 55px at 70% 70%, rgba(248, 113, 113, 0.5) 0%, transparent 100%)
                `,
              }}
            ></div>

            {/* ===== SPACE ODYSSEY SHOWCASE - Current Player Indicator ===== */}
            {showEffect && (
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '55%',
                  height: '55%',
                  zIndex: 5,
                  pointerEvents: 'none',
                }}
              >
                {/* Nebula swirl background */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: '180%',
                    height: '180%',
                    background: `radial-gradient(ellipse, ${config.cosmicColor} 0%, ${config.glowColor}30 50%, transparent 70%)`,
                    animation: `nebulaSwirl-${position} 0.5s ease-out forwards, nebulaPulse-${position} 4s ease-in-out 0.5s infinite`,
                    zIndex: 0,
                    pointerEvents: 'none',
                  }}
                />

                {/* Warp speed lines */}
                {[...Array(6)].map((_, i) => (
                  <div
                    key={`warp-${i}`}
                    style={{
                      position: 'absolute',
                      top: `${20 + i * 12}%`,
                      left: '50%',
                      width: '40px',
                      height: '2px',
                      background: `linear-gradient(90deg, transparent, ${config.neonColor}, transparent)`,
                      animation: `warpLine-${position} ${0.8 + i * 0.1}s ease-out ${0.1 + i * 0.08}s infinite`,
                      opacity: 0,
                      transformOrigin: 'center',
                      pointerEvents: 'none',
                    }}
                  />
                ))}

                {/* Starburst explosion particles */}
                {STARBURST_PARTICLES.map((particle, i) => {
                  const radians = (particle.angle * Math.PI) / 180
                  const tx = Math.cos(radians) * particle.distance
                  const ty = Math.sin(radians) * particle.distance
                  return (
                    <div
                      key={`star-${i}`}
                      style={
                        {
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          width: '4px',
                          height: '4px',
                          background: 'white',
                          borderRadius: '50%',
                          boxShadow: `0 0 6px ${config.neonColor}`,
                          animation: `starburstExplode-${position} 1s ease-out ${particle.delay}s forwards`,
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

                {/* Orbiting mini planets */}
                {ORBITING_OBJECTS.map((obj, i) => (
                  <div
                    key={`orbit-${i}`}
                    style={
                      {
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        width: `${obj.size}px`,
                        height: `${obj.size}px`,
                        background:
                          obj.type === 0
                            ? config.neonColor
                            : obj.type === 1
                              ? '#9ca3af'
                              : '#fbbf24',
                        borderRadius: '50%',
                        boxShadow: `0 0 ${obj.size}px ${obj.type === 0 ? config.cosmicColor : obj.type === 1 ? 'rgba(156, 163, 175, 0.5)' : 'rgba(251, 191, 36, 0.5)'}`,
                        animation: `orbitSpin-${position} ${4 + i * 0.5}s linear ${obj.delay}s infinite`,
                        // @ts-ignore - CSS custom properties
                        '--start-angle': `${obj.angle}deg`,
                        '--orbit-radius': `${obj.distance}px`,
                        zIndex: 3,
                        pointerEvents: 'none',
                      } as React.CSSProperties
                    }
                  />
                ))}

                {/* Twinkling showcase stars */}
                {[...Array(8)].map((_, i) => (
                  <div
                    key={`twinkle-${i}`}
                    style={{
                      position: 'absolute',
                      top: `${15 + (i % 4) * 25}%`,
                      left: `${10 + (i % 5) * 20}%`,
                      width: '3px',
                      height: '3px',
                      background: 'white',
                      borderRadius: '50%',
                      animation: `starTwinkle-${position} ${1 + (i % 3) * 0.5}s ease-in-out ${i * 0.2}s infinite`,
                      boxShadow: '0 0 4px white',
                      zIndex: 1,
                      pointerEvents: 'none',
                    }}
                  />
                ))}

                {/* 🚀 ROCKET - Bottom center (launching up) */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '-12px',
                    left: '50%',
                    zIndex: 15,
                    opacity: 0,
                    animation: `rocketLaunch-${position} 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s forwards, rocketHover-${position} 2.5s ease-in-out 0.9s infinite`,
                    filter: `drop-shadow(0 0 10px ${config.cosmicColor}) drop-shadow(0 4px 8px rgba(0,0,0,0.5))`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="28" height="42" viewBox="0 0 36 54" fill="none">
                    {/* Rocket body */}
                    <path
                      d="M18 4 C18 4 26 12 26 28 L26 40 L10 40 L10 28 C10 12 18 4 18 4"
                      fill={config.baseColor}
                      stroke={config.darkColor}
                      strokeWidth="2"
                    />
                    {/* Rocket nose cone */}
                    <path
                      d="M18 2 C20 6 22 10 22 14 L14 14 C14 10 16 6 18 2"
                      fill={config.neonColor}
                      stroke={config.darkColor}
                      strokeWidth="1"
                    />
                    {/* Window */}
                    <circle
                      cx="18"
                      cy="22"
                      r="5"
                      fill="#0f172a"
                      stroke={config.accentColor}
                      strokeWidth="2"
                    />
                    <circle cx="18" cy="22" r="3" fill="#1e3a8a" />
                    <ellipse cx="16" cy="20" rx="1" ry="1.5" fill="white" opacity="0.6" />
                    {/* Fins */}
                    <path
                      d="M10 32 L4 44 L10 40 Z"
                      fill={config.neonColor}
                      stroke={config.darkColor}
                      strokeWidth="1"
                    />
                    <path
                      d="M26 32 L32 44 L26 40 Z"
                      fill={config.neonColor}
                      stroke={config.darkColor}
                      strokeWidth="1"
                    />
                    {/* Rocket base */}
                    <rect x="12" y="38" width="12" height="6" fill={config.darkColor} />
                    {/* Thrust flame - animated */}
                    <g
                      style={{
                        animation: `thrustFlame-${position} 0.15s ease-in-out infinite`,
                        transformOrigin: 'center top',
                      }}
                    >
                      <ellipse cx="18" cy="48" rx="5" ry="8" fill="#f97316" opacity="0.9" />
                      <ellipse cx="18" cy="47" rx="3" ry="6" fill="#fbbf24" opacity="0.9" />
                      <ellipse cx="18" cy="46" rx="1.5" ry="4" fill="white" opacity="0.8" />
                    </g>
                    {/* Exhaust particles */}
                    <circle cx="15" cy="52" r="1" fill="#f97316" opacity="0.6" />
                    <circle cx="21" cy="51" r="1.5" fill="#fbbf24" opacity="0.5" />
                    <circle cx="18" cy="53" r="1" fill="white" opacity="0.4" />
                  </svg>
                </div>

                {/* 🌍 PLANET - Top center */}
                <div
                  style={{
                    position: 'absolute',
                    top: '-8px',
                    left: '50%',
                    zIndex: 10,
                    opacity: 0,
                    animation: `planetDrop-${position} 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s forwards, planetFloat-${position} 3s ease-in-out 1s infinite`,
                    filter: `drop-shadow(0 0 12px ${config.cosmicColor}) drop-shadow(0 3px 6px rgba(0,0,0,0.4))`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
                    {/* Planet body */}
                    <circle cx="20" cy="20" r="16" fill={config.baseColor} />
                    {/* Planet gradient shading */}
                    <defs>
                      <linearGradient
                        id={`planetGrad-${position}`}
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor={config.neonColor} />
                        <stop offset="50%" stopColor={config.baseColor} />
                        <stop offset="100%" stopColor={config.darkColor} />
                      </linearGradient>
                      <radialGradient id={`planetShine-${position}`} cx="30%" cy="30%" r="50%">
                        <stop offset="0%" stopColor="white" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="white" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    <circle cx="20" cy="20" r="15" fill={`url(#planetGrad-${position})`} />
                    <circle cx="20" cy="20" r="15" fill={`url(#planetShine-${position})`} />
                    {/* Surface details */}
                    <ellipse cx="14" cy="16" rx="4" ry="3" fill={config.darkColor} opacity="0.3" />
                    <ellipse cx="24" cy="22" rx="5" ry="3" fill={config.darkColor} opacity="0.25" />
                    <ellipse cx="18" cy="26" rx="3" ry="2" fill={config.darkColor} opacity="0.2" />
                    {/* Atmosphere glow */}
                    <circle
                      cx="20"
                      cy="20"
                      r="17"
                      fill="none"
                      stroke={config.accentColor}
                      strokeWidth="1"
                      opacity="0.4"
                    />
                    {/* Saturn-like ring (for some positions) */}
                    {(position === 'br' || position === 'bl') && (
                      <ellipse
                        cx="20"
                        cy="20"
                        rx="22"
                        ry="6"
                        fill="none"
                        stroke={config.accentColor}
                        strokeWidth="2"
                        opacity="0.6"
                        style={{
                          animation: `ringRotate-${position} 8s linear infinite`,
                        }}
                      />
                    )}
                  </svg>
                </div>

                {/* 🛸 UFO - Left/Right side */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    [position === 'tl' || position === 'bl' ? 'left' : 'right']: '-14px',
                    zIndex: 10,
                    opacity: 0,
                    animation: `ufoBeam-${position} 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.5s forwards, ufoWobble-${position} 2s ease-in-out 1.2s infinite`,
                    filter: `drop-shadow(0 0 8px ${config.cosmicColor}) drop-shadow(2px 3px 5px rgba(0,0,0,0.4))`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="36" height="28" viewBox="0 0 48 36" fill="none">
                    {/* UFO dome */}
                    <ellipse
                      cx="24"
                      cy="14"
                      rx="10"
                      ry="8"
                      fill="#c4b5fd"
                      stroke="#8b5cf6"
                      strokeWidth="1.5"
                    />
                    <ellipse cx="24" cy="14" rx="8" ry="6" fill="#ddd6fe" opacity="0.6" />
                    {/* Alien eyes */}
                    <ellipse cx="21" cy="13" rx="2" ry="3" fill="#1a1a1a" />
                    <ellipse cx="27" cy="13" rx="2" ry="3" fill="#1a1a1a" />
                    <circle cx="20" cy="12" r="0.8" fill={config.neonColor} />
                    <circle cx="26" cy="12" r="0.8" fill={config.neonColor} />
                    {/* UFO saucer */}
                    <ellipse
                      cx="24"
                      cy="18"
                      rx="18"
                      ry="5"
                      fill={config.baseColor}
                      stroke={config.darkColor}
                      strokeWidth="1.5"
                    />
                    {/* Saucer details */}
                    <ellipse cx="24" cy="18" rx="14" ry="3" fill={config.neonColor} opacity="0.5" />
                    {/* Lights around saucer */}
                    <circle cx="10" cy="18" r="2" fill={config.accentColor}>
                      <animate
                        attributeName="opacity"
                        values="0.4;1;0.4"
                        dur="0.5s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    <circle cx="18" cy="20" r="2" fill={config.accentColor}>
                      <animate
                        attributeName="opacity"
                        values="1;0.4;1"
                        dur="0.5s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    <circle cx="30" cy="20" r="2" fill={config.accentColor}>
                      <animate
                        attributeName="opacity"
                        values="0.4;1;0.4"
                        dur="0.5s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    <circle cx="38" cy="18" r="2" fill={config.accentColor}>
                      <animate
                        attributeName="opacity"
                        values="1;0.4;1"
                        dur="0.5s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    {/* Tractor beam */}
                    <path
                      d="M18 22 L14 34 L34 34 L30 22"
                      fill={config.neonColor}
                      opacity="0.2"
                      style={{
                        animation: `beamPulse-${position} 1s ease-in-out infinite`,
                      }}
                    />
                    <path
                      d="M20 22 L17 32 L31 32 L28 22"
                      fill={config.accentColor}
                      opacity="0.3"
                      style={{
                        animation: `beamPulse-${position} 1s ease-in-out 0.2s infinite`,
                      }}
                    />
                  </svg>
                </div>

                {/* 👨‍🚀 ASTRONAUT - Opposite side */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    [position === 'tl' || position === 'bl' ? 'right' : 'left']: '-10px',
                    zIndex: 10,
                    opacity: 0,
                    animation: `astronautFloat-${position} 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) 0.7s forwards, astronautDrift-${position} 3s ease-in-out 1.5s infinite`,
                    filter: `drop-shadow(0 0 6px rgba(255,255,255,0.4)) drop-shadow(2px 2px 4px rgba(0,0,0,0.5))`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="24" height="32" viewBox="0 0 32 42" fill="none">
                    {/* Helmet */}
                    <circle
                      cx="16"
                      cy="12"
                      r="10"
                      fill="white"
                      stroke="#d4d4d4"
                      strokeWidth="1.5"
                    />
                    {/* Visor */}
                    <ellipse cx="16" cy="12" rx="7" ry="6" fill="#0f172a" />
                    <ellipse cx="16" cy="11" rx="5" ry="4" fill="#1e3a8a" opacity="0.8" />
                    {/* Visor reflection */}
                    <path
                      d="M12 9 Q14 7 18 9"
                      stroke="white"
                      strokeWidth="1.5"
                      fill="none"
                      opacity="0.6"
                    />
                    {/* Face glow */}
                    <circle cx="14" cy="13" r="1" fill={config.neonColor} opacity="0.6" />
                    <circle cx="18" cy="13" r="1" fill={config.neonColor} opacity="0.6" />
                    {/* Suit body */}
                    <path
                      d="M8 20 L8 32 L12 34 L12 28 L20 28 L20 34 L24 32 L24 20 Q20 18 16 18 Q12 18 8 20"
                      fill="white"
                      stroke="#d4d4d4"
                      strokeWidth="1"
                    />
                    {/* Suit details */}
                    <rect x="13" y="22" width="6" height="4" rx="1" fill="#e5e5e5" />
                    <circle cx="14" cy="24" r="1" fill={config.neonColor} />
                    <circle cx="18" cy="24" r="1" fill="#22c55e" />
                    {/* Backpack */}
                    <rect
                      x="7"
                      y="20"
                      width="4"
                      height="8"
                      rx="1"
                      fill="#a3a3a3"
                      stroke="#737373"
                      strokeWidth="0.5"
                    />
                    <rect
                      x="21"
                      y="20"
                      width="4"
                      height="8"
                      rx="1"
                      fill="#a3a3a3"
                      stroke="#737373"
                      strokeWidth="0.5"
                    />
                    {/* Arms */}
                    <path d="M6 22 L2 26" stroke="white" strokeWidth="3" strokeLinecap="round" />
                    <path d="M26 22 L30 26" stroke="white" strokeWidth="3" strokeLinecap="round" />
                    {/* Gloves */}
                    <circle cx="2" cy="26" r="2" fill="white" stroke="#d4d4d4" strokeWidth="0.5" />
                    <circle cx="30" cy="26" r="2" fill="white" stroke="#d4d4d4" strokeWidth="0.5" />
                    {/* Tether line */}
                    <path
                      d="M26 24 Q32 20 36 28"
                      stroke="#737373"
                      strokeWidth="1"
                      fill="none"
                      strokeDasharray="2 2"
                      opacity="0.6"
                    />
                  </svg>
                </div>
              </div>
            )}

            {/* Token positions with cosmic style */}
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
                        ? 'radial-gradient(circle at 30% 30%, #60a5fa 0%, #3b82f6 50%, #1e40af 100%)'
                        : position === 'tr'
                          ? 'radial-gradient(circle at 30% 30%, #fde047 0%, #fbbf24 50%, #f59e0b 100%)'
                          : position === 'bl'
                            ? 'radial-gradient(circle at 30% 30%, #f87171 0%, #dc2626 50%, #991b1b 100%)'
                            : 'radial-gradient(circle at 30% 30%, #a78bfa 0%, #8b5cf6 50%, #6b21a8 100%)',
                    borderColor: '#ffffff',
                    boxShadow: isActiveHome
                      ? `0 0 20px ${config.glowColor}, 0 0 40px ${config.cosmicColor}, inset 0 0 10px rgba(0, 0, 0, 0.5)`
                      : `0 0 20px ${
                          position === 'tl'
                            ? 'rgba(59, 130, 246, 0.8)'
                            : position === 'tr'
                              ? 'rgba(251, 191, 36, 0.8)'
                              : position === 'bl'
                                ? 'rgba(220, 38, 38, 0.8)'
                                : 'rgba(139, 92, 246, 0.8)'
                        }, inset 0 0 10px rgba(0, 0, 0, 0.5)`,
                    animationName: isActiveHome ? `cosmicPulse-${position}` : 'none',
                    animationDuration: '2s',
                    animationTimingFunction: 'ease-in-out',
                    animationIterationCount: 'infinite',
                    animationDelay: `${index * 0.15}s`,
                  }}
                >
                  {/* Orbital ring */}
                  <div
                    className="absolute inset-[15%] rounded-full border-2 opacity-40 pointer-events-none"
                    style={{
                      borderColor: 'rgba(255, 255, 255, 0.5)',
                    }}
                  ></div>

                  {/* Glowing core */}
                  <div
                    className="absolute inset-[30%] rounded-full pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(255,255,255,0.8) 0%, transparent 70%)',
                    }}
                  ></div>

                  {/* Rotating stars inside */}
                  <div className="absolute inset-0 opacity-50 pointer-events-none">
                    {TOKEN_STARS.map((star, i) => (
                      <div
                        key={i}
                        className="absolute bg-white rounded-full pointer-events-none"
                        style={{
                          width: '2px',
                          height: '2px',
                          top: `${star.top}%`,
                          left: `${star.left}%`,
                        }}
                      ></div>
                    ))}
                  </div>

                  {/* Planet emoji in center */}
                  <div className="absolute inset-0 flex items-center justify-center text-2xl pointer-events-none">
                    {position === 'tl'
                      ? '🌍'
                      : position === 'tr'
                        ? '☀️'
                        : position === 'bl'
                          ? '🪐'
                          : '🌙'}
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

export const SpaceTheme = React.memo(SpaceThemeComponent)
