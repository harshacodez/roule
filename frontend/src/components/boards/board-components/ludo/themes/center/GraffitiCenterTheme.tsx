import React from 'react'

// Pre-computed static particle positions for each section
const BLUE_PARTICLES = [
  { w: 2.5, h: 1.8, top: 20, left: 15 },
  { w: 1.5, h: 2.8, top: 55, left: 30 },
  { w: 2.2, h: 2.0, top: 35, left: 45 },
  { w: 1.8, h: 2.5, top: 70, left: 25 },
  { w: 2.8, h: 1.5, top: 45, left: 18 },
  { w: 1.2, h: 2.2, top: 80, left: 35 },
]

const RED_PARTICLES = [
  { w: 2.0, h: 2.5, top: 25, left: 20 },
  { w: 2.8, h: 1.5, top: 60, left: 35 },
  { w: 1.5, h: 2.2, top: 40, left: 50 },
  { w: 2.5, h: 2.0, top: 75, left: 30 },
  { w: 1.8, h: 2.8, top: 50, left: 22 },
  { w: 2.2, h: 1.8, top: 85, left: 40 },
]

const YELLOW_PARTICLES = [
  { w: 1.8, h: 2.2, top: 22, left: 25 },
  { w: 2.5, h: 1.8, top: 58, left: 40 },
  { w: 2.0, h: 2.5, top: 38, left: 55 },
  { w: 1.5, h: 2.0, top: 72, left: 35 },
  { w: 2.8, h: 1.5, top: 48, left: 28 },
  { w: 2.2, h: 2.2, top: 82, left: 45 },
]

const GREEN_PARTICLES = [
  { w: 2.2, h: 2.0, top: 28, left: 30 },
  { w: 1.5, h: 2.8, top: 62, left: 45 },
  { w: 2.5, h: 1.5, top: 42, left: 60 },
  { w: 2.0, h: 2.5, top: 78, left: 40 },
  { w: 1.8, h: 2.2, top: 52, left: 32 },
  { w: 2.8, h: 1.8, top: 88, left: 50 },
]


const GraffitiCenterThemeComponent: React.FC = () => {
  return (
    <div className="h-[20%] w-[20%] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
      <div className="h-full w-full relative">
        <div
          className="absolute inset-0 bg-black rounded-sm shadow-2xl"
          style={{
            boxShadow: '8px 8px 0px rgba(0,0,0,0.3), 12px 12px 25px rgba(0,0,0,0.5)',
          }}
        >
          <div className="absolute inset-[4%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-sm"></div>
        </div>
        <div className="absolute inset-[4%]">
          {/* Blue section */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-blue"
            style={{
              clipPath: 'polygon(0 0, 50% 50%, 0 100%)',
              background:
                'linear-gradient(135deg, #1e40af 0%, #3b82f6 40%, #60a5fa 70%, #2563eb 100%)',
            }}
          >
            <div className="absolute inset-0 opacity-20">
              {BLUE_PARTICLES.map((p, i) => (
                <div
                  key={i}
                  className="absolute bg-white rounded-full"
                  style={{
                    width: `${p.w}px`,
                    height: `${p.h}px`,
                    top: `${p.top}%`,
                    left: `${p.left}%`,
                    opacity: 0.4,
                  }}
                ></div>
              ))}
            </div>
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.6) 0%, transparent 50%)',
              }}
            ></div>
            <div
              className="absolute top-1/2 -translate-y-1/2 left-[20%] text-white text-lg font-black opacity-90"
              style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
            >
              ★
            </div>
          </div>
          {/* Red section */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-red"
            style={{
              clipPath: 'polygon(0 100%, 50% 50%, 100% 100%)',
              background:
                'linear-gradient(135deg, #991b1b 0%, #dc2626 40%, #ef4444 70%, #b91c1c 100%)',
            }}
          >
            <div className="absolute inset-0 opacity-20">
              {RED_PARTICLES.map((p, i) => (
                <div
                  key={i}
                  className="absolute bg-white rounded-full"
                  style={{
                    width: `${p.w}px`,
                    height: `${p.h}px`,
                    top: `${p.top}%`,
                    left: `${p.left}%`,
                    opacity: 0.4,
                  }}
                ></div>
              ))}
            </div>
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background: 'linear-gradient(135deg, transparent 50%, rgba(255,255,255,0.6) 100%)',
              }}
            ></div>
            <div
              className="absolute bottom-[20%] left-1/2 -translate-x-1/2 text-white text-lg font-black opacity-90"
              style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
            >
              ★
            </div>
          </div>
          {/* Yellow section */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-yellow"
            style={{
              clipPath: 'polygon(0 0, 50% 50%, 100% 0)',
              background:
                'linear-gradient(135deg, #ca8a04 0%, #eab308 40%, #fbbf24 70%, #d97706 100%)',
            }}
          >
            <div className="absolute inset-0 opacity-20">
              {YELLOW_PARTICLES.map((p, i) => (
                <div
                  key={i}
                  className="absolute bg-white rounded-full"
                  style={{
                    width: `${p.w}px`,
                    height: `${p.h}px`,
                    top: `${p.top}%`,
                    left: `${p.left}%`,
                    opacity: 0.4,
                  }}
                ></div>
              ))}
            </div>
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background: 'linear-gradient(135deg, transparent 50%, rgba(255,255,255,0.6) 100%)',
              }}
            ></div>
            <div
              className="absolute top-[20%] left-1/2 -translate-x-1/2 text-white text-lg font-black opacity-90"
              style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
            >
              ★
            </div>
          </div>
          {/* Green section */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-green"
            style={{
              clipPath: 'polygon(100% 100%, 50% 50%, 100% 0)',
              background:
                'linear-gradient(135deg, #15803d 0%, #16a34a 40%, #22c55e 70%, #14532d 100%)',
            }}
          >
            <div className="absolute inset-0 opacity-20">
              {GREEN_PARTICLES.map((p, i) => (
                <div
                  key={i}
                  className="absolute bg-white rounded-full"
                  style={{
                    width: `${p.w}px`,
                    height: `${p.h}px`,
                    top: `${p.top}%`,
                    left: `${p.left}%`,
                    opacity: 0.4,
                  }}
                ></div>
              ))}
            </div>
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.6) 0%, transparent 50%)',
              }}
            ></div>
            <div
              className="absolute top-1/2 -translate-y-1/2 right-[20%] text-white text-lg font-black opacity-90"
              style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
            >
              ★
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const GraffitiCenterTheme = React.memo(GraffitiCenterThemeComponent)
