import type { ReverseCardThemeProps } from './types'

const NeonBackBlob = () => {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none">

      <svg
        viewBox="0 0 100 140"
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="none"
      >

        {/* background */}
        <rect width="100" height="140" fill="#1a1a2e" />

        {/* outer HUD ring */}
        <circle
          cx="50"
          cy="70"
          r="40"
          fill="none"
          stroke="#00ccff"
          strokeWidth="1.5"
          opacity="0.4"
        />

        {/* rotating tick marks */}
        <g className="animate-[spin_12s_linear_infinite]" stroke="#ffee00" strokeWidth="1">

          {[...Array(24)].map((_, i) => (
            <line
              key={i}
              x1="50"
              y1="26"
              x2="50"
              y2="22"
              transform={`rotate(${i * 15} 50 70)`}
            />
          ))}

        </g>

        {/* UNO color core */}
        <g>

          <path d="M50,70 L50,40 A30,30 0 0,1 80,70 Z" fill="#ff3366"/>
          <path d="M50,70 L80,70 A30,30 0 0,1 50,100 Z" fill="#00ccff"/>
          <path d="M50,70 L50,100 A30,30 0 0,1 20,70 Z" fill="#33ff66"/>
          <path d="M50,70 L20,70 A30,30 0 0,1 50,40 Z" fill="#ffee00"/>

        </g>

        {/* core ring */}
        <circle
          cx="50"
          cy="70"
          r="12"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
        />

        {/* crosshair */}
        <line x1="0" y1="70" x2="100" y2="70" stroke="#ffffff" strokeWidth="0.8" opacity="0.4"/>
        <line x1="50" y1="0" x2="50" y2="140" stroke="#ffffff" strokeWidth="0.8" opacity="0.4"/>

      </svg>
    </div>
  )
}

export default function NeonReverse({ className, coverImg, styles, logoFilterStyle }: ReverseCardThemeProps) {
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

      <NeonBackBlob />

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