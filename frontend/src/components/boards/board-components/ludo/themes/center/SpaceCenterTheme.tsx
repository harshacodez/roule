import React from 'react'

// Pre-computed static star positions for background
const BACKGROUND_STARS = [
  { w: 2.5, h: 2.5, top: 8, left: 12, opacity: 0.6 },
  { w: 1.5, h: 1.5, top: 22, left: 75, opacity: 0.8 },
  { w: 2.0, h: 2.0, top: 45, left: 30, opacity: 0.5 },
  { w: 1.8, h: 1.8, top: 68, left: 85, opacity: 0.7 },
  { w: 2.2, h: 2.2, top: 88, left: 18, opacity: 0.6 },
  { w: 1.2, h: 1.2, top: 15, left: 55, opacity: 0.9 },
  { w: 2.8, h: 2.8, top: 35, left: 92, opacity: 0.5 },
  { w: 1.5, h: 1.5, top: 72, left: 42, opacity: 0.8 },
  { w: 2.0, h: 2.0, top: 52, left: 8, opacity: 0.6 },
  { w: 1.8, h: 1.8, top: 28, left: 65, opacity: 0.7 },
  { w: 2.5, h: 2.5, top: 78, left: 72, opacity: 0.5 },
  { w: 1.2, h: 1.2, top: 42, left: 48, opacity: 0.9 },
  { w: 2.2, h: 2.2, top: 62, left: 22, opacity: 0.6 },
  { w: 1.5, h: 1.5, top: 95, left: 58, opacity: 0.8 },
  { w: 2.0, h: 2.0, top: 5, left: 38, opacity: 0.7 },
  { w: 1.8, h: 1.8, top: 85, left: 5, opacity: 0.6 },
  { w: 2.5, h: 2.5, top: 18, left: 88, opacity: 0.5 },
  { w: 1.2, h: 1.2, top: 58, left: 62, opacity: 0.9 },
  { w: 2.2, h: 2.2, top: 38, left: 15, opacity: 0.6 },
  { w: 1.5, h: 1.5, top: 92, left: 35, opacity: 0.8 },
  { w: 2.0, h: 2.0, top: 12, left: 28, opacity: 0.7 },
  { w: 1.8, h: 1.8, top: 75, left: 95, opacity: 0.6 },
  { w: 2.5, h: 2.5, top: 48, left: 78, opacity: 0.5 },
  { w: 1.2, h: 1.2, top: 32, left: 52, opacity: 0.9 },
  { w: 2.2, h: 2.2, top: 82, left: 48, opacity: 0.6 },
]

// Pre-computed star positions for blue section
const BLUE_STARS = [
  { top: 25, left: 20 },
  { top: 40, left: 35 },
  { top: 55, left: 25 },
  { top: 70, left: 40 },
  { top: 35, left: 45 },
  { top: 60, left: 30 },
]

// Pre-computed asteroid positions for red section
const RED_ASTEROIDS = [
  { w: 2.5, h: 2.5, top: 20, left: 30 },
  { w: 1.8, h: 1.8, top: 45, left: 55 },
  { w: 2.2, h: 2.2, top: 70, left: 40 },
  { w: 1.5, h: 1.5, top: 35, left: 70 },
  { w: 2.8, h: 2.8, top: 55, left: 25 },
  { w: 2.0, h: 2.0, top: 80, left: 60 },
  { w: 1.5, h: 1.5, top: 25, left: 50 },
  { w: 2.2, h: 2.2, top: 65, left: 75 },
]

// Pre-computed cosmic dust positions for purple section
const PURPLE_DUST = [
  { w: 1.5, h: 1.5, top: 28, left: 35 },
  { w: 2.0, h: 2.0, top: 52, left: 60 },
  { w: 1.8, h: 1.8, top: 75, left: 45 },
  { w: 1.2, h: 1.2, top: 40, left: 72 },
  { w: 2.5, h: 2.5, top: 62, left: 30 },
  { w: 1.5, h: 1.5, top: 85, left: 55 },
  { w: 2.0, h: 2.0, top: 35, left: 48 },
  { w: 1.8, h: 1.8, top: 70, left: 68 },
]

// Pre-computed center particle positions
const CENTER_PARTICLES = [
  { top: 20, left: 35, opacity: 0.7 },
  { top: 35, left: 65, opacity: 0.6 },
  { top: 50, left: 30, opacity: 0.8 },
  { top: 65, left: 55, opacity: 0.5 },
  { top: 30, left: 50, opacity: 0.7 },
  { top: 55, left: 40, opacity: 0.6 },
  { top: 70, left: 60, opacity: 0.8 },
  { top: 25, left: 45, opacity: 0.5 },
  { top: 45, left: 70, opacity: 0.7 },
  { top: 60, left: 25, opacity: 0.6 },
  { top: 75, left: 50, opacity: 0.8 },
  { top: 40, left: 35, opacity: 0.5 },
]

const SpaceCenterThemeComponent: React.FC = () => {
  return (
    <div className="h-[20%] w-[20%] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
      <div className="h-full w-full relative">
        {/* Deep space outer border with nebula glow */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-purple-900 to-black rounded-sm"
          style={{
            boxShadow: '0 0 30px rgba(99, 102, 241, 0.5), 0 0 60px rgba(168, 85, 247, 0.3)',
          }}
        >
          <div className="absolute inset-[3%] bg-gradient-to-br from-slate-900 via-indigo-950 to-black rounded-sm"></div>
        </div>

        {/* Twinkling stars background */}
        <div className="absolute inset-0 overflow-hidden">
          {BACKGROUND_STARS.map((star, i) => (
            <div
              key={i}
              className="absolute bg-white rounded-full"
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

        {/* Four triangular sections with cosmic colors */}
        <div className="absolute inset-[3%] rounded-sm overflow-hidden">
          {/* Left - Deep Blue Nebula */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-blue"
            style={{
              clipPath: 'polygon(0 0, 50% 50%, 0 100%)',
              background:
                'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 40%, #60a5fa 70%, #1e40af 100%)',
            }}
          >
            {/* Nebula glow */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background:
                  'radial-gradient(circle at 30% 30%, rgba(96, 165, 250, 0.8) 0%, transparent 60%)',
              }}
            ></div>
            {/* Floating stars */}
            <div className="absolute inset-0 opacity-60">
              {BLUE_STARS.map((star, i) => (
                <div
                  key={i}
                  className="absolute text-white text-xs"
                  style={{
                    top: `${star.top}%`,
                    left: `${star.left}%`,
                  }}
                >
                  ✦
                </div>
              ))}
            </div>
          </div>

          {/* Bottom - Red Mars */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-red"
            style={{
              clipPath: 'polygon(0 100%, 50% 50%, 100% 100%)',
              background:
                'linear-gradient(135deg, #7f1d1d 0%, #dc2626 40%, #f87171 70%, #991b1b 100%)',
            }}
          >
            {/* Mars glow */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background:
                  'radial-gradient(circle at 70% 70%, rgba(248, 113, 113, 0.8) 0%, transparent 60%)',
              }}
            ></div>
            {/* Asteroid belt */}
            <div className="absolute inset-0 opacity-50">
              {RED_ASTEROIDS.map((asteroid, i) => (
                <div
                  key={i}
                  className="absolute bg-gray-400 rounded-full"
                  style={{
                    width: `${asteroid.w}px`,
                    height: `${asteroid.h}px`,
                    top: `${asteroid.top}%`,
                    left: `${asteroid.left}%`,
                  }}
                ></div>
              ))}
            </div>
          </div>

          {/* Top - Golden Sun */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-yellow"
            style={{
              clipPath: 'polygon(0 0, 50% 50%, 100% 0)',
              background:
                'linear-gradient(135deg, #ca8a04 0%, #fbbf24 40%, #fde047 70%, #f59e0b 100%)',
            }}
          >
            {/* Solar flare glow */}
            <div
              className="absolute inset-0 opacity-50"
              style={{
                background:
                  'radial-gradient(circle at 50% 20%, rgba(253, 224, 71, 0.9) 0%, transparent 60%)',
              }}
            ></div>
            {/* Solar rays */}
            <div className="absolute inset-0 opacity-30">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div
                  key={i}
                  className="absolute top-[20%] left-1/2 w-[2px] h-[30%] bg-yellow-200"
                  style={{
                    transform: `translateX(-50%) rotate(${i * 45}deg)`,
                    transformOrigin: 'top center',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Right - Purple Space */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-green"
            style={{
              clipPath: 'polygon(100% 100%, 50% 50%, 100% 0)',
              background:
                'linear-gradient(135deg, #581c87 0%, #8b5cf6 40%, #a78bfa 70%, #6b21a8 100%)',
            }}
          >
            {/* Cosmic glow */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background:
                  'radial-gradient(circle at 70% 50%, rgba(167, 139, 250, 0.8) 0%, transparent 60%)',
              }}
            ></div>
            {/* Cosmic dust */}
            <div className="absolute inset-0 opacity-40">
              {PURPLE_DUST.map((dust, i) => (
                <div
                  key={i}
                  className="absolute bg-purple-300 rounded-full"
                  style={{
                    width: `${dust.w}px`,
                    height: `${dust.h}px`,
                    top: `${dust.top}%`,
                    left: `${dust.left}%`,
                  }}
                ></div>
              ))}
            </div>
          </div>
        </div>

        {/* Central cosmic portal/black hole - CLEAN VERSION */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40%] h-[40%] flex items-center justify-center">
          <div
            className="relative w-full h-full rounded-full"
            style={{
              background: 'radial-gradient(circle, #1e1b4b 0%, #0f172a 30%, #000000 60%)',
              boxShadow: `
                0 0 20px rgba(99, 102, 241, 0.8),
                0 0 40px rgba(168, 85, 247, 0.6),
                inset 0 0 30px rgba(0, 0, 0, 0.9)
              `,
            }}
          >
            {/* Swirling cosmic rings */}
            <div
              className="absolute inset-[10%] rounded-full border-2 border-indigo-500 opacity-40 animate-spin"
              style={{ animationDuration: '8s' }}
            ></div>
            <div
              className="absolute inset-[20%] rounded-full border-2 border-purple-500 opacity-30 animate-spin"
              style={{ animationDuration: '6s', animationDirection: 'reverse' }}
            ></div>
            <div
              className="absolute inset-[30%] rounded-full border-2 border-blue-500 opacity-20 animate-spin"
              style={{ animationDuration: '4s' }}
            ></div>

            {/* Central bright core */}
            <div
              className="absolute inset-[35%] rounded-full"
              style={{
                background: 'radial-gradient(circle, #ffffff 0%, #818cf8 50%, #4c1d95 100%)',
                boxShadow: '0 0 20px rgba(255, 255, 255, 0.8)',
              }}
            ></div>

            {/* Glowing particles */}
            <div className="absolute inset-0">
              {CENTER_PARTICLES.map((particle, i) => (
                <div
                  key={i}
                  className="absolute bg-white rounded-full"
                  style={{
                    width: '2px',
                    height: '2px',
                    top: `${particle.top}%`,
                    left: `${particle.left}%`,
                    opacity: particle.opacity,
                  }}
                ></div>
              ))}
            </div>
          </div>
        </div>

        {/* Shooting stars */}
        <div className="absolute top-[10%] right-[15%] w-12 h-[1px] bg-gradient-to-r from-white to-transparent opacity-60"></div>
        <div
          className="absolute bottom-[20%] left-[10%] w-8 h-[1px] bg-gradient-to-r from-cyan-300 to-transparent opacity-50"
          style={{ transform: 'rotate(-30deg)' }}
        ></div>
      </div>
    </div>
  )
}

export const SpaceCenterTheme = React.memo(SpaceCenterThemeComponent)
