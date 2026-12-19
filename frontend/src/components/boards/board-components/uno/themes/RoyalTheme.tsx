import type { BlobProps, UnoCardTheme, UnoColors } from './types'

// ------------------------------------------------------------------
// 1. ASSETS: INLINE SVG GRAPHICS
// We define these as strings so we don't need external files.
// ------------------------------------------------------------------

// A noise filter to make the color look like ancient stone
const STONE_TEXTURE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.15'/%3E%3C/svg%3E")`

// A repeating pattern of Hieroglyphs (Ankhs and Waves)
const HIEROGLYPH_PATTERN = `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23d4af37' fill-opacity='0.15' fill-rule='evenodd'%3E%3Cpath d='M30 30c0-5 4-9 9-9s9 4 9 9-4 9-9 9-9-4-9-9zm9-7c-3.8 0-7 3.2-7 7s3.2 7 7 7 7-3.2 7-7-3.2-7-7-7zM0 30c0-5 4-9 9-9s9 4 9 9-4 9-9 9-9-4-9-9zm9-7c-3.8 0-7 3.2-7 7s3.2 7 7 7 7-3.2 7-7-3.2-7-7-7z'/%3E%3Cpath d='M10 0h40v2H10zM10 58h40v2H10z'/%3E%3C/g%3E%3C/svg%3E")`

// ------------------------------------------------------------------
// 2. COLORS: ROYAL GEMSTONES
// ------------------------------------------------------------------
export const royalColors: UnoColors = {
  red: { main: '#8B0000', pattern: '#570000' },     // Dark Carnelian
  blue: { main: '#101D38', pattern: '#060C18' },    // Deep Nile Night
  green: { main: '#0B3822', pattern: '#03180E' },   // Malachite
  yellow: { main: '#B8860B', pattern: '#825e06' },  // Dark Gold
  pink: { main: '#800020', pattern: '#4d0013' },    // Burgundy
  purple: { main: '#4B0082', pattern: '#290047' },  // Indigo
  teal: { main: '#004848', pattern: '#002626' },    // Deep Teal
  orange: { main: '#A04000', pattern: '#5e2600' },  // Burnt Clay
  black: { main: '#0F0F0F', pattern: '#000000' },   // Obsidian
}

// ------------------------------------------------------------------
// 3. BACKGROUND: THE CARVED STONE TABLET
// ------------------------------------------------------------------
const getPharaohBackground = (cardColor: string) => {
  return {
    backgroundColor: cardColor,
    backgroundImage: `
      /* 1. The Hieroglyphs Overlay */
      ${HIEROGLYPH_PATTERN},
      /* 2. The Stone Noise Texture */
      ${STONE_TEXTURE},
      /* 3. A Deep Vignette to make the center glow */
      radial-gradient(circle at 50% 50%, transparent 25%, rgba(0,0,0,0.6) 100%),
      /* 4. A Golden sheen at the top reflecting 'sunlight' */
      linear-gradient(180deg, rgba(212,175,55,0.2) 0%, transparent 40%)
    `,
    backgroundSize: '60px 60px, 200px 200px, 100% 100%, 100% 100%',
    backgroundBlendMode: 'overlay, soft-light, multiply, screen',
    backgroundPosition: 'center',
  }
}

// ------------------------------------------------------------------
// 4. THE CENTERPIECE: THE SUN DISK OF RA
// We use a React component to render a complex SVG illustration
// ------------------------------------------------------------------
const SunDiskBlob = ({ number }: BlobProps) => {
  const isWild = number === '11'
  
  // Colors for the "Jewel" inside the sun disk
  const wildGradient = "url(#wildGem)"
  const standardGradient = "url(#goldGem)"

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <svg 
        viewBox="0 0 200 300" 
        className="w-full h-full overflow-visible"
        style={{ filter: 'drop-shadow(0px 10px 6px rgba(0,0,0,0.5))' }}
      >
        <defs>
          {/* Gold Gradient for the Frame */}
          <linearGradient id="goldFrame" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#bf953f" />
            <stop offset="25%" stopColor="#fcf6ba" />
            <stop offset="50%" stopColor="#b38728" />
            <stop offset="75%" stopColor="#fbf5b7" />
            <stop offset="100%" stopColor="#aa771c" />
          </linearGradient>

          {/* Standard Gem Gradient (Amber/Gold) */}
          <radialGradient id="goldGem" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff8e1" stopOpacity="0.9" />
            <stop offset="40%" stopColor="#fecb00" />
            <stop offset="100%" stopColor="#b38728" />
          </radialGradient>

          {/* Wild Gem Gradient (Iridescent Scarab) */}
          <radialGradient id="wildGem" cx="50%" cy="50%" r="50%">
            <stop offset="10%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#00ffcc" />
            <stop offset="70%" stopColor="#ff00cc" />
            <stop offset="100%" stopColor="#330066" />
          </radialGradient>
        </defs>

        {/* 1. The Sun Rays (Radiating from behind) */}
        <g opacity="0.6" transform="translate(100, 150)">
           {/* We create rays by rotating a path */}
           {[...Array(12)].map((_, i) => (
             <path 
               key={i}
               d="M-5,-100 L5,-100 L15,-180 L-15,-180 Z" 
               fill="url(#goldFrame)" 
               transform={`rotate(${i * 30})`} 
             />
           ))}
        </g>

        {/* 2. The Cartouche Shape (The main container) */}
        <ellipse 
          cx="100" cy="150" rx="75" ry="100" 
          fill={isWild ? wildGradient : standardGradient} 
          stroke="url(#goldFrame)" 
          strokeWidth="8"
        />

        {/* 3. Inner Decorative Ring */}
        <ellipse 
          cx="100" cy="150" rx="65" ry="90" 
          fill="none" 
          stroke="#7c5c10" 
          strokeWidth="2" 
          strokeDasharray="5,3"
          opacity="0.5"
        />
        
        {/* 4. Top Ornament (The 'Eye' or Sun crown) */}
        <circle cx="100" cy="40" r="15" fill="url(#goldFrame)" stroke="#5e4006" strokeWidth="2" />
        <circle cx="100" cy="40" r="8" fill={isWild ? "#ff0000" : "#2c4a1b"} />

        {/* 5. Bottom Ornament (Lotus Base) */}
        <path 
          d="M70,240 Q100,260 130,240 L130,250 Q100,270 70,250 Z" 
          fill="url(#goldFrame)" 
          stroke="#5e4006" 
          strokeWidth="1"
        />
      </svg>
    </div>
  )
}

// ------------------------------------------------------------------
// 5. THEME CONFIGURATION
// ------------------------------------------------------------------
export const RoyalTheme: UnoCardTheme = {
  id: 'royal-ultimate',
  name: 'Pharaoh\'s Legacy',

  colors: royalColors,
  supportsPatterns: true,

  getCustomBackground: getPharaohBackground,
  renderBlob: SunDiskBlob,

  cardStyle: {
    // A thick, detailed gold border using standard properties
    borderWidth: '6px',
    borderColor: '#C5A059',
    borderRadius: '16px', // Rounded corners like a polished tablet

    // Complex shadow array to simulate 3D Gold Tablet
    boxShadow: `
      /* Outer Drop Shadow */
      0 10px 20px rgba(0,0,0,0.6),
      /* Gold Glow */
      0 0 15px rgba(197, 160, 89, 0.4),
      /* Inner Bevel Highlight */
      inset 2px 2px 4px rgba(255, 255, 255, 0.4),
      /* Inner Bevel Shadow */
      inset -2px -2px 4px rgba(0, 0, 0, 0.4)
    `,
  },
}

export default RoyalTheme