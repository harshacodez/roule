import type { BlobProps, UnoCardTheme, UnoColors } from './types'

// ============================================================================
// 1. PALETTE: VEGAS NIGHTS
// Deep velvet tones for the felt, bright neon for the highlights.
// ============================================================================
export const casinoColors: UnoColors = {
  red:    { main: '#8a0a0a', pattern: '#520000' }, // Crimson Velvet
  blue:   { main: '#0a2352', pattern: '#000d21' }, // Midnight Blue
  green:  { main: '#0a420a', pattern: '#002100' }, // Classic Felt
  yellow: { main: '#c99200', pattern: '#7a5800' }, // Gold Bullion
  
  pink:   { main: '#b00b69', pattern: '#66003d' },
  purple: { main: '#4a0a52', pattern: '#220026' },
  teal:   { main: '#00524e', pattern: '#002624' },
  orange: { main: '#ad3700', pattern: '#5c1d00' },
  black:  { main: '#111111', pattern: '#000000' },
}

// ============================================================================
// 2. ASSETS
// ============================================================================
const CasinoAssets = {
  // SUITS for background pattern
  suits: {
    heart: "M0,0 C-5,-5 -10,0 0,10 C10,0 5,-5 0,0",
    diamond: "M0,5 L5,0 L0,-5 L-5,0 Z",
    club: "M0,0 C-3,0 -5,-3 -2,-5 C-5,-7 -3,-10 0,-8 C3,-10 5,-7 2,-5 C5,-3 3,0 0,0 M0,0 L0,3 M-1,5 L1,5",
    spade: "M0,8 C-5,8 -8,5 -5,0 C-8,-5 -5,-10 0,-12 C5,-10 8,-5 5,0 C8,5 5,8 0,8 M0,8 L0,10 M-2,12 L2,12",
  },
  // ICONS
  reverseArrow: "M-15,0 A15,15 0 1,1 15,0 M15,0 L10,-5 M15,0 L20,-5",
  skipBlock: "M-18,0 A18,18 0 1,0 18,0 A18,18 0 1,0 -18,0 M-12,12 L12,-12",
}

// ============================================================================
// 3. RENDER ENGINE (FILTERS)
// ============================================================================
const CasinoFilters = () => (
  <defs>
    {/* GOLD RIM SHINE */}
    <filter id="goldShine">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blur" />
      <feSpecularLighting in="blur" surfaceScale="4" specularConstant="1.2" specularExponent="30" lightingColor="#fffbe6" result="spec">
        <fePointLight x="-50" y="-80" z="150" />
      </feSpecularLighting>
      <feComposite in="spec" in2="SourceAlpha" operator="in" result="specOut" />
      <feFlood floodColor="#d4af37" result="goldBase" />
      <feComposite in="goldBase" in2="SourceGraphic" operator="in" result="goldGraphic" />
      <feBlend mode="screen" in="specOut" in2="goldGraphic" />
    </filter>

    {/* NEON GLOW (For Numbers/Icons) */}
    <filter id="neonGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="1.5" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>

    {/* CHIP BEVEL (3D Stack effect) */}
    <filter id="chipBevel">
       <feGaussianBlur in="SourceAlpha" stdDeviation="0.5" result="blur"/>
       <feOffset in="blur" dx="0" dy="2" result="offsetBlur"/>
       <feFlood floodColor="black" floodOpacity="0.7"/>
       <feComposite operator="in" in2="offsetBlur"/>
       <feBlend in="SourceGraphic" mode="normal"/>
    </filter>
    
    {/* BACKGROUND PATTERN */}
    <pattern id="feltPattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
      <g fill="black" opacity="0.15">
         <path d={CasinoAssets.suits.heart} transform="translate(5,5) scale(0.2)"/>
         <path d={CasinoAssets.suits.diamond} transform="translate(15,5) scale(0.2)"/>
         <path d={CasinoAssets.suits.club} transform="translate(5,15) scale(0.2)"/>
         <path d={CasinoAssets.suits.spade} transform="translate(15,15) scale(0.2)"/>
      </g>
    </pattern>

  </defs>
)

// ============================================================================
// 4. SUB-COMPONENTS
// ============================================================================

// 4.1 The Chip Stack (+2 / +4)
const ChipStack = ({ count, color }: { count: number, color: string }) => {
  // Determine color for the chips
  const chipColor = count === 4 ? '#111' : color
  const chips = []
  
  // Create stack
  for(let i=0; i<count; i++) {
    chips.push(
      <g key={i} transform={`translate(0, ${i * -6})`}>
        {/* Side of chip (Thickness) */}
        <path d="M-20,0 L-20,5 A20,8 0 0,0 20,5 L20,0" fill="#a67c00" filter="url(#chipBevel)" />
        {/* Top of chip */}
        <ellipse cx="0" cy="0" rx="20" ry="8" fill={chipColor} stroke="#d4af37" strokeWidth="1" />
        {/* Inner detail */}
        <ellipse cx="0" cy="0" rx="12" ry="4" fill="none" stroke="white" strokeWidth="1" strokeDasharray="2,2" opacity="0.6" />
      </g>
    )
  }

  // Calculate offset to center the whole stack vertically
  // Each chip adds height. We want the visual center of the stack at Y=50
  const yOffset = 50 + (count * 3) 

  return (
    <g transform={`translate(50, ${yOffset})`}>
      {chips} {/* Render bottom to top */}
      {/* Label on the top chip */}
      <text y={(count-1) * -6 + 4} fontSize="22" fill="white" textAnchor="middle" fontWeight="900" fontFamily="Arial, sans-serif" filter="url(#neonGlow)">
        +{count}
      </text>
    </g>
  )
}

// 4.2 Central Glyph (Numbers & Icons)
const CentralGlyph = ({ number, color }: { number: string, color: string }) => {
  const fontStyles = {
    fontFamily: "'Georgia', serif",
    fontWeight: "bold",
    textAnchor: "middle" as const,
    dominantBaseline: "central" as const,
    fill: "white",
    filter: "url(#neonGlow)"
  }

  // --- CHIP STACKS ---
  if (number === '12') return <ChipStack count={2} color={color} />
  if (number === '13') return <ChipStack count={4} color={color} />

  // --- ACTION ICONS ---
  if (number === '10') { // Reverse
    return (
      <g transform="translate(50,50) scale(1.2)" stroke="white" strokeWidth="2" fill="none" filter="url(#neonGlow)">
        <path d={CasinoAssets.reverseArrow} />
        <path d={CasinoAssets.reverseArrow} transform="rotate(180)" />
      </g>
    )
  }
  if (number === '14') { // Skip
    return (
      <g transform="translate(50,50)" stroke="white" strokeWidth="2" fill="none" filter="url(#neonGlow)">
        <path d={CasinoAssets.skipBlock} />
      </g>
    )
  }

  // --- SPECIAL: ZERO (OVAL) ---
  if (number === '0') {
    return (
      <g transform="translate(50,52)" filter="url(#neonGlow)">
        {/* Simple Geometric Oval */}
        <ellipse rx="14" ry="22" fill="none" stroke="white" strokeWidth="6" />
      </g>
    )
  }

  // --- NUMBERS ---
  return <text x="50" y="52" fontSize="55" {...fontStyles}>{number}</text>
}

// ============================================================================
// 5. MAIN RENDERER
// ============================================================================
const CasinoBlob = ({ number, cardColor }: BlobProps) => {
  const isWild = number === '11' || number === '13'
  
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden rounded-[14px]">
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
        <CasinoFilters />

        {/* --- LAYER 1: FELT TABLE BACKGROUND --- */}
        <rect width="100" height="100" fill={cardColor} />
        <radialGradient id="feltVignette">
          <stop offset="40%" stopColor="black" stopOpacity="0"/>
          <stop offset="100%" stopColor="black" stopOpacity="0.7"/>
        </radialGradient>
        <rect width="100" height="100" fill="url(#feltVignette)" />
        <rect width="100" height="100" fill="url(#feltPattern)" opacity="0.1" />

        {/* --- LAYER 2: THE CHASSIS --- */}
        <g transform="translate(50,50)">
          {/* Gold Outer Rim */}
          <circle r="42" fill="#d4af37" filter="url(#goldShine)" />
          
          {isWild ? (
            // WILD: ROULETTE WHEEL
            <g>
              {/* Spinning 4-Color Wheel (SVG Paths) */}
              <g className="animate-[spin_4s_linear_infinite]">
                 {/* Red: Top Right */}
                 <path d="M0,0 L0,-36 A36,36 0 0,1 36,0 Z" fill="#8a0a0a" />
                 {/* Blue: Bottom Right */}
                 <path d="M0,0 L36,0 A36,36 0 0,1 0,36 Z" fill="#0a2352" />
                 {/* Green: Bottom Left */}
                 <path d="M0,0 L0,36 A36,36 0 0,1 -36,0 Z" fill="#0a420a" />
                 {/* Yellow: Top Left */}
                 <path d="M0,0 L-36,0 A36,36 0 0,1 0,-36 Z" fill="#c99200" />
                 
                 {/* Gold Dividers */}
                 <path d="M0,-36 L0,36 M-36,0 L36,0" stroke="#d4af37" strokeWidth="1" />
              </g>

              {/* Ball Track (Static) */}
              <circle r="28" fill="none" stroke="#d4af37" strokeWidth="1" opacity="0.6" />
              
              {/* The Ball (Spinning opposite) */}
              <g className="animate-[spin_3s_linear_infinite_reverse]">
                <circle cx="0" cy="-28" r="2.5" fill="white" filter="url(#neonGlow)" />
              </g>

              {/* Center Cap */}
              <circle r="12" fill="#111" stroke="#d4af37" strokeWidth="2" filter="url(#goldShine)" />
              
              {/* Center Icon */}
              {/* For Wild (11): No text (Spinning Wheel) */}
              
              {/* For +4 (13): White Circular Badge + Text */}
              {number === '13' && (
                <g>
                  {/* Explicit White Background Circle */}
                  <circle r="16" fill="white" stroke="#d4af37" strokeWidth="1" />
                  <text 
                    y="1" 
                    fontSize="18" 
                    fill="black" 
                    textAnchor="middle" 
                    dominantBaseline="central" 
                    alignmentBaseline="middle" 
                    fontWeight="900" 
                    fontFamily="Arial, sans-serif"
                  >
                    +4
                  </text>
                </g>
              )}
            </g>
          ) : (
            // STANDARD: SUIT CHIP
            <g>
              {/* Colored Inlay */}
              <circle r="36" fill={cardColor} stroke="black" strokeWidth="0.5" />
              {/* Pattern Ring */}
              <circle r="32" fill="none" stroke="white" strokeWidth="2" strokeDasharray="3,3" opacity="0.25" />
              {/* Dark Center Well */}
              <circle r="26" fill="#111" stroke="#d4af37" strokeWidth="1.5" />
            </g>
          )}
        </g>

        {/* --- LAYER 3: CONTENT (Numbers / Icons / Stacks) --- */}
        {!isWild && <CentralGlyph number={number} color={cardColor} />}

      </svg>
    </div>
  )
}

// ============================================================================
// 6. EXPORT THEME
// ============================================================================
export const CasinoTheme: UnoCardTheme = {
  id: 'royal-casino',
  name: 'Royal Casino',
  colors: casinoColors,
  supportsPatterns: false,
  
  hideCenterPiece: true,
  hideCornerNumbers: true,

  cardStyle: {
    borderWidth: '0px', // SVG handles the border
    borderColor: 'transparent',
    borderRadius: '14px',
    boxShadow: '0 8px 12px rgba(0,0,0,0.6), inset 0 1px 1px rgba(255,255,255,0.2)', // Heavy chip shadow
    textColor: '#d4af37',
    backgroundColor: '#111'
  },

  getCustomBackground: () => ({ backgroundColor: 'transparent' }),
  renderBlob: CasinoBlob,
  
  layout: {
    contentPosition: { top: '50%', left: '50%', scale: 1, color: 'white' }
  }
}

export default CasinoTheme