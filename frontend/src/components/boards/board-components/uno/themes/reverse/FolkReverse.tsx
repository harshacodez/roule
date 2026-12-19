import React from 'react'
import type { ReverseCardThemeProps } from './types'

// Minimal Warli assets reused for the reverse-side artwork
const WarliAssets = {
  borderTriangle: 'M0,0 L10,10 L20,0 Z',
  dancer1: `
    M15,10 C15,7 18,7 18,10 L18,12 
    M10,15 L23,15 
    M16.5,12 L10,20 L23,20 L16.5,12 
    M16.5,20 L16.5,25 
    M16.5,25 L12,32 M16.5,25 L21,32
    M10,15 L5,10 M23,15 L28,10
    M16.5,6 A2.5,2.5 0 1,1 16.6,6
  `,
}

const WarliFilters = () => (
  <defs>
    <filter id="folk-filter-mud-wall" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" result="noise" />
      <feColorMatrix
        type="matrix"
        values="0.4 0 0 0 0  0 0.35 0 0 0  0 0 0.3 0 0  0 0 0 1 0"
        in="noise"
        result="coloredNoise"
      />
      <feComposite operator="in" in="coloredNoise" in2="SourceGraphic" result="composite" />
      <feBlend mode="multiply" in="composite" in2="SourceGraphic" />
    </filter>

    <filter id="folk-filter-rice-paste">
      <feTurbulence type="fractalNoise" baseFrequency="0.1" numOctaves="1" result="noise" />
      <feDisplacementMap
        in="SourceGraphic"
        in2="noise"
        scale="2"
        xChannelSelector="R"
        yChannelSelector="G"
      />
      <feGaussianBlur stdDeviation="0.4" />
      <feComponentTransfer>
        <feFuncA type="linear" slope="1.5" intercept="-0.2" />
      </feComponentTransfer>
    </filter>

    <filter id="folk-filter-shadow">
      <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodColor="black" floodOpacity="0.4" />
    </filter>

    <radialGradient id="folk-mud-vignette-back">
      <stop offset="60%" stopColor="black" stopOpacity="0" />
      <stop offset="100%" stopColor="black" stopOpacity="0.6" />
    </radialGradient>
  </defs>
)

const TribalBorder = () => {
  const triangles: React.ReactNode[] = []
  for (let i = 0; i < 20; i++) {
    triangles.push(
      <path
        key={`t-top-${i}`}
        d={WarliAssets.borderTriangle}
        transform={`translate(${5 + i * 9}, 5) scale(0.5)`}
        fill="white"
      />,
    )
    triangles.push(
      <path
        key={`t-bot-${i}`}
        d={WarliAssets.borderTriangle}
        transform={`translate(${5 + i * 9}, 90) scale(0.5) rotate(180)`}
        fill="white"
      />,
    )
  }

  for (let i = 0; i < 20; i++) {
    triangles.push(
      <path
        key={`t-left-${i}`}
        d={WarliAssets.borderTriangle}
        transform={`translate(10, ${5 + i * 9}) scale(0.5) rotate(-90)`}
        fill="white"
      />,
    )
    triangles.push(
      <path
        key={`t-right-${i}`}
        d={WarliAssets.borderTriangle}
        transform={`translate(90, ${5 + i * 9}) scale(0.5) rotate(90)`}
        fill="white"
      />,
    )
  }

  return (
    <g filter="url(#folk-filter-rice-paste)" opacity="0.9">
      <rect x="5" y="5" width="90" height="90" fill="none" stroke="white" strokeWidth="2" />
      <rect x="12" y="12" width="76" height="76" fill="none" stroke="white" strokeWidth="1" />
      {triangles}
    </g>
  )
}

const WarliBackBlob = () => {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden rounded-[14px]">
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
        <WarliFilters />

        {/* Mud wall background */}
        <rect x="0" y="0" width="100" height="100" fill="#A6372D" />
        <rect
          x="0"
          y="0"
          width="100"
          height="100"
          filter="url(#folk-filter-mud-wall)"
          opacity="0.5"
          style={{ mixBlendMode: 'multiply' }}
        />
        <rect width="100" height="100" fill="url(#folk-mud-vignette-back)" />

        {/* Tribal border */}
        <TribalBorder />

        {/* Ritual dance circle */}
        <g transform="translate(50,50)" filter="url(#folk-filter-rice-paste)">
          {[...Array(8)].map((_, i) => (
            <g key={i} transform={`rotate(${i * 45}) translate(0,-30) scale(0.35)`}>
              <path d={WarliAssets.dancer1} fill="none" stroke="white" strokeWidth="2" />
            </g>
          ))}
        </g>

        {/* Sacred color wheel */}
        <g transform="translate(50,50)" filter="url(#folk-filter-shadow)">
          <path d="M0,0 L0,-18 A18,18 0 0,1 18,0 Z" fill="#A6372D" />
          <path d="M0,0 L18,0 A18,18 0 0,1 0,18 Z" fill="#D99E32" />
          <path d="M0,0 L0,18 A18,18 0 0,1 -18,0 Z" fill="#4B6E32" />
          <path d="M0,0 L-18,0 A18,18 0 0,1 0,-18 Z" fill="#2C5F78" />
          <line x1="0" y1="-18" x2="0" y2="18" stroke="white" strokeWidth="2" />
          <line x1="-18" y1="0" x2="18" y2="0" stroke="white" strokeWidth="2" />
          <circle r="18" fill="none" stroke="white" strokeWidth="2" />
        </g>

        {/* Central sacred fire */}
        <g transform="translate(50,50)" filter="url(#folk-filter-rice-paste)">
          <circle r="5" fill="white" />
        </g>
      </svg>
    </div>
  )
}

export default function FolkReverse({ className, coverImg, styles, logoFilterStyle }: ReverseCardThemeProps) {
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

      <WarliBackBlob />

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