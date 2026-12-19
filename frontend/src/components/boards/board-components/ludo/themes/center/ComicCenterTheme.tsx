import useGameStore from '@/stores/gameStore'
import { useLudoStore } from '@/stores/ludoStore'
import React from 'react'

const ComicCenterThemeComponent: React.FC = () => {
  const gameStore = useGameStore()
  const ludoStore = useLudoStore()

  const currentPlayerColor = ludoStore.ludoPlayers.find(
    (player) => player.playerId === gameStore.currentPlayerUid
  )?.color

  // Comic book color config matching ComicTheme
  const colorConfig = {
    blue: {
      baseColor: '#1e3a5f',
      midColor: '#2d5a8a',
      lightDot: '#4a7ab5',
      accentColor: '#6b9fd4',
      shadowColor: '#0f1d2f',
      outlineColor: '#0a1420',
    },
    yellow: {
      baseColor: '#8b6914',
      midColor: '#a8801a',
      lightDot: '#c9a227',
      accentColor: '#e6bc3a',
      shadowColor: '#4a3608',
      outlineColor: '#2d2005',
    },
    red: {
      baseColor: '#8b1a1a',
      midColor: '#a82828',
      lightDot: '#c94444',
      accentColor: '#e65c5c',
      shadowColor: '#3d0c0c',
      outlineColor: '#280808',
    },
    green: {
      baseColor: '#1a5c2e',
      midColor: '#238b3f',
      lightDot: '#3d9955',
      accentColor: '#52b86c',
      shadowColor: '#0d2e17',
      outlineColor: '#081a0e',
    },
  }

  const triangles = [
    { color: 'blue', clipPath: 'polygon(0 0, 50% 50%, 0 100%)', className: 'ludo-home-blue' },
    { color: 'red', clipPath: 'polygon(0 100%, 50% 50%, 100% 100%)', className: 'ludo-home-red' },
    {
      color: 'green',
      clipPath: 'polygon(100% 100%, 50% 50%, 100% 0)',
      className: 'ludo-home-green',
    },
    { color: 'yellow', clipPath: 'polygon(0 0, 50% 50%, 100% 0)', className: 'ludo-home-yellow' },
  ]

  return (
    <>
      <style>
        {`
          @keyframes centerPulse {
            0%, 100% {
              transform: scale(1);
            }
            50% {
              transform: scale(1.03);
            }
          }
          
          @keyframes triangleGlow {
            0%, 100% {
              filter: brightness(1);
            }
            50% {
              filter: brightness(1.15);
            }
          }
          
          @keyframes dotSpin {
            0% {
              background-position: 0 0;
            }
            100% {
              background-position: 20px 20px;
            }
          }
        `}
      </style>

      <div
        className="h-[20%] w-[20%] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{
          filter: 'drop-shadow(4px 4px 0 rgba(0,0,0,0.4))',
        }}
      >
        <div className="h-full w-full relative">
          {triangles.map(({ color, clipPath, className }) => {
            const config = colorConfig[color as keyof typeof colorConfig]
            const isActive = currentPlayerColor === color

            return (
              <div
                key={color}
                className={`h-full w-full absolute top-0 left-0 ${className}`}
                style={{
                  clipPath,
                  background: `linear-gradient(135deg, ${config.lightDot} 0%, ${config.baseColor} 100%)`,
                  animation: isActive ? 'triangleGlow 1.5s ease-in-out infinite' : 'none',
                }}
              >
                {/* Halftone dots overlay */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundImage: `radial-gradient(
                      circle,
                      ${config.accentColor} 1.5px,
                      transparent 1.5px
                    )`,
                    backgroundSize: '6px 6px',
                    opacity: 0.5,
                    animation: isActive ? 'dotSpin 2s linear infinite' : 'none',
                  }}
                />

                {/* Secondary shadow dots */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundImage: `radial-gradient(
                      circle,
                      ${config.shadowColor} 1px,
                      transparent 1px
                    )`,
                    backgroundSize: '6px 6px',
                    backgroundPosition: '3px 3px',
                    opacity: 0.3,
                  }}
                />

                {/* Active indicator - action lines */}
                {isActive && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: `repeating-linear-gradient(
                        ${color === 'blue' ? '90deg' : color === 'yellow' ? '180deg' : color === 'red' ? '0deg' : '270deg'},
                        transparent,
                        transparent 4px,
                        ${config.shadowColor} 4px,
                        ${config.shadowColor} 5px
                      )`,
                      opacity: 0.25,
                    }}
                  />
                )}

                {/* Inner edge highlight */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    boxShadow: `inset 2px 2px 0 ${config.accentColor}40, inset -2px -2px 0 ${config.shadowColor}`,
                  }}
                />
              </div>
            )
          })}

          {/* Center point with comic style */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '12px',
              height: '12px',
              backgroundColor: '#1a1a1a',
              borderRadius: '50%',
              border: '2px solid #0a0a0a',
              boxShadow: '2px 2px 0 rgba(0,0,0,0.5)',
              zIndex: 10,
            }}
          />

          {/* Outline borders between triangles */}
          <svg
            className="absolute top-0 left-0 w-full h-full"
            viewBox="0 0 100 100"
            style={{ zIndex: 5 }}
          >
            {/* Diagonal lines from corners to center */}
            <line x1="0" y1="0" x2="50" y2="50" stroke="#0a0a0a" strokeWidth="2" />
            <line x1="100" y1="0" x2="50" y2="50" stroke="#0a0a0a" strokeWidth="2" />
            <line x1="0" y1="100" x2="50" y2="50" stroke="#0a0a0a" strokeWidth="2" />
            <line x1="100" y1="100" x2="50" y2="50" stroke="#0a0a0a" strokeWidth="2" />

            {/* Outer border */}
            <rect x="1" y="1" width="98" height="98" fill="none" stroke="#0a0a0a" strokeWidth="3" />
          </svg>
        </div>
      </div>
    </>
  )
}

export const ComicCenterTheme = React.memo(ComicCenterThemeComponent)
