import type { ReverseCardThemeProps } from './types'

const PharaohBackBlob = () => {
  const red = "#8B0000"
  const blue = "#101D38"
  const green = "#0B3822"
  const yellow = "#B8860B"

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <svg
        viewBox="0 0 200 300"
        className="w-full h-full overflow-visible"
        style={{ filter: "drop-shadow(0px 10px 6px rgba(0,0,0,0.5))" }}
      >
        <defs>
          {/* Gold gradient reused */}
          <linearGradient id="royalReverseGoldFrame" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#bf953f" />
            <stop offset="25%" stopColor="#fcf6ba" />
            <stop offset="50%" stopColor="#b38728" />
            <stop offset="75%" stopColor="#fbf5b7" />
            <stop offset="100%" stopColor="#aa771c" />
          </linearGradient>

          {/* gem colors */}
          <radialGradient id="royalRedGem">
            <stop offset="0%" stopColor="#ffb3b3"/>
            <stop offset="100%" stopColor={red}/>
          </radialGradient>

          <radialGradient id="royalBlueGem">
            <stop offset="0%" stopColor="#cce0ff"/>
            <stop offset="100%" stopColor={blue}/>
          </radialGradient>

          <radialGradient id="royalGreenGem">
            <stop offset="0%" stopColor="#b9ffd6"/>
            <stop offset="100%" stopColor={green}/>
          </radialGradient>

          <radialGradient id="royalYellowGem">
            <stop offset="0%" stopColor="#fff3c4"/>
            <stop offset="100%" stopColor={yellow}/>
          </radialGradient>
        </defs>

        {/* GOLD MEDALLION */}
        <circle
          cx="100"
          cy="150"
          r="85"
          fill="#3b2a05"
          stroke="url(#royalReverseGoldFrame)"
          strokeWidth="8"
        />

        {/* ROTATING HIEROGLYPH RING */}
        <g className="animate-[spin_25s_linear_infinite]" opacity="0.5">
          <circle
            cx="100"
            cy="150"
            r="70"
            fill="none"
            stroke="#d4af37"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
        </g>

        {/* FOUR SACRED GEMS */}
        <circle cx="100" cy="80" r="12" fill="url(#royalRedGem)" stroke="url(#royalReverseGoldFrame)" strokeWidth="2"/>
        <circle cx="170" cy="150" r="12" fill="url(#royalBlueGem)" stroke="url(#royalReverseGoldFrame)" strokeWidth="2"/>
        <circle cx="100" cy="220" r="12" fill="url(#royalGreenGem)" stroke="url(#royalReverseGoldFrame)" strokeWidth="2"/>
        <circle cx="30" cy="150" r="12" fill="url(#royalYellowGem)" stroke="url(#royalReverseGoldFrame)" strokeWidth="2"/>

        {/* CENTER SCARAB CORE */}
        <circle
          cx="100"
          cy="150"
          r="25"
          fill="#1a1a1a"
          stroke="url(#royalReverseGoldFrame)"
          strokeWidth="4"
        />

        {/* SCARAB BODY */}
        <ellipse cx="100" cy="150" rx="10" ry="16" fill="#0f2e2a"/>

        {/* SCARAB WINGS */}
        <path
          d="M100 140 L80 150 L100 160"
          stroke="#0f2e2a"
          strokeWidth="4"
          fill="none"
        />
        <path
          d="M100 140 L120 150 L100 160"
          stroke="#0f2e2a"
          strokeWidth="4"
          fill="none"
        />
      </svg>
    </div>
  )
}

export default function RoyalReverse({ className, coverImg, styles, logoFilterStyle }: ReverseCardThemeProps) {
  return (
    <div
      className={`aspect-[0.7] w-full hover:scale-105 ease-in transition-all duration-100 cursor-pointer rounded-lg relative overflow-hidden ${styles.border} ${styles.bg} ${className ?? ''}`}
      style={styles.extra}
    >
      {coverImg && (
        <img
          src={coverImg}
          alt="cover"
          className="w-full h-full object-cover absolute inset-0 opacity-40 mix-blend-multiply z-[1]"
        />
      )}

      <PharaohBackBlob />

      <div className="absolute inset-x-0 bottom-2 flex justify-center z-20 pointer-events-none">
        <img
          src="/roulelogo.webp"
          alt="roule.io"
          className="max-h-[26px] aspect-square object-contain"
          style={logoFilterStyle}
        />
      </div>
    </div>
  )
}