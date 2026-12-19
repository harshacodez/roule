import type { ReverseCardThemeProps } from './types'

const CasinoBackBlob = () => {
  const red = '#8a0a0a'
  const blue = '#0a2352'
  const green = '#0a420a'
  const yellow = '#c99200'

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden rounded-[14px]">
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
        <defs>
          <filter id="goldShine">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blur" />
            <feSpecularLighting
              in="blur"
              surfaceScale="4"
              specularConstant="1.2"
              specularExponent="30"
              lightingColor="#fffbe6"
              result="spec"
            >
              <fePointLight x="-50" y="-80" z="150" />
            </feSpecularLighting>
            <feComposite in="spec" in2="SourceAlpha" operator="in" result="specOut" />
            <feFlood floodColor="#d4af37" result="goldBase" />
            <feComposite in="goldBase" in2="SourceGraphic" operator="in" result="goldGraphic" />
            <feBlend mode="screen" in="specOut" in2="goldGraphic" />
          </filter>

          <filter id="neonGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          <radialGradient id="feltVignette">
            <stop offset="40%" stopColor="black" stopOpacity="0" />
            <stop offset="100%" stopColor="black" stopOpacity="0.7" />
          </radialGradient>
        </defs>

        <rect width="100" height="100" fill="#111" />
        <rect width="100" height="100" fill="url(#feltVignette)" />

        <g transform="translate(50,50)">
          <circle r="42" fill="#d4af37" filter="url(#goldShine)" />

          <circle r="36" fill="#111" stroke="#d4af37" strokeWidth="1" />

          <g className="animate-[spin_6s_linear_infinite]">
            <path d="M0,0 L0,-36 A36,36 0 0,1 36,0 Z" fill={red} />
            <path d="M0,0 L36,0 A36,36 0 0,1 0,36 Z" fill={blue} />
            <path d="M0,0 L0,36 A36,36 0 0,1 -36,0 Z" fill={green} />
            <path d="M0,0 L-36,0 A36,36 0 0,1 0,-36 Z" fill={yellow} />
            <path d="M0,-36 L0,36 M-36,0 L36,0" stroke="#d4af37" strokeWidth="1" />
          </g>

          <circle
            r="28"
            fill="none"
            stroke="#d4af37"
            strokeWidth="1"
            opacity="0.6"
          />

          <g className="animate-[spin_3s_linear_infinite_reverse]">
            <circle
              cx="0"
              cy="-28"
              r="2.5"
              fill="white"
              filter="url(#neonGlow)"
            />
            <circle
              cx="-0.8"
              cy="-28.8"
              r="0.7"
              fill="#ffffff"
              opacity="0.9"
            />
          </g>

          <circle
            r="14"
            fill="#111"
            stroke="#d4af37"
            strokeWidth="2"
            filter="url(#goldShine)"
          />
        </g>
      </svg>
    </div>
  )
}

export default function CasinoReverse({ className, coverImg, styles, logoFilterStyle }: ReverseCardThemeProps) {
  return (
    <div
      className={`aspect-[0.7] w-full hover:scale-105 ease-in transition-all duration-100 cursor-pointer rounded-lg relative overflow-hidden ${styles.border} ${styles.bg} ${className}`}
      style={styles.extra}
    >
      {coverImg && (
        <img
          src={coverImg}
          alt="cover"
          className="w-full h-full object-cover absolute inset-0 opacity-40 mix-blend-multiply"
        />
      )}

      <CasinoBackBlob />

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
