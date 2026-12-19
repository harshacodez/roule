import React, { useEffect, useRef, useState } from 'react'
import { positions } from './types'

interface DefaultThemeProps {
  position: 'tl' | 'tr' | 'bl' | 'br'
  positionClass: Record<'tl' | 'tr' | 'bl' | 'br', string>
  isActiveHome?: boolean
}

export const DefaultTheme: React.FC<DefaultThemeProps> = ({
  position,
  positionClass,
  isActiveHome = false,
}) => {

  // Only current player's home gets the effect (rotating gradient + glow)
  const [effectOpacity, setEffectOpacity] = useState(isActiveHome ? 1 : 0)
  const prevActiveRef = useRef(isActiveHome)

  useEffect(() => {
    if (isActiveHome) {
      setEffectOpacity(1)
    } else {
      setEffectOpacity(0)
    }
    prevActiveRef.current = isActiveHome
  }, [isActiveHome])

  const colorConfig = {
    tl: {
      bg: 'bg-blue-600',
      baseColor: '#2563eb',
      darkColor: '#1e3a8a',
      darkerColor: '#172554',
      midColor: '#1d4ed8',
      glowColor: 'rgba(37, 99, 235, 0.5)',
    },
    tr: {
      bg: 'bg-yellow-600',
      baseColor: '#ca8a04',
      darkColor: '#a16207',
      darkerColor: '#713f12',
      midColor: '#b45309',
      glowColor: 'rgba(202, 138, 4, 0.5)',
    },
    bl: {
      bg: 'bg-red-600',
      baseColor: '#dc2626',
      darkColor: '#991b1b',
      darkerColor: '#450a0a',
      midColor: '#b91c1c',
      glowColor: 'rgba(220, 38, 38, 0.5)',
    },
    br: {
      bg: 'bg-green-600',
      baseColor: '#16a34a',
      darkColor: '#166534',
      darkerColor: '#052e16',
      midColor: '#15803d',
      glowColor: 'rgba(22, 163, 74, 0.5)',
    },
  }

  const config = colorConfig[position]

  return (
    <>
      <style>
        {`
          @keyframes rotateGradient-${position} {
            0% {
              transform: translate(-50%, -50%) rotate(0deg);
            }
            100% {
              transform: translate(-50%, -50%) rotate(360deg);
            }
          }
          
          @keyframes tokenPulse-${position} {
            0%, 100% {
              box-shadow: 0 3px 10px ${config.glowColor}, 0 0 0 1px ${config.darkColor};
            }
            50% {
              box-shadow: 0 8px 18px ${config.glowColor}, 0 0 0 3px ${config.darkColor};
            }
          }

          @keyframes grainDrift-${position} {
            0% {
              transform: translate(-50%, -50%) rotate(0deg);
            }
            100% {
              transform: translate(-50%, -50%) rotate(360deg);
            }
          }

          @keyframes homePower-${position} {
            0%, 100% {
              box-shadow: 0 0 18px ${config.glowColor}, inset 0 0 0 1px ${config.darkColor};
            }
            50% {
              box-shadow: 0 0 26px ${config.glowColor}, inset 0 0 0 2px ${config.baseColor};
            }
          }
        `}
      </style>

      <div
        className={`token-hub-${position} h-[40%] w-[40%] flex justify-center items-center absolute ${
          positionClass[position]
        } ${config.bg}`}
        style={{
          boxShadow: effectOpacity > 0 ? `0 0 20px ${config.glowColor}, inset 0 0 0 1px ${config.darkColor}` : 'none',
          overflow: 'hidden',
          transition: 'box-shadow 500ms ease-in-out',
          animation: isActiveHome ? `homePower-${position} 2.1s ease-in-out infinite` : 'none',
        }}
      >
        {/* Full surface rotating gradient - only on current player's home */}
        {effectOpacity > 0 && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '250%',
              height: '250%',
              zIndex: 0,
              background: `conic-gradient(
                from 0deg,
                ${config.darkerColor} 0deg,
                ${config.darkColor} 35deg,
                ${config.baseColor} 80deg,
                ${config.midColor} 115deg,
                ${config.darkerColor} 180deg,
                ${config.darkColor} 215deg,
                ${config.baseColor} 260deg,
                ${config.midColor} 295deg,
                ${config.darkerColor} 360deg
              )`,
              animation: `rotateGradient-${position} 4.8s linear infinite`,
              opacity: 0.92,
              transition: 'opacity 500ms ease-in-out',
              pointerEvents: 'none',
            }}
          />
        )}

        {effectOpacity > 0 && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '250%',
              height: '250%',
              zIndex: 0,
              background: `repeating-conic-gradient(
                from 0deg,
                rgba(0,0,0,0.22) 0deg 6deg,
                transparent 6deg 14deg,
                rgba(0,0,0,0.16) 14deg 18deg
              )`,
              animation: `grainDrift-${position} 10s linear infinite`,
              pointerEvents: 'none',
              opacity: 0.55,
            }}
          />
        )}

        <div className="h-[86%] w-[86%] md:h-[80%] md:w-[80%] bg-white rounded-md relative" style={{ zIndex: 1 }}>
          {positions.map((pos, index) => (
            <div
              key={index}
              className={`h-[24%] w-[24%] md:h-[20%] md:w-[20%] token-start-${position}-${index + 1} rounded-md absolute ${
                pos === 'tl'
                  ? 'top-[10%] left-[10%] md:top-5 md:left-5'
                  : pos === 'tr'
                    ? 'top-[10%] right-[10%] md:top-5 md:right-5'
                    : pos === 'bl'
                      ? 'bottom-[10%] left-[10%] md:bottom-5 md:left-5'
                      : 'bottom-[10%] right-[10%] md:bottom-5 md:right-5'
              } ${config.bg}`}
              style={{
                animationName: isActiveHome ? `tokenPulse-${position}` : 'none',
                animationDuration: '1.8s',
                animationTimingFunction: 'ease-in-out',
                animationIterationCount: 'infinite',
                animationDelay: `${index * 0.2}s`,
                boxShadow:
                  effectOpacity > 0
                    ? `0 3px 10px ${config.glowColor}, inset 0 0 0 1px ${config.darkColor}`
                    : 'none',
                transition: 'box-shadow 500ms ease-in-out',
              }}
            />
          ))}
        </div>
      </div>
    </>
  )
}
