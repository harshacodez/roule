import React from 'react'

const RoyalCenterThemeComponent: React.FC = () => {
  return (
    <div className="h-[20%] w-[20%] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
      <div className="h-full w-full relative">
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-600 via-yellow-500 to-yellow-700 rounded-sm shadow-2xl">
          <div className="absolute inset-[3%] bg-gradient-to-br from-amber-900 to-amber-950"></div>
        </div>
        <div className="absolute inset-[3%]">
          {/* Blue section */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-blue"
            style={{
              clipPath: 'polygon(0 0, 50% 50%, 0 100%)',
              background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #1e40af 100%)',
            }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 left-[15%] text-yellow-300 text-xs opacity-80">
              𓀭
            </div>
          </div>
          {/* Red section */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-red"
            style={{
              clipPath: 'polygon(0 100%, 50% 50%, 100% 100%)',
              background: 'linear-gradient(135deg, #991b1b 0%, #dc2626 50%, #7f1d1d 100%)',
            }}
          >
            <div className="absolute bottom-[15%] left-1/2 -translate-x-1/2 text-yellow-300 text-xs opacity-80">
              𓊖
            </div>
          </div>
          {/* Yellow section */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-yellow"
            style={{
              clipPath: 'polygon(0 0, 50% 50%, 100% 0)',
              background: 'linear-gradient(135deg, #92400e 0%, #d97706 50%, #78350f 100%)',
            }}
          >
            <div className="absolute top-[15%] left-1/2 -translate-x-1/2 text-yellow-300 text-xs opacity-80">
              𓇳
            </div>
          </div>
          {/* Green section */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-green"
            style={{
              clipPath: 'polygon(100% 100%, 50% 50%, 100% 0)',
              background: 'linear-gradient(135deg, #0d9488 0%, #14b8a6 50%, #0f766e 100%)',
            }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 right-[15%] text-yellow-300 text-xs opacity-80">
              𓁟
            </div>
          </div>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[35%] h-[35%] flex items-center justify-center">
          <div className="relative w-full h-full bg-gradient-to-br from-yellow-600 via-yellow-500 to-amber-600 rounded-full shadow-lg border-2 border-yellow-700">
            <div className="absolute inset-[15%] bg-gradient-to-br from-amber-900 to-stone-900 rounded-full flex items-center justify-center">
              <span
                className="text-yellow-400 text-2xl font-bold"
                style={{ textShadow: '0 0 10px rgba(251, 191, 36, 0.5)' }}
              >
                𓂀
              </span>
            </div>
            <div className="absolute inset-0 opacity-30">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="absolute top-1/2 left-1/2 w-[2px] h-[60%] bg-gradient-to-t from-transparent to-yellow-400"
                  style={{
                    transform: `translate(-50%, -100%) rotate(${i * 45}deg)`,
                    transformOrigin: 'bottom center',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const RoyalCenterTheme = React.memo(RoyalCenterThemeComponent)
