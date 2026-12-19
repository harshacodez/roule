import React, { useEffect, useRef, useState } from 'react'
import { type LudoHomeThemeProps, positions } from './types'

// Floating gold particles
const GOLD_PARTICLES = Array.from({ length: 12 }, (_, i) => ({
  angle: i * 30,
  distance: 25 + (i % 3) * 8,
  size: 3 + (i % 2) * 2,
  delay: i * 0.08,
}))

// Sparkle positions for jewel effects
const SPARKLE_POSITIONS = [
  { top: 15, left: 20, delay: 0 },
  { top: 25, left: 75, delay: 0.3 },
  { top: 60, left: 30, delay: 0.6 },
  { top: 70, left: 80, delay: 0.9 },
  { top: 40, left: 50, delay: 0.15 },
  { top: 85, left: 45, delay: 0.45 },
]

const RoyalThemeComponent: React.FC<LudoHomeThemeProps> = ({
  position,
  positionClass,
  colors,
  isActiveHome = false,
}) => {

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
      baseColor: '#1e40af', // Royal Blue
      darkColor: '#1e3a8a',
      glowColor: 'rgba(59, 130, 246, 0.7)',
      neonColor: '#3b82f6',
      accentColor: '#60a5fa',
      jewelColor: '#2563eb',
      velvetColor: '#1e3a8a',
    },
    tr: {
      baseColor: '#ca8a04', // Gold
      darkColor: '#a16207',
      glowColor: 'rgba(234, 179, 8, 0.7)',
      neonColor: '#eab308',
      accentColor: '#fde047',
      jewelColor: '#fbbf24',
      velvetColor: '#a16207',
    },
    bl: {
      baseColor: '#dc2626', // Royal Red
      darkColor: '#991b1b',
      glowColor: 'rgba(220, 38, 38, 0.7)',
      neonColor: '#ef4444',
      accentColor: '#f87171',
      jewelColor: '#dc2626',
      velvetColor: '#7f1d1d',
    },
    br: {
      baseColor: '#15803d', // Emerald Green
      darkColor: '#14532d',
      glowColor: 'rgba(34, 197, 94, 0.7)',
      neonColor: '#22c55e',
      accentColor: '#4ade80',
      jewelColor: '#16a34a',
      velvetColor: '#14532d',
    },
  }

  const config = colorConfig[position]

  return (
    <>
      <style>
        {`
          /* ===== ROYAL MAJESTY ANIMATIONS ===== */
          
          /* Majestic token pulse with golden glow */
          @keyframes royalPulse-${position} {
            0%, 100% { 
              box-shadow: 0 0 15px ${config.glowColor}, 0 0 0 3px rgba(212, 175, 55, 0.4), 0 0 30px rgba(245, 213, 118, 0.3);
              transform: scale(1);
            }
            50% { 
              box-shadow: 0 0 25px ${config.glowColor}, 0 0 0 5px rgba(212, 175, 55, 0.6), 0 0 50px rgba(245, 213, 118, 0.5), 0 0 80px ${config.glowColor};
              transform: scale(1.03);
            }
          }
          
          /* 👑 Crown descends majestically */
          @keyframes crownDescend-${position} {
            0% { 
              transform: translateX(-50%) translateY(-50px) scale(0) rotate(-20deg);
              opacity: 0;
              filter: blur(5px);
            }
            40% { 
              transform: translateX(-50%) translateY(10px) scale(1.2) rotate(10deg);
              opacity: 1;
              filter: blur(0px);
            }
            60% { 
              transform: translateX(-50%) translateY(-5px) scale(0.95) rotate(-5deg);
            }
            80% { 
              transform: translateX(-50%) translateY(2px) scale(1.02) rotate(2deg);
            }
            100% { 
              transform: translateX(-50%) translateY(0) scale(1) rotate(0deg);
              opacity: 1;
            }
          }
          
          @keyframes crownFloat-${position} {
            0%, 100% { 
              transform: translateX(-50%) translateY(0) rotate(-2deg);
            }
            50% { 
              transform: translateX(-50%) translateY(-5px) rotate(2deg);
            }
          }
          
          @keyframes crownShimmer-${position} {
            0%, 100% { 
              filter: drop-shadow(0 0 8px rgba(255, 215, 0, 0.6)) drop-shadow(0 3px 5px rgba(0,0,0,0.3));
            }
            50% { 
              filter: drop-shadow(0 0 15px rgba(255, 215, 0, 0.9)) drop-shadow(0 0 25px rgba(255, 215, 0, 0.5)) drop-shadow(0 3px 5px rgba(0,0,0,0.3));
            }
          }
          
          /* 🏰 Castle/Shield rises from below */
          @keyframes shieldRise-${position} {
            0% { 
              transform: translateX(-50%) translateY(50px) scale(0) rotate(15deg);
              opacity: 0;
            }
            50% { 
              transform: translateX(-50%) translateY(-8px) scale(1.15) rotate(-5deg);
              opacity: 1;
            }
            75% { 
              transform: translateX(-50%) translateY(3px) scale(0.95) rotate(3deg);
            }
            100% { 
              transform: translateX(-50%) translateY(0) scale(1) rotate(0deg);
              opacity: 1;
            }
          }
          
          @keyframes shieldPulse-${position} {
            0%, 100% { 
              transform: translateX(-50%) translateY(0);
              filter: drop-shadow(0 0 6px ${config.glowColor}) drop-shadow(0 3px 4px rgba(0,0,0,0.4));
            }
            50% { 
              transform: translateX(-50%) translateY(-3px);
              filter: drop-shadow(0 0 12px ${config.glowColor}) drop-shadow(0 0 20px rgba(255, 215, 0, 0.4)) drop-shadow(0 3px 4px rgba(0,0,0,0.4));
            }
          }
          
          /* ⚔️ Scepter slides in from side */
          @keyframes scepterSlide-${position} {
            0% { 
              transform: translateY(-50%) translateX(${position === 'tl' || position === 'bl' ? '-50px' : '50px'}) rotate(${position === 'tl' || position === 'bl' ? '-60deg' : '60deg'}) scale(0);
              opacity: 0;
            }
            50% { 
              transform: translateY(-55%) translateX(${position === 'tl' || position === 'bl' ? '8px' : '-8px'}) rotate(${position === 'tl' || position === 'bl' ? '10deg' : '-10deg'}) scale(1.1);
              opacity: 1;
            }
            75% { 
              transform: translateY(-48%) translateX(${position === 'tl' || position === 'bl' ? '-3px' : '3px'}) rotate(${position === 'tl' || position === 'bl' ? '-5deg' : '5deg'}) scale(0.95);
            }
            100% { 
              transform: translateY(-50%) translateX(0) rotate(${position === 'tl' || position === 'bl' ? '-15deg' : '15deg'}) scale(1);
              opacity: 1;
            }
          }
          
          @keyframes scepterGlow-${position} {
            0%, 100% { 
              filter: drop-shadow(0 0 5px rgba(255, 215, 0, 0.5)) drop-shadow(2px 2px 3px rgba(0,0,0,0.4));
            }
            50% { 
              filter: drop-shadow(0 0 10px rgba(255, 215, 0, 0.8)) drop-shadow(0 0 20px ${config.glowColor}) drop-shadow(2px 2px 3px rgba(0,0,0,0.4));
            }
          }
          
          /* 💎 Royal jewel appears from opposite side */
          @keyframes jewelAppear-${position} {
            0% { 
              transform: translateY(-50%) translateX(${position === 'tl' || position === 'bl' ? '50px' : '-50px'}) rotate(${position === 'tl' || position === 'bl' ? '45deg' : '-45deg'}) scale(0);
              opacity: 0;
            }
            50% { 
              transform: translateY(-55%) translateX(${position === 'tl' || position === 'bl' ? '-5px' : '5px'}) rotate(${position === 'tl' || position === 'bl' ? '-10deg' : '10deg'}) scale(1.2);
              opacity: 1;
            }
            100% { 
              transform: translateY(-50%) translateX(0) rotate(0deg) scale(1);
              opacity: 1;
            }
          }
          
          @keyframes jewelSparkle-${position} {
            0%, 100% { 
              transform: translateY(-50%) rotate(0deg);
              filter: drop-shadow(0 0 8px ${config.glowColor});
            }
            25% { 
              filter: drop-shadow(0 0 15px ${config.glowColor}) drop-shadow(0 0 25px rgba(255, 255, 255, 0.5));
            }
            50% { 
              transform: translateY(-52%) rotate(5deg);
              filter: drop-shadow(0 0 8px ${config.glowColor});
            }
            75% { 
              filter: drop-shadow(0 0 12px ${config.glowColor}) drop-shadow(0 0 20px rgba(255, 215, 0, 0.6));
            }
          }
          
          /* Gold particles floating */
          @keyframes goldFloat-${position} {
            0% { 
              transform: translate(-50%, -50%) rotate(var(--start-angle)) translateX(var(--float-radius)) scale(0);
              opacity: 0;
            }
            20% { 
              opacity: 1;
              transform: translate(-50%, -50%) rotate(calc(var(--start-angle) + 20deg)) translateX(var(--float-radius)) scale(1);
            }
            100% { 
              transform: translate(-50%, -50%) rotate(calc(var(--start-angle) + 360deg)) translateX(var(--float-radius)) scale(0.5);
              opacity: 0.4;
            }
          }
          
          /* Sparkle animation for jewels */
          @keyframes jewelTwinkle-${position} {
            0%, 100% { 
              opacity: 0;
              transform: scale(0) rotate(0deg);
            }
            50% { 
              opacity: 1;
              transform: scale(1) rotate(180deg);
            }
          }
          
          /* Royal aura background */
          @keyframes royalAura-${position} {
            0% { 
              transform: translate(-50%, -50%) scale(0);
              opacity: 0;
            }
            100% { 
              transform: translate(-50%, -50%) scale(1);
              opacity: 1;
            }
          }
          
          @keyframes auraPulse-${position} {
            0%, 100% { 
              opacity: 0.25;
              transform: translate(-50%, -50%) scale(1);
            }
            50% { 
              opacity: 0.4;
              transform: translate(-50%, -50%) scale(1.1);
            }
          }
          
          /* Golden border glow */
          @keyframes royalBorder-${position} {
            0%, 100% { 
              box-shadow: 
                inset 0 0 0 3px rgba(212, 175, 55, 0.3),
                0 0 20px rgba(255, 215, 0, 0.3);
            }
            50% { 
              box-shadow: 
                inset 0 0 0 4px rgba(255, 215, 0, 0.5),
                0 0 40px rgba(255, 215, 0, 0.5),
                0 0 60px ${config.glowColor};
            }
          }
          
          /* Velvet curtain reveal */
          @keyframes curtainReveal-${position} {
            0% { 
              clip-path: inset(50% 0 50% 0);
            }
            100% { 
              clip-path: inset(0 0 0 0);
            }
          }
          
          /* Fleur-de-lis spin in */
          @keyframes fleurSpin-${position} {
            0% { 
              transform: rotate(-180deg) scale(0);
              opacity: 0;
            }
            100% { 
              transform: rotate(0deg) scale(1);
              opacity: 0.15;
            }
          }
        `}
      </style>
      <div
        className={`token-hub-${position} h-[40%] w-[40%] flex justify-center items-center absolute ${positionClass[position]}`}
        style={{
          boxShadow:
            effectOpacity > 0
              ? `0 0 50px rgba(255, 215, 0, 0.4), 0 0 30px ${config.glowColor}`
              : 'none',
          transition: 'box-shadow 500ms ease-in-out',
        }}
      >
        <div
          className={`h-full w-full bg-gradient-to-br ${colors.outer} p-2 relative overflow-hidden`}
          style={{
            animation: showEffect ? `royalBorder-${position} 2.5s ease-in-out infinite` : 'none',
          }}
        >
          {/* Golden shimmer overlay */}
          <div className="absolute inset-0 opacity-20 animate-pulse pointer-events-none">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-transparent via-yellow-500/20 to-transparent pointer-events-none"></div>
          </div>

          {/* Ornate corner decorations */}
          <div className="absolute top-0 left-0 w-8 h-8 border-l-4 border-t-4 border-yellow-500 opacity-60 pointer-events-none"></div>
          <div className="absolute top-0 right-0 w-8 h-8 border-r-4 border-t-4 border-yellow-500 opacity-60 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-8 h-8 border-l-4 border-b-4 border-yellow-500 opacity-60 pointer-events-none"></div>
          <div className="absolute bottom-0 right-0 w-8 h-8 border-r-4 border-b-4 border-yellow-500 opacity-60 pointer-events-none"></div>

          {/* Background royal symbol */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-yellow-500 text-5xl font-bold pointer-events-none"
            style={{
              opacity: showEffect ? 0.15 : 0.1,
              animation: showEffect ? `fleurSpin-${position} 0.8s ease-out forwards` : 'none',
            }}
          >
            {colors.symbol}
          </div>

          {/* Main playing area with marble/velvet look */}
          <div
            className="h-full w-full rounded-sm shadow-2xl relative border-2 border-yellow-600/50 overflow-hidden bg-gradient-to-br from-stone-50 via-amber-50 to-stone-100"
            style={{
              animation: showEffect ? `curtainReveal-${position} 0.5s ease-out forwards` : 'none',
            }}
          >
            {/* Gold vein marble pattern */}
            <div className="absolute inset-0 opacity-30 pointer-events-none">
              <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id={`goldVein1-${position}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: '#d4af37', stopOpacity: 0.6 }} />
                    <stop offset="50%" style={{ stopColor: '#f5d576', stopOpacity: 0.8 }} />
                    <stop offset="100%" style={{ stopColor: '#d4af37', stopOpacity: 0.6 }} />
                  </linearGradient>
                  <linearGradient id={`goldVein2-${position}`} x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{ stopColor: '#b8860b', stopOpacity: 0.5 }} />
                    <stop offset="50%" style={{ stopColor: '#f5d576', stopOpacity: 0.7 }} />
                    <stop offset="100%" style={{ stopColor: '#b8860b', stopOpacity: 0.5 }} />
                  </linearGradient>
                </defs>
                <path
                  d="M 0 30 Q 25 20, 50 35 T 100 30 L 100 35 Q 75 40, 50 38 T 0 35 Z"
                  fill={`url(#goldVein1-${position})`}
                  opacity="0.6"
                />
                <path
                  d="M 0 60 Q 30 55, 60 65 T 100 60 L 100 63 Q 70 68, 40 63 T 0 63 Z"
                  fill={`url(#goldVein2-${position})`}
                  opacity="0.5"
                />
                <path
                  d="M 30 0 Q 35 25, 40 50 T 35 100 L 32 100 Q 28 75, 27 50 T 30 0 Z"
                  fill={`url(#goldVein1-${position})`}
                  opacity="0.4"
                />
                <path
                  d="M 70 0 Q 72 30, 68 60 T 65 100 L 62 100 Q 60 70, 64 40 T 70 0 Z"
                  fill={`url(#goldVein2-${position})`}
                  opacity="0.4"
                />
              </svg>
            </div>

            {/* Gold dust sparkle overlay */}
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage: `radial-gradient(circle at 20% 30%, rgba(212, 175, 55, 0.4) 0%, transparent 2%), radial-gradient(circle at 80% 20%, rgba(245, 213, 118, 0.3) 0%, transparent 2%), radial-gradient(circle at 40% 70%, rgba(184, 134, 11, 0.4) 0%, transparent 2%), radial-gradient(circle at 60% 50%, rgba(212, 175, 55, 0.3) 0%, transparent 2%), radial-gradient(circle at 90% 80%, rgba(245, 213, 118, 0.4) 0%, transparent 2%), radial-gradient(circle at 15% 85%, rgba(184, 134, 11, 0.3) 0%, transparent 2%)`,
                backgroundSize: '100% 100%',
              }}
            ></div>

            {/* Cross-hatch pattern for texture */}
            <div
              className="absolute inset-0 opacity-10 mix-blend-multiply pointer-events-none"
              style={{
                backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0, 0, 0, 0.03) 10px, rgba(0, 0, 0, 0.03) 11px), repeating-linear-gradient(-45deg, transparent, transparent 10px, rgba(0, 0, 0, 0.03) 10px, rgba(0, 0, 0, 0.03) 11px)`,
              }}
            ></div>

            {/* Inner decorative borders */}
            <div className="absolute inset-2 border border-yellow-600/20 rounded-sm pointer-events-none"></div>
            <div className="absolute inset-3 border border-yellow-500/15 rounded-sm pointer-events-none"></div>

            {/* Central golden glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-yellow-400/5 rounded-full blur-3xl pointer-events-none"></div>

            {/* ===== ROYAL SHOWCASE - Current Player Indicator ===== */}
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
                {/* Royal aura background */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: '180%',
                    height: '180%',
                    background: `radial-gradient(ellipse, rgba(255, 215, 0, 0.3) 0%, ${config.glowColor}30 40%, transparent 70%)`,
                    animation: `royalAura-${position} 0.5s ease-out forwards, auraPulse-${position} 3s ease-in-out 0.5s infinite`,
                    zIndex: 0,
                    pointerEvents: 'none',
                  }}
                />

                {/* Floating gold particles */}
                {GOLD_PARTICLES.map((particle, i) => (
                  <div
                    key={`gold-${i}`}
                    style={
                      {
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        width: `${particle.size}px`,
                        height: `${particle.size}px`,
                        background:
                          'linear-gradient(135deg, #ffd700 0%, #f5d576 50%, #d4af37 100%)',
                        borderRadius: '50%',
                        boxShadow: '0 0 4px rgba(255, 215, 0, 0.8)',
                        animation: `goldFloat-${position} ${5 + i * 0.3}s linear ${particle.delay}s infinite`,
                        // @ts-ignore - CSS custom properties
                        '--start-angle': `${particle.angle}deg`,
                        '--float-radius': `${particle.distance}px`,
                        zIndex: 2,
                        pointerEvents: 'none',
                      } as React.CSSProperties
                    }
                  />
                ))}

                {/* Jewel sparkles */}
                {SPARKLE_POSITIONS.map((sparkle, i) => (
                  <div
                    key={`sparkle-${i}`}
                    style={{
                      position: 'absolute',
                      top: `${sparkle.top}%`,
                      left: `${sparkle.left}%`,
                      width: '8px',
                      height: '8px',
                      background: 'white',
                      clipPath:
                        'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
                      animation: `jewelTwinkle-${position} ${1.2 + (i % 3) * 0.3}s ease-in-out ${sparkle.delay}s infinite`,
                      filter: 'drop-shadow(0 0 3px rgba(255, 255, 255, 0.8))',
                      zIndex: 3,
                      pointerEvents: 'none',
                    }}
                  />
                ))}

                {/* 👑 CROWN - Top center (main attraction) */}
                <div
                  style={{
                    position: 'absolute',
                    top: '-12px',
                    left: '50%',
                    zIndex: 15,
                    opacity: 0,
                    animation: `crownDescend-${position} 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s forwards, crownFloat-${position} 2.5s ease-in-out 0.9s infinite, crownShimmer-${position} 2s ease-in-out 0.9s infinite`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="42" height="36" viewBox="0 0 56 48" fill="none">
                    {/* Crown base */}
                    <rect
                      x="6"
                      y="38"
                      width="44"
                      height="8"
                      rx="2"
                      fill="#d4af37"
                      stroke="#b8860b"
                      strokeWidth="1.5"
                    />
                    {/* Ermine fur pattern on base */}
                    <rect x="8" y="40" width="40" height="4" fill="white" opacity="0.3" />
                    <circle cx="14" cy="42" r="1" fill="#1a1a1a" />
                    <circle cx="28" cy="42" r="1" fill="#1a1a1a" />
                    <circle cx="42" cy="42" r="1" fill="#1a1a1a" />

                    {/* Crown body with arches */}
                    <path
                      d="M6 38 L10 14 L18 24 L28 8 L38 24 L46 14 L50 38"
                      fill={config.velvetColor}
                      stroke="#d4af37"
                      strokeWidth="2.5"
                    />

                    {/* Crown inner velvet */}
                    <path
                      d="M10 36 L13 16 L20 25 L28 12 L36 25 L43 16 L46 36"
                      fill={config.baseColor}
                      opacity="0.8"
                    />

                    {/* Crown peaks with golden orbs */}
                    <circle cx="10" cy="14" r="4" fill="#ffd700" stroke="#b8860b" strokeWidth="1" />
                    <circle cx="28" cy="6" r="5" fill="#ffd700" stroke="#b8860b" strokeWidth="1" />
                    <circle cx="46" cy="14" r="4" fill="#ffd700" stroke="#b8860b" strokeWidth="1" />

                    {/* Cross on top orb */}
                    <rect x="27" y="1" width="2" height="6" fill="#b8860b" />
                    <rect x="25" y="3" width="6" height="2" fill="#b8860b" />

                    {/* Center jewel (large) */}
                    <ellipse
                      cx="28"
                      cy="26"
                      rx="6"
                      ry="5"
                      fill={config.jewelColor}
                      stroke="#ffd700"
                      strokeWidth="1.5"
                    />
                    <ellipse cx="26" cy="24" rx="2" ry="1.5" fill="white" opacity="0.6" />

                    {/* Side jewels */}
                    <circle
                      cx="16"
                      cy="28"
                      r="3"
                      fill={config.accentColor}
                      stroke="#ffd700"
                      strokeWidth="1"
                    />
                    <circle
                      cx="40"
                      cy="28"
                      r="3"
                      fill={config.accentColor}
                      stroke="#ffd700"
                      strokeWidth="1"
                    />

                    {/* Small accent jewels */}
                    <circle cx="22" cy="32" r="2" fill="#ffd700" />
                    <circle cx="34" cy="32" r="2" fill="#ffd700" />

                    {/* Golden filigree details */}
                    <path
                      d="M14 34 Q18 30 22 34"
                      stroke="#ffd700"
                      strokeWidth="1"
                      fill="none"
                      opacity="0.6"
                    />
                    <path
                      d="M34 34 Q38 30 42 34"
                      stroke="#ffd700"
                      strokeWidth="1"
                      fill="none"
                      opacity="0.6"
                    />
                  </svg>
                </div>

                {/* 🛡️ ROYAL SHIELD - Bottom center */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '-10px',
                    left: '50%',
                    zIndex: 10,
                    opacity: 0,
                    animation: `shieldRise-${position} 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.35s forwards, shieldPulse-${position} 2.5s ease-in-out 1.05s infinite`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="34" height="38" viewBox="0 0 44 50" fill="none">
                    {/* Shield shape */}
                    <path
                      d="M22 2 L40 8 L40 28 C40 38 32 46 22 48 C12 46 4 38 4 28 L4 8 Z"
                      fill={config.baseColor}
                      stroke="#d4af37"
                      strokeWidth="3"
                    />
                    {/* Shield inner border */}
                    <path
                      d="M22 6 L36 11 L36 27 C36 35 30 42 22 44 C14 42 8 35 8 27 L8 11 Z"
                      fill="none"
                      stroke="#ffd700"
                      strokeWidth="1.5"
                      opacity="0.6"
                    />
                    {/* Shield pattern - quarters */}
                    <path d="M22 6 L22 44" stroke="#d4af37" strokeWidth="1" opacity="0.4" />
                    <path d="M8 22 L36 22" stroke="#d4af37" strokeWidth="1" opacity="0.4" />
                    {/* Crown symbol in center */}
                    <path
                      d="M14 24 L17 18 L22 22 L27 18 L30 24 L30 28 L14 28 Z"
                      fill="#ffd700"
                      stroke="#b8860b"
                      strokeWidth="0.5"
                    />
                    {/* Decorative gems */}
                    <circle
                      cx="22"
                      cy="14"
                      r="3"
                      fill={config.accentColor}
                      stroke="#ffd700"
                      strokeWidth="1"
                    />
                    <circle cx="14" cy="32" r="2" fill="#ffd700" />
                    <circle cx="30" cy="32" r="2" fill="#ffd700" />
                    {/* Lions or fleur-de-lis in quarters (simplified) */}
                    <circle cx="15" cy="16" r="2" fill={config.neonColor} opacity="0.5" />
                    <circle cx="29" cy="16" r="2" fill={config.neonColor} opacity="0.5" />
                    <circle cx="15" cy="34" r="2" fill={config.neonColor} opacity="0.5" />
                    <circle cx="29" cy="34" r="2" fill={config.neonColor} opacity="0.5" />
                  </svg>
                </div>

                {/* ⚔️ SCEPTER - One side */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    [position === 'tl' || position === 'bl' ? 'left' : 'right']: '-12px',
                    zIndex: 10,
                    opacity: 0,
                    animation: `scepterSlide-${position} 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.55s forwards, scepterGlow-${position} 2s ease-in-out 1.25s infinite`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="18" height="44" viewBox="0 0 24 58" fill="none">
                    {/* Scepter shaft */}
                    <rect
                      x="10"
                      y="16"
                      width="4"
                      height="38"
                      rx="1"
                      fill="linear-gradient(180deg, #ffd700 0%, #d4af37 50%, #b8860b 100%)"
                      stroke="#b8860b"
                      strokeWidth="1"
                    />
                    <rect x="10" y="16" width="4" height="38" rx="1" fill="#d4af37" />
                    {/* Decorative bands */}
                    <rect
                      x="9"
                      y="24"
                      width="6"
                      height="3"
                      rx="1"
                      fill="#ffd700"
                      stroke="#b8860b"
                      strokeWidth="0.5"
                    />
                    <rect
                      x="9"
                      y="34"
                      width="6"
                      height="3"
                      rx="1"
                      fill="#ffd700"
                      stroke="#b8860b"
                      strokeWidth="0.5"
                    />
                    <rect
                      x="9"
                      y="44"
                      width="6"
                      height="3"
                      rx="1"
                      fill="#ffd700"
                      stroke="#b8860b"
                      strokeWidth="0.5"
                    />
                    {/* Scepter head - orb */}
                    <circle
                      cx="12"
                      cy="10"
                      r="8"
                      fill={config.jewelColor}
                      stroke="#ffd700"
                      strokeWidth="2"
                    />
                    <circle cx="9" cy="7" r="2" fill="white" opacity="0.5" />
                    {/* Cross on top */}
                    <rect x="11" y="1" width="2" height="5" fill="#ffd700" />
                    <rect x="9" y="3" width="6" height="2" fill="#ffd700" />
                    {/* Base cap */}
                    <ellipse
                      cx="12"
                      cy="54"
                      rx="4"
                      ry="2"
                      fill="#ffd700"
                      stroke="#b8860b"
                      strokeWidth="0.5"
                    />
                  </svg>
                </div>

                {/* 💎 ROYAL JEWEL/GEM - Other side */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    [position === 'tl' || position === 'bl' ? 'right' : 'left']: '-10px',
                    zIndex: 10,
                    opacity: 0,
                    animation: `jewelAppear-${position} 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.75s forwards, jewelSparkle-${position} 2s ease-in-out 1.45s infinite`,
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="28" height="32" viewBox="0 0 36 42" fill="none">
                    {/* Gem shape - cut diamond style */}
                    <path
                      d="M18 2 L32 14 L18 40 L4 14 Z"
                      fill={config.jewelColor}
                      stroke="#ffd700"
                      strokeWidth="2"
                    />
                    {/* Top facet */}
                    <path d="M18 2 L32 14 L18 18 L4 14 Z" fill={config.accentColor} opacity="0.7" />
                    {/* Inner facets */}
                    <path d="M18 18 L32 14 L18 40" fill={config.baseColor} opacity="0.3" />
                    <path d="M18 18 L4 14 L18 40" fill="white" opacity="0.2" />
                    {/* Shine lines */}
                    <path d="M10 12 L14 18" stroke="white" strokeWidth="1.5" opacity="0.6" />
                    <path d="M8 16 L12 22" stroke="white" strokeWidth="1" opacity="0.4" />
                    {/* Crown holder at top */}
                    <ellipse
                      cx="18"
                      cy="4"
                      rx="3"
                      ry="2"
                      fill="#ffd700"
                      stroke="#b8860b"
                      strokeWidth="0.5"
                    />
                    {/* Sparkle */}
                    <circle cx="12" cy="14" r="2" fill="white" opacity="0.7" />
                  </svg>
                </div>
              </div>
            )}

            {/* Token positions with royal style */}
            {positions.map((pos, index) => (
              <div
                key={index}
                className={`h-[20%] token-start-${position}-${index + 1} w-[20%] absolute ${pos === 'tl' ? 'top-5 left-5' : pos === 'tr' ? 'top-5 right-5' : pos === 'bl' ? 'bottom-5 left-5' : 'bottom-5 right-5'} ${position === 'tl' ? 'bg-blue-600' : position === 'tr' ? 'bg-yellow-600' : position === 'bl' ? 'bg-red-600' : 'bg-green-600'}`}
                style={{ zIndex: 20 }}
              >
                <div
                  className={`w-full h-full bg-gradient-to-br ${colors.token} rounded-full ${colors.shadow} shadow-xl border-3 ${colors.border} relative overflow-hidden`}
                  style={{
                    boxShadow: isActiveHome
                      ? `0 0 15px ${config.glowColor}, 0 0 0 3px rgba(212, 175, 55, 0.5), 0 0 30px rgba(255, 215, 0, 0.4)`
                      : `inset 0 0 10px ${colors.glow}`,
                    animationName: isActiveHome ? `royalPulse-${position}` : 'none',
                    animationDuration: '2s',
                    animationTimingFunction: 'ease-in-out',
                    animationIterationCount: 'infinite',
                    animationDelay: `${index * 0.15}s`,
                  }}
                >
                  {/* Inner glow */}
                  <div
                    className="absolute inset-[20%] rounded-full opacity-40 pointer-events-none"
                    style={{ boxShadow: `inset 0 0 10px ${colors.glow}` }}
                  ></div>
                  {/* Gold ring border */}
                  <div className="absolute inset-0 rounded-full border-2 border-yellow-600/40 pointer-events-none"></div>
                  {/* Center jewel */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30%] h-[30%] bg-yellow-600/60 rounded-full shadow-lg pointer-events-none"></div>
                  {/* Egyptian/Royal symbol */}
                  <div className="absolute inset-0 flex items-center justify-center text-yellow-400 text-xs opacity-60 pointer-events-none">
                    𓆣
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

export const RoyalTheme = React.memo(RoyalThemeComponent)
