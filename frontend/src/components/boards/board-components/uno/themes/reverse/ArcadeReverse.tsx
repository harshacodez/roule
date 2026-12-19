import type { ReverseCardThemeProps } from './types'

// Local copy of the Arcade filters/atmosphere/frame so this blob
// is self-contained and doesn't depend on the front-face theme file.

const FilterDefinitions = () => (
  <defs>
    <filter id="filter-stone" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" result="noise" />
      <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
      <feComponentTransfer in="grayNoise" result="contrastNoise">
        <feFuncA type="linear" slope="0.6" />
      </feComponentTransfer>
      <feComposite operator="in" in="contrastNoise" in2="SourceGraphic" result="composite" />
      <feBlend mode="multiply" in="composite" in2="SourceGraphic" />
    </filter>

    <filter id="filter-gold-bevel">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur" />
      <feSpecularLighting
        in="blur"
        surfaceScale="3"
        specularConstant="1.2"
        specularExponent="15"
        lightingColor="#fff8e1"
        result="spec"
      >
        <fePointLight x="-500" y="-500" z="500" />
      </feSpecularLighting>
      <feComposite in="spec" in2="SourceAlpha" operator="in" result="specOut" />
      <feComposite in="SourceGraphic" in2="specOut" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" />
      <feDropShadow dx="2" dy="4" stdDeviation="2" floodColor="#000" floodOpacity="0.5" />
    </filter>

    <filter id="filter-magic-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="4" result="coloredBlur" />
      <feMerge>
        <feMergeNode in="coloredBlur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
)

const AtmosphereLayer = () => (
  <svg
    className="absolute inset-0 w-full h-full pointer-events-none opacity-30"
    style={{ mixBlendMode: 'overlay' }}
  >
    <filter id="scratches">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" />
      <feColorMatrix values="0 0 0 0 0.8  0 0 0 0 0.8  0 0 0 0 0.8  0 0 0 5 -2" />
    </filter>
    <rect width="100%" height="100%" filter="url(#scratches)" />
    <path d="M-50,-50 L150,-50 L100,150 L0,150 Z" fill="url(#godRayGrad)" opacity="0.2" />
    <defs>
      <linearGradient id="godRayGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="white" stopOpacity="0.5" />
        <stop offset="100%" stopColor="white" stopOpacity="0" />
      </linearGradient>
    </defs>
  </svg>
)

const FrameLayer = ({ color }: { color: string }) => (
  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
    <rect x="2" y="2" width="96" height="96" rx="12" fill="none" stroke="#1a1a1a" strokeWidth="4" />
    <path
      d="M10,10 L90,10 L90,90 L10,90 Z"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeDasharray="4,2"
      filter="url(#filter-magic-glow)"
      opacity="0.8"
    />
    <g fill={color} filter="url(#filter-gold-bevel)">
      <path d="M0,0 L20,0 L20,5 L5,5 L5,20 L0,20 Z" transform="translate(4,4)" />
      <path d="M0,0 L20,0 L20,5 L5,5 L5,20 L0,20 Z" transform="translate(96,4) rotate(90)" />
      <path d="M0,0 L20,0 L20,5 L5,5 L5,20 L0,20 Z" transform="translate(96,96) rotate(180)" />
      <path d="M0,0 L20,0 L20,5 L5,5 L5,20 L0,20 Z" transform="translate(4,96) rotate(270)" />
    </g>
  </svg>
)

const ArcadeReverseBlob = () => {
  const red = '#e74c3c'
  const blue = '#3498db'
  const green = '#2ecc71'
  const yellow = '#f1c40f'

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden rounded-[16px]">
      <svg className="absolute w-0 h-0">
        <FilterDefinitions />
      </svg>

      <div
        className="absolute inset-0 bg-[#2c3e50]"
        style={{
          boxShadow: 'inset 0 0 40px rgba(0,0,0,0.9)',
          backgroundImage: `
            radial-gradient(circle at 50% 50%, rgba(255,255,255,0.05), transparent 70%),
            linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,0.4))
          `,
        }}
      />

      <svg className="absolute inset-0 w-full h-full opacity-40 mix-blend-overlay">
        <rect width="100%" height="100%" filter="url(#filter-stone)" />
      </svg>

      <FrameLayer color="#ffffff" />

      <div className="absolute inset-0 flex items-center justify-center">
        <svg viewBox="0 0 100 100" className="w-[70%] h-[70%]">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="#1c2833"
            stroke="#999"
            strokeWidth="2"
            filter="url(#filter-stone)"
          />

          <g className="animate-[spin_20s_linear_infinite]">
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeDasharray="3,4"
              opacity="0.6"
            />
          </g>

          <g className="animate-[spin_10s_linear_infinite]">
            <path
              d="M50,50 L50,10 A40,40 0 0,1 90,50 Z"
              fill={red}
              opacity="0.8"
              filter="url(#filter-magic-glow)"
            />
            <path
              d="M50,50 L90,50 A40,40 0 0,1 50,90 Z"
              fill={blue}
              opacity="0.8"
              filter="url(#filter-magic-glow)"
            />
            <path
              d="M50,50 L50,90 A40,40 0 0,1 10,50 Z"
              fill={green}
              opacity="0.8"
              filter="url(#filter-magic-glow)"
            />
            <path
              d="M50,50 L10,50 A40,40 0 0,1 50,10 Z"
              fill={yellow}
              opacity="0.8"
              filter="url(#filter-magic-glow)"
            />
          </g>

          <circle
            cx="50"
            cy="50"
            r="12"
            fill="#111"
            stroke="#f1c40f"
            strokeWidth="2"
            filter="url(#filter-gold-bevel)"
          />

          <circle
            cx="50"
            cy="50"
            r="4"
            fill="#ffffff"
            opacity="0.8"
            filter="url(#filter-magic-glow)"
          />
        </svg>
      </div>

      <AtmosphereLayer />
    </div>
  )
}

export default function ArcadeReverse({ className, coverImg, styles, logoFilterStyle }: ReverseCardThemeProps) {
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

      <ArcadeReverseBlob />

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
