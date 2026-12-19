import React from 'react'
import LudoTile from './LudoTile'

const LudoPathComponent: React.FC<{ theme?: string }> = ({ theme }) => {
  return (
    <>
      <div className="w-[20%] h-[40%] absolute top-0 left-[40%] bg-white grid grid-cols-3 grid-rows-6">
        {Array.from({ length: 18 }).map((_, index) => (
          <LudoTile key={index} position={index} theme={theme} />
        ))}
      </div>
      <div className="w-[20%] h-[40%] absolute top-[40%] right-0 rotate-90 -translate-x-1/2 -translate-y-1/4 bg-white grid grid-cols-3 grid-rows-6">
        {Array.from({ length: 18 }).map((_, index) => (
          <LudoTile key={index} position={18 + index} theme={theme} />
        ))}
      </div>

      <div className="w-[20%] h-[40%] absolute bottom-0 left-[40%] bg-white grid grid-cols-3 grid-rows-6">
        {Array.from({ length: 18 }).map((_, index) => (
          <LudoTile key={index} position={36 + index} theme={theme} />
        ))}
      </div>

      <div className="w-[20%] h-[40%] absolute top-[40%] left-0 rotate-90 translate-x-1/2 -translate-y-1/4 bg-white grid grid-cols-3 grid-rows-6">
        {Array.from({ length: 18 }).map((_, index) => (
          <LudoTile key={index} position={54 + index} theme={theme} />
        ))}
      </div>
    </>
  )
}

const LudoPath = React.memo(LudoPathComponent)
export default LudoPath
