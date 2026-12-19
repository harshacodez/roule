import type { BlobProps, UnoCardTheme, UnoColors } from './types'

// ============================================================================
// 1. CONFIGURATION: THE PALETTE OF THE ANCIENTS
// High-fidelity colors chosen for maximum contrast against dark stone.
// ============================================================================
export const ancientColors: UnoColors = {
  // Magma Red
  red:    { main: '#e74c3c', pattern: '#922b21' }, 
  // River Spirit Blue
  blue:   { main: '#3498db', pattern: '#154360' }, 
  // Serpent Green
  green:  { main: '#2ecc71', pattern: '#145a32' }, 
  // Sun God Yellow
  yellow: { main: '#f1c40f', pattern: '#7d6608' }, 
  
  // Secondary / Wild Colors
  pink:   { main: '#e91e63', pattern: '#880e4f' },
  purple: { main: '#9b59b6', pattern: '#4a235a' },
  teal:   { main: '#1abc9c', pattern: '#0e6251' },
  orange: { main: '#e67e22', pattern: '#6e2c00' },
  black:  { main: '#2c3e50', pattern: '#17202a' },
}

// ============================================================================
// 2. SVG FILTERS ENGINE (THE "ASSET GENERATOR")
// These filters generate textures dynamically. No images required.
// ============================================================================
const FilterDefinitions = () => (
  <defs>
    {/* A. REALISTIC STONE TEXTURE (Fractal Noise) */}
    <filter id="filter-stone" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" result="noise" />
      <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
      <feComponentTransfer in="grayNoise" result="contrastNoise">
        <feFuncA type="linear" slope="0.6" />
      </feComponentTransfer>
      <feComposite operator="in" in="contrastNoise" in2="SourceGraphic" result="composite" />
      <feBlend mode="multiply" in="composite" in2="SourceGraphic" />
    </filter>

    {/* B. ANCIENT GOLD (3D Lighting + Bevel) */}
    <filter id="filter-gold-bevel">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur" />
      <feSpecularLighting in="blur" surfaceScale="3" specularConstant="1.2" specularExponent="15" lightingColor="#fff8e1" result="spec">
        <fePointLight x="-500" y="-500" z="500" />
      </feSpecularLighting>
      <feComposite in="spec" in2="SourceAlpha" operator="in" result="specOut" />
      <feComposite in="SourceGraphic" in2="specOut" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" />
      <feDropShadow dx="2" dy="4" stdDeviation="2" floodColor="#000" floodOpacity="0.5" />
    </filter>

    {/* C. INNER CARVING (Inset Shadow) */}
    <filter id="filter-carved-stone">
      <feOffset dx="1" dy="2" />
      <feGaussianBlur stdDeviation="1" result="offset-blur" />
      <feComposite operator="out" in="SourceGraphic" in2="offset-blur" result="inverse" />
      <feFlood floodColor="black" floodOpacity="0.7" result="color" />
      <feComposite operator="in" in="color" in2="inverse" result="shadow" />
      <feComposite operator="over" in="shadow" in2="SourceGraphic" />
    </filter>

    {/* D. MAGICAL GLOW (For Wilds) */}
    <filter id="filter-magic-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="4" result="coloredBlur" />
      <feMerge>
        <feMergeNode in="coloredBlur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    {/* E. MOSS OVERLAY (Organic Noise) */}
    <filter id="filter-moss">
      <feTurbulence type="turbulence" baseFrequency="0.08" numOctaves="2" result="turbulence" />
      <feDisplacementMap in2="turbulence" in="SourceGraphic" scale="10" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
)

// ============================================================================
// 3. LAYER: SYMBOL PATHS
// Complex vector data for the icons.
// ============================================================================
const getPathForSymbol = (symbol: string) => {
  switch (symbol) {
    case '↺': // Reverse - Tribal Arrows
      return "M50,20 C70,20 85,35 85,55 C85,75 70,90 50,90 L50,80 C65,80 75,70 75,55 C75,40 65,30 50,30 L45,30 L55,20 L45,10 L25,30 L45,50 L55,40 L45,40 L50,40 Z"
    case '⊘': // Skip - The Forbidden Hand
      return "M50,15 C30,15 15,30 15,50 C15,70 30,85 50,85 C70,85 85,70 85,50 C85,30 70,15 50,15 Z M50,25 C65,25 75,35 75,50 C75,55 73,60 70,64 L36,30 C40,27 45,25 50,25 Z M30,36 L64,70 C60,73 55,75 50,75 C35,75 25,65 25,50 C25,45 27,40 30,36 Z"
    case '+2': // Draw 2 - Two Scrolls
      return "M30,30 L70,30 L70,80 L30,80 Z M40,20 L80,20 L80,70 L40,70 Z" // Simplified for code brevity, rendered as text usually
    default:
      return null
  }
}

// ============================================================================
// 4. LAYER COMPONENT: THE ATMOSPHERE (Layer 5)
// Adds scratches, light leaks, and dust.
// ============================================================================
const AtmosphereLayer = () => (
  <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30" style={{ mixBlendMode: 'overlay' }}>
    <filter id="scratches">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" />
      <feColorMatrix values="0 0 0 0 0.8  0 0 0 0 0.8  0 0 0 0 0.8  0 0 0 5 -2" />
    </filter>
    <rect width="100%" height="100%" filter="url(#scratches)" />
    {/* God Ray */}
    <path d="M-50,-50 L150,-50 L100,150 L0,150 Z" fill="url(#godRayGrad)" opacity="0.2" />
    <defs>
      <linearGradient id="godRayGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="white" stopOpacity="0.5"/>
        <stop offset="100%" stopColor="white" stopOpacity="0"/>
      </linearGradient>
    </defs>
  </svg>
)

// ============================================================================
// 5. LAYER COMPONENT: THE FRAME (Layer 2)
// The intricate gold/stone border.
// ============================================================================
const FrameLayer = ({ color }: { color: string }) => (
  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
    {/* Outer Rim (Dark Stone) */}
    <rect x="2" y="2" width="96" height="96" rx="12" fill="none" stroke="#1a1a1a" strokeWidth="4" />
    
    {/* Inner Gold Inlay */}
    <path 
      d="M10,10 L90,10 L90,90 L10,90 Z" 
      fill="none" 
      stroke={color} 
      strokeWidth="2" 
      strokeDasharray="4,2"
      filter="url(#filter-magic-glow)"
      opacity="0.8"
    />
    
    {/* Corner Brackets */}
    <g fill={color} filter="url(#filter-gold-bevel)">
      <path d="M0,0 L20,0 L20,5 L5,5 L5,20 L0,20 Z" transform="translate(4,4)" />
      <path d="M0,0 L20,0 L20,5 L5,5 L5,20 L0,20 Z" transform="translate(96,4) rotate(90)" />
      <path d="M0,0 L20,0 L20,5 L5,5 L5,20 L0,20 Z" transform="translate(96,96) rotate(180)" />
      <path d="M0,0 L20,0 L20,5 L5,5 L5,20 L0,20 Z" transform="translate(4,96) rotate(270)" />
    </g>
  </svg>
)

// ============================================================================
// 6. MAIN RENDERER: THE ARTIFACT
// This combines all layers into the final card visual.
// ============================================================================
const LostCivilizationBlob = ({ number, cardColor }: BlobProps) => {
  const isWild = number === '11' || number === '13'
  
  // FIX: We remove '12' (+2) from this list so it uses the TEXT renderer, not the ICON renderer.
  // Only Reverse ('10') and Skip ('14') will use glyph paths.
  const isSymbolAction = ['10', '14'].includes(number)

  // ... existing gradient logic ...


  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden rounded-[16px]">
      
      {/* ... LAYER 0 (Filters), LAYER 1 (Bedrock), LAYER 2 (Frame) ... */}
      {/* (Keep previous Layers 0-2 exactly the same) */}
      <svg className="absolute w-0 h-0"><FilterDefinitions /></svg>
      <div 
        className="absolute inset-0 bg-[#2c3e50]"
        style={{
          boxShadow: 'inset 0 0 40px rgba(0,0,0,0.9)',
          backgroundImage: `
            radial-gradient(circle at 50% 50%, rgba(255,255,255,0.05), transparent 70%),
            linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,0.4))
          `
        }}
      />
      <svg className="absolute inset-0 w-full h-full opacity-40 mix-blend-overlay">
        <rect width="100%" height="100%" filter="url(#filter-stone)" />
      </svg>
      <FrameLayer color={isWild ? '#ffffff' : cardColor} />

      {/* ------------------------------------------------------ */}
      {/* LAYER 3: THE CENTER SOCKET                             */}
      {/* ------------------------------------------------------ */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div 
          className="relative flex items-center justify-center"
          style={{ width: isWild ? '75%' : '65%', height: isWild ? '75%' : '65%' }}
        >
          {isWild && (
            <div className="absolute inset-[-10px] rounded-full blur-md animate-pulse bg-gradient-to-tr from-yellow-400 via-red-500 to-blue-500 opacity-50" />
          )}

          {/* SCENARIO A: WILD +4 (GOLDEN TOTEM) - Kept same */}
          {number === '13' && (
            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-2xl">
              <defs>
                <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fff8e1" />
                  <stop offset="50%" stopColor="#f1c40f" />
                  <stop offset="100%" stopColor="#b7950b" />
                </linearGradient>
              </defs>
              <path d="M50,5 L85,25 L85,60 C85,80 50,95 50,95 C50,95 15,80 15,60 L15,25 Z" fill="url(#goldGrad)" stroke="#fff" strokeWidth="2" filter="url(#filter-gold-bevel)" />
              <text x="50" y="65" fontSize="45" fontWeight="900" textAnchor="middle" fill="#3e2723" fontFamily="Impact, sans-serif" filter="url(#filter-carved-stone)">+4</text>
            </svg>
          )}

          {/* SCENARIO B: WILD (PRISM) - Kept same */}
          {number === '11' && (
             <svg viewBox="0 0 100 100" className="w-full h-full animate-[spin_10s_linear_infinite]">
               <circle cx="50" cy="50" r="45" fill="none" stroke="url(#wildStroke)" strokeWidth="3" strokeDasharray="10,5" />
               <defs>
                 <linearGradient id="wildStroke">
                   <stop offset="0%" stopColor="#e74c3c" />
                   <stop offset="50%" stopColor="#f1c40f" />
                   <stop offset="100%" stopColor="#3498db" />
                 </linearGradient>
               </defs>
               <path d="M50,10 L90,50 L50,90 L10,50 Z" fill="url(#wildStroke)" opacity="0.8" filter="url(#filter-magic-glow)" />
               <text x="50" y="55" fontSize="16" fill="white" textAnchor="middle" fontWeight="bold">WILD</text>
             </svg>
          )}

          {/* SCENARIO C: STANDARD NUMBER / ACTION */}
          {!isWild && (
            <div className="relative w-full h-full flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
                {/* Stone Circle Background */}
                <circle cx="50" cy="50" r="48" fill="#1c2833" stroke={cardColor} strokeWidth="2" filter="url(#filter-stone)" />
                <circle cx="50" cy="50" r="40" fill="none" stroke={cardColor} strokeWidth="1" strokeOpacity="0.5" strokeDasharray="2,2" />

                {/* --- FIX IS HERE --- */}
                {/* If it's a SYMBOL action (Reverse/Skip), render Path. Otherwise (+2 or 0-9), render Text. */}
                {isSymbolAction ? (
                   <path 
                    d={getPathForSymbol(number === '10' ? '↺' : '⊘') || ''} 
                    fill="url(#glyphGrad)"
                    stroke="rgba(0,0,0,0.5)"
                    strokeWidth="1"
                    filter="url(#filter-gold-bevel)"
                    transform="scale(0.8) translate(12,12)"
                   />
                ) : (
                  <text 
                    x="50" y="70" 
                    // Adjust font size: Smaller for "+2" (55), larger for "0-9" (70)
                    fontSize={number === '12' ? "55" : "70"} 
                    fontWeight="900" 
                    textAnchor="middle" 
                    fill="url(#glyphGrad)"
                    filter="url(#filter-gold-bevel)"
                    fontFamily="serif"
                    style={{ textShadow: `0px 4px 10px ${cardColor}` }}
                  >
                    {/* Explicitly render +2 */}
                    {number === '12' ? '+2' : number}
                  </text>
                )}

                <defs>
                  <linearGradient id="glyphGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="50%" stopColor="#e5e7e9" />
                    <stop offset="100%" stopColor="#bdc3c7" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          )}
        </div>
      </div>

      <AtmosphereLayer />
    </div>
  )
}
// ============================================================================
// 7. THEME EXPORT
// Registering the configuration.
// ============================================================================
export const LostCivilizationTheme: UnoCardTheme = {
  id: 'arcade',
  name: 'Arcade',
  
  colors: ancientColors,
  supportsPatterns: false,
  
  // -- BACKGROUND LOGIC --
  getCustomBackground: (_) => {
    // We return a simple base here because the complex logic 
    // is handled inside the renderBlob component (Layer 1).
    // However, we set the border here for the physical card edge.
    return {
      backgroundColor: '#17202a',
      border: `none`, // We handle border in SVG
      boxShadow: `
        0 10px 25px -5px rgba(0,0,0,0.7),
        0 4px 10px -2px rgba(0,0,0,0.5)
      `,
      borderRadius: '16px',
    }
  },

  // -- VISIBILITY CONTROLS --
  // We hide EVERYTHING default to take full control
  hideCenterPiece: true,
  hideCornerNumbers: true, // We will render small corner numbers in future updates if needed, but for "Artefact" look, we hide them.

  cardStyle: {
    borderWidth: '0',
    borderColor: 'transparent',
    borderRadius: '16px',
    textColor: 'white',
    // We add a subtle pulsing glow for the active player via CSS classes in the parent,
    // but here we define the static properties.
  },

  renderBlob: LostCivilizationBlob,

  // -- LAYOUT OVERRIDES --
  layout: {
    contentPosition: {
      top: '50%',
      left: '50%',
      scale: 1.0,
      color: 'white',
    },
    // If we enabled corner numbers, this is where they would be
    cornerPosition: {
      topLeft: { top: '8px', left: '8px' },
      bottomRight: { bottom: '8px', right: '8px' },
    },
  },
}

export default LostCivilizationTheme