import React from 'react'

const DefaultCenterThemeComponent: React.FC = () => {
  return (
    <div className="h-[20%] w-[20%] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
      <div className="h-full w-full relative">
        <div
          className="h-full w-full bg-[#155dfc] absolute top-0 left-0 ludo-home-blue"
          style={{ clipPath: 'polygon(0 0, 50% 50%, 0 100%)' }}
        ></div>
        <div
          className="h-full w-full bg-[#e7000b] absolute top-0 left-0 ludo-home-red"
          style={{
            clipPath: 'polygon(0 100%, 50% 50%, 100% 100%)',
          }}
        ></div>
        <div
          className="h-full w-full bg-[#00a63e] absolute top-0 left-0 ludo-home-green"
          style={{
            clipPath: 'polygon(100% 100%, 50% 50%, 100% 0)',
          }}
        ></div>
        <div
          className="h-full w-full bg-[#d08700] absolute top-0 left-0 ludo-home-yellow"
          style={{
            clipPath: 'polygon(0 0, 50% 50%, 100% 0)',
          }}
        ></div>
      </div>
    </div>
  )
}

export const DefaultCenterTheme = React.memo(DefaultCenterThemeComponent)
