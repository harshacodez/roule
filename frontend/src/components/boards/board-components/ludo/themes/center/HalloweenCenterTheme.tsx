import React from 'react'

const HalloweenCenterThemeComponent: React.FC = () => {
  return (
    <div className="h-[20%] w-[20%] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
      <div className="h-full w-full relative">
        {/* Outer spooky border with purple glow */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-purple-900 via-orange-600 to-black rounded-sm"
          style={{
            boxShadow: '0 0 20px rgba(147, 51, 234, 0.6), 0 0 40px rgba(234, 88, 12, 0.3)',
          }}
        >
          <div className="absolute inset-[3%] bg-gradient-to-br from-gray-900 via-purple-950 to-black rounded-sm"></div>
        </div>

        {/* Four triangular sections with Halloween colors */}
        <div className="absolute inset-[3%] rounded-sm overflow-hidden">
          {/* Left - Deep Purple (Witch) */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-blue"
            style={{
              clipPath: 'polygon(0 0, 50% 50%, 0 100%)',
              background: 'linear-gradient(135deg, #581c87 0%, #7c3aed 50%, #6b21a8 100%)',
            }}
          >
            {/* Eerie glow */}
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background:
                  'radial-gradient(circle at 30% 30%, rgba(167, 139, 250, 0.6) 0%, transparent 60%)',
              }}
            ></div>
            {/* Floating ghosts */}
            <div className="absolute inset-0 opacity-40">
              <div className="absolute top-[20%] left-[30%] text-white text-xs">👻</div>
              <div className="absolute top-[60%] left-[15%] text-white text-[8px]">👻</div>
            </div>
            <div className="absolute top-1/2 -translate-y-1/2 left-[20%] text-2xl opacity-90">
              🔮
            </div>
          </div>

          {/* Bottom - Blood Red (Vampire) */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-red"
            style={{
              clipPath: 'polygon(0 100%, 50% 50%, 100% 100%)',
              background: 'linear-gradient(135deg, #7f1d1d 0%, #dc2626 50%, #991b1b 100%)',
            }}
          >
            {/* Eerie glow */}
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background:
                  'radial-gradient(circle at 70% 70%, rgba(248, 113, 113, 0.6) 0%, transparent 60%)',
              }}
            ></div>
            {/* Blood drips effect */}
            <div className="absolute top-0 left-[30%] w-1 h-8 bg-gradient-to-b from-red-600 to-transparent opacity-60"></div>
            <div className="absolute top-0 left-[60%] w-1 h-6 bg-gradient-to-b from-red-600 to-transparent opacity-60"></div>
            <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 text-2xl opacity-90">
              🦇
            </div>
          </div>

          {/* Top - Pumpkin Orange (Jack-o'-lantern) */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-yellow"
            style={{
              clipPath: 'polygon(0 0, 50% 50%, 100% 0)',
              background: 'linear-gradient(135deg, #c2410c 0%, #f97316 50%, #ea580c 100%)',
            }}
          >
            {/* Eerie glow */}
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background:
                  'radial-gradient(circle at 50% 20%, rgba(251, 146, 60, 0.6) 0%, transparent 60%)',
              }}
            ></div>
            {/* Spooky bats */}
            <div className="absolute inset-0 opacity-40">
              <div className="absolute top-[15%] right-[25%] text-black text-xs">🦇</div>
              <div className="absolute top-[30%] right-[45%] text-black text-[8px]">🦇</div>
            </div>
            <div className="absolute top-[20%] left-1/2 -translate-x-1/2 text-2xl opacity-90">
              🎃
            </div>
          </div>

          {/* Right - Toxic Green (Monster) */}
          <div
            className="h-full w-full absolute top-0 left-0 ludo-home-green"
            style={{
              clipPath: 'polygon(100% 100%, 50% 50%, 100% 0)',
              background: 'linear-gradient(135deg, #14532d 0%, #22c55e 50%, #166534 100%)',
            }}
          >
            {/* Eerie glow */}
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background:
                  'radial-gradient(circle at 70% 50%, rgba(134, 239, 172, 0.6) 0%, transparent 60%)',
              }}
            ></div>
            {/* Slime drips */}
            <div className="absolute top-0 right-[30%] w-1 h-10 bg-gradient-to-b from-green-500 to-transparent opacity-60"></div>
            <div className="absolute top-1/2 -translate-y-1/2 right-[20%] text-2xl opacity-90">
              🧟
            </div>
          </div>
        </div>

        {/* Central spooky skull/pumpkin */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[38%] h-[38%] flex items-center justify-center">
          <div
            className="relative w-full h-full bg-gradient-to-br from-orange-600 via-orange-500 to-orange-700 rounded-full border-4 border-black"
            style={{
              boxShadow: '0 0 20px rgba(249, 115, 22, 0.6), inset 0 0 15px rgba(0, 0, 0, 0.5)',
            }}
          >
            {/* Pumpkin ridges */}
            <div className="absolute inset-0 overflow-hidden rounded-full">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="absolute top-0 bottom-0 w-[2px] bg-black opacity-30"
                  style={{
                    left: `${15 + i * 12}%`,
                  }}
                ></div>
              ))}
            </div>

            {/* Jack-o'-lantern face */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative w-full h-full">
                {/* Eyes */}
                <div className="absolute top-[30%] left-[25%] w-[15%] h-[15%]">
                  <div
                    className="w-full h-full bg-black"
                    style={{
                      clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                    }}
                  ></div>
                </div>
                <div className="absolute top-[30%] right-[25%] w-[15%] h-[15%]">
                  <div
                    className="w-full h-full bg-black"
                    style={{
                      clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                    }}
                  ></div>
                </div>

                {/* Nose */}
                <div className="absolute top-[45%] left-1/2 -translate-x-1/2 w-[12%] h-[10%]">
                  <div
                    className="w-full h-full bg-black"
                    style={{
                      clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                    }}
                  ></div>
                </div>

                {/* Mouth */}
                <div
                  className="absolute bottom-[25%] left-1/2 -translate-x-1/2 w-[50%] h-[15%] bg-black rounded-b-full"
                  style={{
                    clipPath:
                      'polygon(0% 0%, 15% 100%, 25% 0%, 40% 100%, 50% 0%, 60% 100%, 75% 0%, 85% 100%, 100% 0%, 100% 50%, 0% 50%)',
                  }}
                ></div>
              </div>
            </div>

            {/* Inner glow effect */}
            <div
              className="absolute inset-[20%] rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(255, 237, 0, 0.4) 0%, transparent 70%)',
              }}
            ></div>

            {/* Pumpkin stem */}
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-2 h-3 bg-green-800 rounded-t"></div>
          </div>
        </div>

        {/* Floating spooky elements */}
        <div className="absolute top-[5%] right-[5%] text-xs opacity-60 animate-pulse">🕷️</div>
        <div
          className="absolute bottom-[8%] left-[8%] text-xs opacity-60 animate-pulse"
          style={{ animationDelay: '0.5s' }}
        >
          🕸️
        </div>
      </div>
    </div>
  )
}

export const HalloweenCenterTheme = React.memo(HalloweenCenterThemeComponent)
