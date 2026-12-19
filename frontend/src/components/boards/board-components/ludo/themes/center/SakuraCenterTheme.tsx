import React from 'react'

// Pre-computed static petal positions
const FLOATING_PETALS = [
  { top: 10, left: 15, size: 10, opacity: 0.5 },
  { top: 25, left: 75, size: 8, opacity: 0.6 },
  { top: 45, left: 30, size: 12, opacity: 0.4 },
  { top: 60, left: 85, size: 9, opacity: 0.7 },
  { top: 80, left: 20, size: 11, opacity: 0.5 },
  { top: 15, left: 50, size: 7, opacity: 0.6 },
  { top: 35, left: 90, size: 10, opacity: 0.5 },
  { top: 70, left: 45, size: 8, opacity: 0.7 },
  { top: 90, left: 70, size: 9, opacity: 0.4 },
  { top: 5, left: 35, size: 11, opacity: 0.6 },
  { top: 55, left: 10, size: 8, opacity: 0.5 },
  { top: 85, left: 55, size: 10, opacity: 0.7 },
]

// Pre-computed flower positions for left section
const LEFT_FLOWERS = [
  { top: 30, left: 25, rotation: 45 },
  { top: 50, left: 35, rotation: 120 },
  { top: 70, left: 20, rotation: 200 },
  { top: 40, left: 45, rotation: 80 },
  { top: 60, left: 30, rotation: 280 },
]

// Pre-computed center petal positions
const CENTER_PETALS = [
  { top: 25, left: 30 },
  { top: 40, left: 65 },
  { top: 55, left: 25 },
  { top: 70, left: 55 },
  { top: 35, left: 50 },
  { top: 60, left: 40 },
]

const SakuraCenterThemeComponent: React.FC = () => {
  return (
    <div className="h-[20%] w-[20%] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
      <div className="h-full w-full relative">
        {/* Outer bamboo border with paper texture */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-amber-100 via-orange-50 to-red-100 rounded-sm"
          style={{
            boxShadow: '0 0 20px rgba(220, 38, 38, 0.3), inset 0 0 30px rgba(254, 243, 199, 0.5)',
          }}
        >
          <div className="absolute inset-[3%] bg-gradient-to-br from-stone-50 via-amber-50 to-stone-100 rounded-sm"></div>
        </div>

        {/* Floating cherry blossom petals */}
        <div className="absolute inset-0 overflow-hidden">
          {FLOATING_PETALS.map((petal, i) => (
            <div
              key={i}
              className="absolute"
              style={{
                top: `${petal.top}%`,
                left: `${petal.left}%`,
                fontSize: `${petal.size}px`,
                opacity: petal.opacity,
                color: i % 3 === 0 ? '#fecdd3' : i % 3 === 1 ? '#fbcfe8' : '#fde4e8',
              }}
            >
              🌸
            </div>
          ))}
        </div>

        {/* Four triangular sections with zen colors */}
        <div className="absolute inset-[3%] rounded-sm overflow-hidden">
          {/* Left - Cherry Blossom Pink (Blue position) */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-blue"
            style={{
              clipPath: 'polygon(0 0, 50% 50%, 0 100%)',
              background: 'linear-gradient(135deg, #fecdd3 0%, #fda4af 50%, #fb7185 100%)',
            }}
          >
            {/* Soft glow */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background:
                  'radial-gradient(circle at 30% 30%, rgba(254, 205, 211, 0.8) 0%, transparent 60%)',
              }}
            ></div>
            {/* Cherry blossom pattern */}
            <div className="absolute inset-0 opacity-30">
              {LEFT_FLOWERS.map((flower, i) => (
                <div
                  key={i}
                  className="absolute text-white"
                  style={{
                    top: `${flower.top}%`,
                    left: `${flower.left}%`,
                    fontSize: '10px',
                    transform: `rotate(${flower.rotation}deg)`,
                  }}
                >
                  ❀
                </div>
              ))}
            </div>
          </div>

          {/* Bottom - Crimson Red (Samurai) */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-red"
            style={{
              clipPath: 'polygon(0 100%, 50% 50%, 100% 100%)',
              background: 'linear-gradient(135deg, #991b1b 0%, #dc2626 50%, #b91c1c 100%)',
            }}
          >
            {/* Metallic sheen */}
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.4) 0%, transparent 50%, rgba(255,255,255,0.2) 100%)',
              }}
            ></div>
            {/* Katana blade shine */}
            <div className="absolute inset-0 opacity-40">
              <div
                className="absolute top-1/2 left-0 w-full h-[2px] bg-white"
                style={{
                  transform: 'translateY(-50%) rotate(-15deg)',
                  boxShadow: '0 0 10px rgba(255, 255, 255, 0.8)',
                }}
              ></div>
            </div>
          </div>

          {/* Top - Golden Sunrise */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-yellow"
            style={{
              clipPath: 'polygon(0 0, 50% 50%, 100% 0)',
              background: 'linear-gradient(135deg, #fbbf24 0%, #fde047 50%, #facc15 100%)',
            }}
          >
            {/* Sun rays */}
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background:
                  'radial-gradient(circle at 50% 20%, rgba(253, 224, 71, 0.9) 0%, transparent 60%)',
              }}
            ></div>
            {/* Zen circle pattern */}
            <div className="absolute inset-0 opacity-20">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="absolute border-2 border-white rounded-full"
                  style={{
                    width: `${20 + i * 10}px`,
                    height: `${20 + i * 10}px`,
                    top: '20%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                  }}
                ></div>
              ))}
            </div>
          </div>

          {/* Right - Bamboo Green */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-green"
            style={{
              clipPath: 'polygon(100% 100%, 50% 50%, 100% 0)',
              background: 'linear-gradient(135deg, #15803d 0%, #22c55e 50%, #16a34a 100%)',
            }}
          >
            {/* Bamboo texture */}
            <div className="absolute inset-0 opacity-30">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="absolute w-[2px] h-full bg-green-800"
                  style={{
                    left: `${20 + i * 20}%`,
                  }}
                ></div>
              ))}
            </div>
            {/* Bamboo segments */}
            <div className="absolute inset-0 opacity-20">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="absolute w-full h-[2px] bg-green-900"
                  style={{
                    top: `${25 + i * 25}%`,
                  }}
                ></div>
              ))}
            </div>
          </div>
        </div>

        {/* Central enso circle (zen circle) with crossed katanas */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40%] h-[40%] flex items-center justify-center">
          {/* Outer enso circle */}
          <div
            className="relative w-full h-full rounded-full border-4 border-stone-800"
            style={{
              background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #fef3c7 100%)',
              boxShadow: '0 0 20px rgba(120, 53, 15, 0.4), inset 0 0 20px rgba(254, 243, 199, 0.6)',
            }}
          >
            {/* Inner zen circle - incomplete brush stroke */}
            <div
              className="absolute inset-[15%] rounded-full border-[6px] border-stone-700"
              style={{
                clipPath:
                  'polygon(0% 0%, 100% 0%, 100% 100%, 85% 100%, 85% 15%, 15% 15%, 15% 85%, 0% 85%)',
                opacity: 0.8,
              }}
            ></div>

            {/* Crossed katanas */}
            <div className="absolute inset-0 flex items-center justify-center">
              {/* First katana */}
              <div
                className="absolute w-[70%] h-[3px] bg-gradient-to-r from-gray-400 via-gray-200 to-gray-400 rounded-full"
                style={{
                  transform: 'rotate(-45deg)',
                  boxShadow: '0 0 8px rgba(255, 255, 255, 0.8)',
                }}
              >
                {/* Katana handle */}
                <div className="absolute right-0 w-[25%] h-[6px] bg-red-900 -top-[1.5px] rounded-r"></div>
                {/* Guard */}
                <div className="absolute right-[24%] w-[8px] h-[10px] bg-yellow-700 -top-[3.5px] rounded"></div>
              </div>

              {/* Second katana */}
              <div
                className="absolute w-[70%] h-[3px] bg-gradient-to-r from-gray-400 via-gray-200 to-gray-400 rounded-full"
                style={{
                  transform: 'rotate(45deg)',
                  boxShadow: '0 0 8px rgba(255, 255, 255, 0.8)',
                }}
              >
                {/* Katana handle */}
                <div className="absolute right-0 w-[25%] h-[6px] bg-red-900 -top-[1.5px] rounded-r"></div>
                {/* Guard */}
                <div className="absolute right-[24%] w-[8px] h-[10px] bg-yellow-700 -top-[3.5px] rounded"></div>
              </div>
            </div>

            {/* Cherry blossom petals around center */}
            <div className="absolute inset-0">
              {CENTER_PETALS.map((petal, i) => (
                <div
                  key={i}
                  className="absolute text-pink-400"
                  style={{
                    top: `${petal.top}%`,
                    left: `${petal.left}%`,
                    fontSize: '8px',
                    opacity: 0.6,
                  }}
                >
                  🌸
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bamboo corner decorations */}
        <div className="absolute top-[8%] left-[8%] w-1 h-8 bg-green-800 opacity-60 rounded"></div>
        <div className="absolute top-[8%] right-[8%] w-1 h-8 bg-green-800 opacity-60 rounded"></div>
        <div className="absolute bottom-[8%] left-[8%] w-1 h-8 bg-green-800 opacity-60 rounded"></div>
        <div className="absolute bottom-[8%] right-[8%] w-1 h-8 bg-green-800 opacity-60 rounded"></div>
      </div>
    </div>
  )
}

export const SakuraCenterTheme = React.memo(SakuraCenterThemeComponent)
