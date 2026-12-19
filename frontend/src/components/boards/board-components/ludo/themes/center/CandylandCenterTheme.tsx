import React from 'react'

// Pre-computed static sprinkle positions for each section
const BLUE_SPRINKLES = [
  { w: 3.5, h: 8, hue: 330, top: 18, left: 25, rotation: 45 },
  { w: 2.8, h: 6, hue: 60, top: 42, left: 38, rotation: 120 },
  { w: 4.0, h: 10, hue: 180, top: 68, left: 22, rotation: 200 },
  { w: 3.2, h: 7, hue: 280, top: 35, left: 45, rotation: 80 },
  { w: 2.5, h: 5, hue: 120, top: 55, left: 32, rotation: 160 },
]

const RED_SPRINKLES = [
  { w: 3.0, h: 9, hue: 200, top: 22, left: 35, rotation: 65 },
  { w: 3.8, h: 6, hue: 90, top: 48, left: 55, rotation: 140 },
  { w: 2.5, h: 8, hue: 300, top: 72, left: 42, rotation: 220 },
  { w: 4.2, h: 7, hue: 30, top: 38, left: 62, rotation: 95 },
  { w: 3.5, h: 5, hue: 150, top: 58, left: 48, rotation: 180 },
]

const YELLOW_SPRINKLES = [
  { w: 3.2, h: 7, hue: 260, top: 20, left: 28, rotation: 55 },
  { w: 2.8, h: 9, hue: 120, top: 45, left: 52, rotation: 130 },
  { w: 4.0, h: 6, hue: 350, top: 32, left: 68, rotation: 210 },
  { w: 3.5, h: 8, hue: 180, top: 25, left: 45, rotation: 85 },
  { w: 2.5, h: 5, hue: 40, top: 38, left: 38, rotation: 170 },
]

const GREEN_SPRINKLES = [
  { w: 3.8, h: 8, hue: 320, top: 25, left: 32, rotation: 70 },
  { w: 3.0, h: 6, hue: 50, top: 52, left: 48, rotation: 145 },
  { w: 2.5, h: 10, hue: 200, top: 38, left: 65, rotation: 230 },
  { w: 4.0, h: 7, hue: 280, top: 62, left: 55, rotation: 100 },
  { w: 3.2, h: 5, hue: 100, top: 45, left: 40, rotation: 190 },
]

const CandylandCenterThemeComponent: React.FC = () => {
  return (
    <div className="h-[20%] w-[20%] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
      <div className="h-full w-full relative">
        {/* Outer candy wrapper border with shimmer */}
        <div className="absolute inset-0 bg-gradient-to-br from-pink-400 via-purple-400 to-blue-400 rounded-lg shadow-2xl">
          <div className="absolute inset-[3%] bg-gradient-to-br from-pink-300 via-yellow-200 to-cyan-300 rounded-lg"></div>
        </div>

        {/* Four triangular sections with candy colors */}
        <div className="absolute inset-[3%] rounded-lg overflow-hidden">
          {/* Left - Bubblegum Blue */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-blue"
            style={{
              clipPath: 'polygon(0 0, 50% 50%, 0 100%)',
              background: 'linear-gradient(135deg, #60a5fa 0%, #93c5fd 50%, #3b82f6 100%)',
            }}
          >
            {/* Candy shine effect */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background:
                  'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8) 0%, transparent 60%)',
              }}
            ></div>
            {/* Sprinkles */}
            <div className="absolute inset-0 opacity-60">
              {BLUE_SPRINKLES.map((sprinkle, i) => (
                <div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    width: `${sprinkle.w}px`,
                    height: `${sprinkle.h}px`,
                    background: `hsl(${sprinkle.hue}, 80%, 70%)`,
                    top: `${sprinkle.top}%`,
                    left: `${sprinkle.left}%`,
                    transform: `rotate(${sprinkle.rotation}deg)`,
                  }}
                ></div>
              ))}
            </div>
            <div className="absolute top-1/2 -translate-y-1/2 left-[20%] text-2xl">🍭</div>
          </div>

          {/* Bottom - Cherry Red */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-red"
            style={{
              clipPath: 'polygon(0 100%, 50% 50%, 100% 100%)',
              background: 'linear-gradient(135deg, #f87171 0%, #fca5a5 50%, #ef4444 100%)',
            }}
          >
            {/* Candy shine effect */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background:
                  'radial-gradient(circle at 70% 70%, rgba(255,255,255,0.8) 0%, transparent 60%)',
              }}
            ></div>
            {/* Sprinkles */}
            <div className="absolute inset-0 opacity-60">
              {RED_SPRINKLES.map((sprinkle, i) => (
                <div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    width: `${sprinkle.w}px`,
                    height: `${sprinkle.h}px`,
                    background: `hsl(${sprinkle.hue}, 80%, 70%)`,
                    top: `${sprinkle.top}%`,
                    left: `${sprinkle.left}%`,
                    transform: `rotate(${sprinkle.rotation}deg)`,
                  }}
                ></div>
              ))}
            </div>
            <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 text-2xl">🍬</div>
          </div>

          {/* Top - Lemon Yellow */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-yellow"
            style={{
              clipPath: 'polygon(0 0, 50% 50%, 100% 0)',
              background: 'linear-gradient(135deg, #fbbf24 0%, #fde047 50%, #f59e0b 100%)',
            }}
          >
            {/* Candy shine effect */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background:
                  'radial-gradient(circle at 50% 20%, rgba(255,255,255,0.8) 0%, transparent 60%)',
              }}
            ></div>
            {/* Sprinkles */}
            <div className="absolute inset-0 opacity-60">
              {YELLOW_SPRINKLES.map((sprinkle, i) => (
                <div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    width: `${sprinkle.w}px`,
                    height: `${sprinkle.h}px`,
                    background: `hsl(${sprinkle.hue}, 80%, 70%)`,
                    top: `${sprinkle.top}%`,
                    left: `${sprinkle.left}%`,
                    transform: `rotate(${sprinkle.rotation}deg)`,
                  }}
                ></div>
              ))}
            </div>
            <div className="absolute top-[20%] left-1/2 -translate-x-1/2 text-2xl">🍋</div>
          </div>

          {/* Right - Mint Green */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-green"
            style={{
              clipPath: 'polygon(100% 100%, 50% 50%, 100% 0)',
              background: 'linear-gradient(135deg, #4ade80 0%, #86efac 50%, #22c55e 100%)',
            }}
          >
            {/* Candy shine effect */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background:
                  'radial-gradient(circle at 70% 50%, rgba(255,255,255,0.8) 0%, transparent 60%)',
              }}
            ></div>
            {/* Sprinkles */}
            <div className="absolute inset-0 opacity-60">
              {GREEN_SPRINKLES.map((sprinkle, i) => (
                <div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    width: `${sprinkle.w}px`,
                    height: `${sprinkle.h}px`,
                    background: `hsl(${sprinkle.hue}, 80%, 70%)`,
                    top: `${sprinkle.top}%`,
                    left: `${sprinkle.left}%`,
                    transform: `rotate(${sprinkle.rotation}deg)`,
                  }}
                ></div>
              ))}
            </div>
            <div className="absolute top-1/2 -translate-y-1/2 right-[20%] text-2xl">🍀</div>
          </div>
        </div>

        {/* Central lollipop/candy logo */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40%] h-[40%] flex items-center justify-center">
          <div className="relative w-full h-full">
            {/* Striped lollipop effect */}
            <div
              className="w-full h-full rounded-full relative overflow-hidden"
              style={{
                background:
                  'conic-gradient(from 0deg, #ec4899 0deg 45deg, #ffffff 45deg 90deg, #f97316 90deg 135deg, #ffffff 135deg 180deg, #8b5cf6 180deg 225deg, #ffffff 225deg 270deg, #3b82f6 270deg 315deg, #ffffff 315deg 360deg)',
              }}
            >
              {/* Glossy candy shine */}
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.3) 30%, transparent 60%)',
                }}
              ></div>

              {/* Inner circle */}
              <div className="absolute inset-[30%] bg-gradient-to-br from-pink-400 via-purple-400 to-blue-400 rounded-full flex items-center justify-center shadow-lg">
                <div className="absolute inset-[20%] bg-white rounded-full flex items-center justify-center">
                  {/* Candy heart center */}
                  <span className="text-4xl">🍬</span>
                </div>
              </div>
            </div>

            {/* Sparkles around candy */}
            <div className="absolute -top-1 -right-1 text-yellow-300 text-xs">✨</div>
            <div className="absolute -bottom-1 -left-1 text-pink-300 text-xs">✨</div>
            <div className="absolute top-0 left-0 text-cyan-300 text-xs">✨</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const CandylandCenterTheme = React.memo(CandylandCenterThemeComponent)
