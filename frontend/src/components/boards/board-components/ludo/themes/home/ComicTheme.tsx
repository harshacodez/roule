import useGameStore from '@/stores/gameStore'
import { useLudoStore } from '@/stores/ludoStore'
import React from 'react'
import { positions } from './types'

interface DefaultThemeProps {
  position: 'tl' | 'tr' | 'bl' | 'br'
  positionClass: Record<'tl' | 'tr' | 'bl' | 'br', string>
}

const positionToColor: Record<'tl' | 'tr' | 'bl' | 'br', string> = {
  tl: 'blue',
  tr: 'yellow',
  bl: 'red',
  br: 'green',
}

export const ComicTheme: React.FC<DefaultThemeProps> = ({ position, positionClass }) => {
  const gameStore = useGameStore()
  const ludoStore = useLudoStore()

  const currentPlayerColor = ludoStore.ludoPlayers.find(
    (player) => player.playerId === gameStore.currentPlayerUid
  )?.color

  const isActiveHome = currentPlayerColor === positionToColor[position]

  // Dark, muted comic book colors - like vintage printed comics
  const colorConfig = {
    tl: {
      bg: 'bg-blue-600',
      baseColor: '#1e3a5f',
      midColor: '#2d5a8a',
      lightDot: '#4a7ab5',
      accentColor: '#6b9fd4',
      shadowColor: '#0f1d2f',
      outlineColor: '#0a1420',
    },
    tr: {
      bg: 'bg-yellow-600',
      baseColor: '#8b6914',
      midColor: '#a8801a',
      lightDot: '#c9a227',
      accentColor: '#e6bc3a',
      shadowColor: '#4a3608',
      outlineColor: '#2d2005',
    },
    bl: {
      bg: 'bg-red-600',
      baseColor: '#8b1a1a',
      midColor: '#a82828',
      lightDot: '#c94444',
      accentColor: '#e65c5c',
      shadowColor: '#3d0c0c',
      outlineColor: '#280808',
    },
    br: {
      bg: 'bg-green-600',
      baseColor: '#1a5c2e',
      midColor: '#238b3f',
      lightDot: '#3d9955',
      accentColor: '#52b86c',
      shadowColor: '#0d2e17',
      outlineColor: '#081a0e',
    },
  }

  const config = colorConfig[position]

  return (
    <>
      <style>
        {`
          @keyframes rotateComic-${position} {
            0% {
              transform: translate(-50%, -50%) rotate(0deg);
            }
            100% {
              transform: translate(-50%, -50%) rotate(360deg);
            }
          }
          
          @keyframes comicPop-${position} {
            0%, 100% {
              transform: scale(1);
            }
            50% {
              transform: scale(1.02);
            }
          }
          
          @keyframes comicBurst-${position} {
            0%, 100% {
              opacity: 0.6;
              transform: translate(-50%, -50%) scale(1);
            }
            50% {
              opacity: 0.8;
              transform: translate(-50%, -50%) scale(1.05);
            }
          }
          
          @keyframes tokenJump-${position} {
            0%, 100% {
              transform: translateY(0) scale(1);
              box-shadow: 
                3px 3px 0 ${config.shadowColor},
                inset -2px -2px 0 ${config.shadowColor};
            }
            25% {
              transform: translateY(-2px) scale(1.02);
              box-shadow: 
                4px 5px 0 ${config.shadowColor},
                inset -2px -2px 0 ${config.shadowColor};
            }
            50% {
              transform: translateY(-4px) scale(1.05);
              box-shadow: 
                5px 7px 0 ${config.shadowColor},
                inset -2px -2px 0 ${config.shadowColor};
            }
            75% {
              transform: translateY(-2px) scale(1.02);
              box-shadow: 
                4px 5px 0 ${config.shadowColor},
                inset -2px -2px 0 ${config.shadowColor};
            }
          }
          
          @keyframes actionLines-${position} {
            0% {
              transform: translate(-50%, -50%) rotate(0deg);
              opacity: 0.3;
            }
            50% {
              opacity: 0.5;
            }
            100% {
              transform: translate(-50%, -50%) rotate(360deg);
              opacity: 0.3;
            }
          }
        `}
      </style>

      <div
        className={`token-hub-${position} h-[40%] w-[40%] flex justify-center items-center absolute ${
          positionClass[position]
        } ${config.bg} transition-all duration-500`}
        style={{
          animation: isActiveHome ? `comicPop-${position} 1.5s ease-in-out infinite` : 'none',
          overflow: isActiveHome ? 'hidden' : undefined,
          border: isActiveHome ? `4px solid ${config.outlineColor}` : 'none',
          boxShadow: isActiveHome ? `6px 6px 0 ${config.shadowColor}` : 'none',
        }}
      >
        {/* Base color layer */}
        {isActiveHome && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '250%',
              height: '250%',
              zIndex: 0,
              background: `linear-gradient(
                135deg,
                ${config.baseColor} 0%,
                ${config.midColor} 50%,
                ${config.baseColor} 100%
              )`,
              animation: `rotateComic-${position} 6s linear infinite`,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Comic action lines / speed lines */}
        {isActiveHome && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '300%',
              height: '300%',
              zIndex: 0,
              background: `repeating-conic-gradient(
                from 0deg,
                ${config.shadowColor} 0deg 2deg,
                transparent 2deg 15deg
              )`,
              animation: `actionLines-${position} 8s linear infinite`,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Classic benday halftone dots - primary layer */}
        {isActiveHome && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '250%',
              height: '250%',
              zIndex: 0,
              backgroundImage: `radial-gradient(
                circle,
                ${config.lightDot} 2.5px,
                transparent 2.5px
              )`,
              backgroundSize: '10px 10px',
              animation: `rotateComic-${position} 6s linear infinite`,
              pointerEvents: 'none',
              opacity: 0.6,
            }}
          />
        )}

        {/* Secondary offset dots for depth */}
        {isActiveHome && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '250%',
              height: '250%',
              zIndex: 0,
              backgroundImage: `radial-gradient(
                circle,
                ${config.accentColor} 1.5px,
                transparent 1.5px
              )`,
              backgroundSize: '10px 10px',
              backgroundPosition: '5px 5px',
              animation: `rotateComic-${position} 8s linear infinite reverse`,
              pointerEvents: 'none',
              opacity: 0.4,
            }}
          />
        )}

        {/* Burst/starburst effect behind white box */}
        {isActiveHome && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '120%',
              height: '120%',
              zIndex: 0,
              background: `conic-gradient(
                from 0deg,
                ${config.accentColor} 0deg,
                ${config.midColor} 15deg,
                ${config.accentColor} 30deg,
                ${config.midColor} 45deg,
                ${config.accentColor} 60deg,
                ${config.midColor} 75deg,
                ${config.accentColor} 90deg,
                ${config.midColor} 105deg,
                ${config.accentColor} 120deg,
                ${config.midColor} 135deg,
                ${config.accentColor} 150deg,
                ${config.midColor} 165deg,
                ${config.accentColor} 180deg,
                ${config.midColor} 195deg,
                ${config.accentColor} 210deg,
                ${config.midColor} 225deg,
                ${config.accentColor} 240deg,
                ${config.midColor} 255deg,
                ${config.accentColor} 270deg,
                ${config.midColor} 285deg,
                ${config.accentColor} 300deg,
                ${config.midColor} 315deg,
                ${config.accentColor} 330deg,
                ${config.midColor} 345deg,
                ${config.accentColor} 360deg
              )`,
              animation: `comicBurst-${position} 2s ease-in-out infinite`,
              pointerEvents: 'none',
              clipPath:
                'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
            }}
          />
        )}

        {/* Comic book style inner box */}
        <div
          className="h-[80%] w-[80%] bg-white rounded-sm relative"
          style={{
            zIndex: 1,
            boxShadow: isActiveHome ? `5px 5px 0 ${config.shadowColor}` : 'none',
            border: isActiveHome ? `3px solid ${config.outlineColor}` : 'none',
          }}
        >
          {/* Inner box halftone texture when active */}
          {isActiveHome && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundImage: `radial-gradient(
                  circle,
                  rgba(0,0,0,0.03) 1px,
                  transparent 1px
                )`,
                backgroundSize: '4px 4px',
                pointerEvents: 'none',
                borderRadius: '2px',
              }}
            />
          )}

          {positions.map((pos, index) => (
            <div
              key={index}
              className={`h-[20%] token-start-${position}-${index + 1} w-[20%] rounded-sm absolute ${
                pos === 'tl'
                  ? 'top-5 left-5'
                  : pos === 'tr'
                    ? 'top-5 right-5'
                    : pos === 'bl'
                      ? 'bottom-5 left-5'
                      : 'bottom-5 right-5'
              } ${config.bg} transition-all duration-300`}
              style={{
                animationName: isActiveHome ? `tokenJump-${position}` : 'none',
                animationDuration: '1.2s',
                animationTimingFunction: 'ease-in-out',
                animationIterationCount: 'infinite',
                animationDelay: `${index * 0.15}s`,
                border: `3px solid ${config.outlineColor}`,
                boxShadow: `3px 3px 0 ${config.shadowColor}, inset -2px -2px 0 ${config.shadowColor}`,
                background: `linear-gradient(135deg, ${config.lightDot} 0%, ${config.baseColor} 100%)`,
              }}
            />
          ))}
        </div>
      </div>
    </>
  )
}
