
import type { BlobProps, UnoCardTheme, UnoColors } from './types'

// ============================================================================
// 1. CONFIGURATION: EARTHY TRIBAL PALETTE
// Inspired by natural pigments: Ochre, Terracotta, Charcoal, and Leaf.
// ============================================================================
export const folkColors: UnoColors = {
  // Red Earth (Terracotta)
  red:    { main: '#A6372D', pattern: '#78221c' }, 
  // Deep River (Indigo/Clay)
  blue:   { main: '#2C5F78', pattern: '#1a3c4d' }, 
  // Forest Canopy (Moss)
  green:  { main: '#4B6E32', pattern: '#2d451e' }, 
  // Turmeric (Mustard)
  yellow: { main: '#D99E32', pattern: '#9c6f1c' }, 
  
  // Wild / Special
  pink:   { main: '#C25B8E', pattern: '#8a3c63' },
  purple: { main: '#6D4C85', pattern: '#452e57' },
  teal:   { main: '#388E8E', pattern: '#215c5c' },
  orange: { main: '#C86428', pattern: '#8f4318' },
  black:  { main: '#2F2F2F', pattern: '#1a1a1a' },
}

// ============================================================================
// 3. SVG ASSETS: WARLI FIGURES & PATTERNS
// Reusable paths for stick figures and geometric borders.
// ============================================================================
const WarliAssets = {
  // The classic "Sawtooth" border pattern
  borderTriangle: "M0,0 L10,10 L20,0 Z",
  
  // Stick Figure: Dancing Man (Tarpa Style)
  dancer1: `
    M15,10 C15,7 18,7 18,10 L18,12 
    M10,15 L23,15 
    M16.5,12 L10,20 L23,20 L16.5,12 
    M16.5,20 L16.5,25 
    M16.5,25 L12,32 M16.5,25 L21,32
    M10,15 L5,10 M23,15 L28,10
    M16.5,6 A2.5,2.5 0 1,1 16.6,6
  `,
  
  // Stick Figure: Playing Drum
  drummer: `
    M35,10 C35,7 38,7 38,10 L38,12
    M30,15 L43,15
    M36.5,12 L30,20 L43,20 L36.5,12
    M36.5,20 L36.5,25
    M36.5,25 L32,32 M36.5,25 L41,32
    M30,15 L25,18 M43,15 L46,13
    M36.5,6 A2.5,2.5 0 1,1 36.6,6
    M28,18 A3,3 0 1,0 28,24 A3,3 0 1,0 28,18
  `,

  // Jungle Leaf
  leaf: "M0,0 Q10,-10 20,0 Q10,10 0,0 M0,0 L20,0",

  // Spiral Symbol for '0' (The Cycle of Life / Tarpa end)
  spiral: `
    M0,0 
    m0,0 a4,4 0 0 1 0,-8 a8,8 0 0 1 0,16 a14,14 0 0 1 0,-28 
    a22,22 0 0 1 0,44 a30,30 0 0 1 0,-60
  `,
}

// ============================================================================
// 3. SVG FILTERS: THE "HAND-PAINTED" LOOK
// Simulates rough wall texture and rice-paste paint application.
// ============================================================================
const WarliFilters = () => (
  <defs>
    {/* A. Mud Wall Texture (Background) */}
    <filter id="filter-mud-wall" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" result="noise" />
      <feColorMatrix type="matrix" values="0.4 0 0 0 0  0 0.35 0 0 0  0 0 0.3 0 0  0 0 0 1 0" in="noise" result="coloredNoise" />
      <feComposite operator="in" in="coloredNoise" in2="SourceGraphic" result="composite" />
      <feBlend mode="multiply" in="composite" in2="SourceGraphic" />
    </filter>

    {/* B. Rice Paste Effect (Rough Edges for White Lines) */}
    <filter id="filter-rice-paste">
      <feTurbulence type="fractalNoise" baseFrequency="0.1" numOctaves="1" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="2" xChannelSelector="R" yChannelSelector="G" />
      <feGaussianBlur stdDeviation="0.4" />
      <feComponentTransfer>
        <feFuncA type="linear" slope="1.5" intercept="-0.2" />
      </feComponentTransfer>
    </filter>

    {/* C. Shadow for Depth */}
    <filter id="filter-shadow">
      <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodColor="black" floodOpacity="0.4" />
    </filter>
  </defs>
)

// ============================================================================
// 4. COMPONENT: THE TRIBAL BORDER (Layer 3)
// A geometric repeating pattern typical of Warli art.
// ============================================================================
const TribalBorder = () => {
  // Generate repeating triangles for the border
  const triangles = []
  for (let i = 0; i < 20; i++) {
    triangles.push(<path key={`t-top-${i}`} d={WarliAssets.borderTriangle} transform={`translate(${5 + i * 9}, 5) scale(0.5)`} fill="white" />)
    triangles.push(<path key={`t-bot-${i}`} d={WarliAssets.borderTriangle} transform={`translate(${5 + i * 9}, 90) scale(0.5) rotate(180)`} fill="white" />)
  }
  for (let i = 0; i < 20; i++) {
    triangles.push(<path key={`t-left-${i}`} d={WarliAssets.borderTriangle} transform={`translate(10, ${5 + i * 9}) scale(0.5) rotate(-90)`} fill="white" />)
    triangles.push(<path key={`t-right-${i}`} d={WarliAssets.borderTriangle} transform={`translate(90, ${5 + i * 9}) scale(0.5) rotate(90)`} fill="white" />)
  }

  return (
    <g filter="url(#filter-rice-paste)" opacity="0.9">
      {/* Outer Line */}
      <rect x="5" y="5" width="90" height="90" fill="none" stroke="white" strokeWidth="2" />
      {/* Inner Line */}
      <rect x="12" y="12" width="76" height="76" fill="none" stroke="white" strokeWidth="1" />
      {/* The Triangles */}
      {triangles}
    </g>
  )
}

// ============================================================================
// 5. COMPONENT: THE FOREST SCENE (Layer 4)
// Warli figures dancing in the jungle.
// ============================================================================
const WarliScene = () => {
  return (
    <g filter="url(#filter-rice-paste)" fill="white" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {/* Warli Composition:
         We place figures in a circle or semi-circle around the center.
      */}
      
      {/* Top Left: The Drummer */}
      <g transform="translate(15, 15) scale(0.6)">
        <path d={WarliAssets.drummer} fill="none" />
      </g>
      
      {/* Top Right: The Dancer */}
      <g transform="translate(65, 15) scale(0.6)">
        <path d={WarliAssets.dancer1} fill="none" />
      </g>
      
      {/* Bottom Left: Dancer (Mirrored) */}
      <g transform="translate(15, 65) scale(0.6)">
        <path d={WarliAssets.dancer1} fill="none" transform="scale(-1, 1) translate(-40, 0)" />
      </g>

      {/* Bottom Right: Drummer (Mirrored) */}
      <g transform="translate(65, 65) scale(0.6)">
        <path d={WarliAssets.drummer} fill="none" transform="scale(-1, 1) translate(-40, 0)" />
      </g>

      {/* Forest Elements: Vines & Leaves */}
      <g stroke="#8FBC8F" strokeWidth="1" fill="none" opacity="0.6">
        <path d="M5,5 Q20,20 15,40" />
        <path d="M95,5 Q80,20 85,40" />
        <path d="M5,95 Q20,80 15,60" />
        <path d="M95,95 Q80,80 85,60" />
        
        {/* Leaves attached to vines */}
        <g transform="translate(10, 20) rotate(45) scale(0.3)"><path d={WarliAssets.leaf} fill="#8FBC8F"/></g>
        <g transform="translate(90, 20) rotate(-45) scale(0.3)"><path d={WarliAssets.leaf} fill="#8FBC8F"/></g>
        <g transform="translate(10, 80) rotate(135) scale(0.3)"><path d={WarliAssets.leaf} fill="#8FBC8F"/></g>
      </g>
    </g>
  )
}

// ============================================================================
// 6. MAIN RENDERER
// ============================================================================
const WarliArtBlob = ({ number, cardColor }: BlobProps) => {
  const isWild = number === '11' || number === '13'
  
  // Custom Typography for the "Rice Paint" look
  // If it's a symbol (Reverse/Skip), we use text characters but style them heavily.
  let displayContent = number
  let fontSize = 55

  if (number === '10') { displayContent = '↺'; fontSize = 50; }
  if (number === '12') { displayContent = '+2'; fontSize = 45; }
  if (number === '14') { displayContent = '⊘'; fontSize = 50; }
  if (number === '13') { displayContent = '+4'; fontSize = 45; }


  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden rounded-[14px]">
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
        <WarliFilters />

        {/* --- LAYER 1: MUD WALL BACKGROUND --- */}
        {/* Base Color */}
        <rect x="0" y="0" width="100" height="100" fill={cardColor} />
        {/* Mud Texture Overlay */}
        <rect x="0" y="0" width="100" height="100" filter="url(#filter-mud-wall)" opacity="0.5" style={{ mixBlendMode: 'multiply' }} />
        {/* Vignette */}
        <radialGradient id="mudVignette">
          <stop offset="60%" stopColor="black" stopOpacity="0" />
          <stop offset="100%" stopColor="black" stopOpacity="0.6" />
        </radialGradient>
        <rect x="0" y="0" width="100" height="100" fill="url(#mudVignette)" />

        {/* --- LAYER 2: TRIBAL BORDER (GEOMETRIC) --- */}
        <TribalBorder />

        {/* --- LAYER 3: WARLI FIGURES & JUNGLE --- */}
        <WarliScene />

        {/* --- LAYER 4: CENTERPIECE --- */}
        
        {/* SCENARIO A: WILD CARD (Tribal Color Wheel) */}
        {isWild && (
          <g transform="translate(50, 50)" filter="url(#filter-shadow)">
            {/* The 4-part circle representing unity of tribes/colors */}
            <g filter="url(#filter-rice-paste)">
              {/* Top - Red */}
              <path d="M0,0 L0,-38 A38,38 0 0,1 38,0 Z" fill="#A6372D" />
              {/* Right - Yellow */}
              <path d="M0,0 L38,0 A38,38 0 0,1 0,38 Z" fill="#D99E32" />
              {/* Bottom - Green */}
              <path d="M0,0 L0,38 A38,38 0 0,1 -38,0 Z" fill="#4B6E32" />
              {/* Left - Blue */}
              <path d="M0,0 L-38,0 A38,38 0 0,1 0,-38 Z" fill="#2C5F78" />
              
              {/* White Dividers (Rice Paste) */}
              <line x1="0" y1="-38" x2="0" y2="38" stroke="white" strokeWidth="3" />
              <line x1="-38" y1="0" x2="38" y2="0" stroke="white" strokeWidth="3" />
              
              {/* Outer Ring */}
              <circle r="38" fill="none" stroke="white" strokeWidth="3" />
            </g>

            {/* Central Decorations */}
            <circle r="12" fill="#3e2723" stroke="white" strokeWidth="2" filter="url(#filter-rice-paste)" />
            <circle r="6" fill="white" filter="url(#filter-rice-paste)" />
            
            {/* If +4, overlay the text clearly */}
            {number === '13' && (
              <text 
                y="15" 
                fontSize="45" 
                fill="white" 
                textAnchor="middle" 
                fontWeight="900" 
                fontFamily="monospace"
                stroke="#3e2723" 
                strokeWidth="4" 
                paintOrder="stroke"
              >
                +4
              </text>
            )}
            
            {/* If Wild, maybe a simple symbol or leave it as the pure color wheel */}
            {number === '11' && (
              <text 
                y="4" 
                fontSize="24" 
                fill="#3e2723" 
                textAnchor="middle" 
                fontWeight="bold" 
                fontFamily="monospace"
              >
                W
              </text>
            )}
          </g>
        )}

        {/* SCENARIO B: STANDARD CARD (Rice Paste Circle or Spiral) */}
        {!isWild && (
          <g transform="translate(50, 50)" filter="url(#filter-shadow)">
             
             {/* ALL CARDS: Circle Frame */}
             <circle r="30" fill="none" stroke="white" strokeWidth="2" filter="url(#filter-rice-paste)" />
             
             {/* Inner Rays */}
             <g stroke="white" strokeWidth="1.5" strokeLinecap="round">
               {[...Array(12)].map((_, i) => (
                 <line key={i} x1="32" y1="0" x2="36" y2="0" transform={`rotate(${i * 30})`} />
               ))}
             </g>

             {/* The Number / Symbol (Text) */}
             {number === '0' ? (
               // Render 0 as a simple geometric oval to avoid font issues (slashed zero)
               <ellipse
                 cx="0" 
                 cy="2" 
                 rx="14" 
                 ry="21"
                 fill="none"
                 stroke="white"
                 strokeWidth="5"
                 filter="url(#filter-rice-paste)"
               />
             ) : (
               <text 
                 x="0" 
                 y={number === '12' || number === '13' ? 15 : 18} 
                 fontSize={fontSize} 
                 fill="white" 
                 textAnchor="middle" 
                 fontFamily="'Brush Script MT', 'Comic Sans MS', cursive" 
                 fontWeight="bold"
                 filter="url(#filter-rice-paste)"
               >
                 {displayContent}
               </text>
             )}
          </g>
        )}

      </svg>
    </div>
  )
}

// ============================================================================
// 7. EXPORT
// ============================================================================
export const FolkTheme: UnoCardTheme = {
  id: 'folk',
  name: 'Folk Art',
  colors: folkColors,
  supportsPatterns: false,
  
  // We use the Blob to render EVERYTHING (background, frame, content)
  // to ensure perfect alignment of the Warli art.
  hideCenterPiece: true,
  hideCornerNumbers: true, // Warli art usually doesn't have small numbers in corners

  getCustomBackground: () => ({
    backgroundColor: 'transparent', // Handled by SVG
    boxShadow: 'none', // Handled by SVG
  }),

  cardStyle: {
    borderWidth: '0px',
    borderColor: 'transparent',
    borderRadius: '14px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.4)', // Physical card shadow
    textColor: 'white',
  },

  renderBlob: WarliArtBlob,

  layout: {
    contentPosition: { top: '50%', left: '50%', scale: 1, color: 'white' }
  }
}

export default FolkTheme
