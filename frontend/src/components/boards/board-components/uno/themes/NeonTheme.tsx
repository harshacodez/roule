import type { BlobProps, UnoCardTheme, UnoColors } from './types'

// ------------------------------------------------------------------
// 1. Original Colors (Restored)
// ------------------------------------------------------------------
export const neonColors: UnoColors = {
  red: { main: '#ff3366', pattern: '#ff3366' },
  blue: { main: '#00ccff', pattern: '#00ccff' },
  green: { main: '#33ff66', pattern: '#33ff66' },
  yellow: { main: '#ffee00', pattern: '#ffee00' },
  pink: { main: '#ff66cc', pattern: '#ff66cc' },
  purple: { main: '#aa66ff', pattern: '#aa66ff' },
  teal: { main: '#00ddcc', pattern: '#00ddcc' },
  orange: { main: '#ff8833', pattern: '#ff8833' },
  black: { main: '#1a1a2e', pattern: '#1a1a2e' },
}

// ------------------------------------------------------------------
// 2. Background Pattern: "Digital Circuit"
// Clean, sharp lines. No fuzzy gradients.
// ------------------------------------------------------------------
const getNeonBackground = (cardColor: string) => {
  // Very subtle tint for the background, 10% opacity
  const line = `${cardColor}1A` 
  const bg = '#1a1a2e' // Dark navy base from your black color

  return {
    backgroundColor: bg,
    backgroundImage: `
      linear-gradient(30deg, ${line} 12%, transparent 12.5%, transparent 87%, ${line} 87.5%, ${line}),
      linear-gradient(150deg, ${line} 12%, transparent 12.5%, transparent 87%, ${line} 87.5%, ${line}),
      linear-gradient(30deg, ${line} 12%, transparent 12.5%, transparent 87%, ${line} 87.5%, ${line}),
      linear-gradient(150deg, ${line} 12%, transparent 12.5%, transparent 87%, ${line} 87.5%, ${line}),
      radial-gradient(circle at center, transparent 30%, ${bg} 100%)
    `,
    backgroundSize: '20px 35px',
    backgroundPosition: '0 0, 0 0, 10px 18px, 10px 18px, 0 0',
  }
}

// ------------------------------------------------------------------
// 3. The "Blob": Precision HUD
// Sharp geometric rings. No blurs.
// ------------------------------------------------------------------
const NeonBlob = ({ number, cardColor }: BlobProps) => {
  const isWild = number === '11' // Only the wild card gets colorful blob
  
  // Wild cards get a sharp multi-colored border
  const wildGradient = 'conic-gradient(#ff3366, #00ccff, #ffee00, #33ff66, #ff3366)'
  
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {/* Outer Ring - Tech Scale */}
      <div 
        className="w-[85%] aspect-square rounded-full border border-dashed opacity-30 flex items-center justify-center rotate-45"
        style={{ borderColor: isWild ? '#fff' : cardColor }}
      />

      {/* Main Container Ring */}
      <div 
        className="absolute w-[75%] aspect-square rounded-full flex items-center justify-center bg-[#1a1a2e]"
        style={{ 
          // Solid border, no glow
          border: isWild ? 'none' : `3px solid ${cardColor}`,
          // For wild cards, we simulate a border using padding + background gradient
          background: isWild ? wildGradient : undefined, 
          padding: isWild ? '3px' : '0' 
        }}
      >
        {/* Inner Mask for Wild Cards (creates the hollow effect) */}
        {isWild && (
          <div className="w-full h-full rounded-full bg-[#1a1a2e]" />
        )}

        {/* Decorative "Data Lines" inside the circle */}
        <div className="absolute w-full h-full rounded-full border-[1px] opacity-20 scale-75" 
             style={{ borderColor: isWild ? '#fff' : cardColor }} 
        />
        
        {/* Horizontal Crosshair */}
        <div className="absolute w-[120%] h-[1px] opacity-40" 
             style={{ backgroundColor: isWild ? '#fff' : cardColor }} 
        />
        
        {/* Vertical Crosshair */}
        <div className="absolute h-[120%] w-[1px] opacity-40" 
             style={{ backgroundColor: isWild ? '#fff' : cardColor }} 
        />
      </div>
    </div>
  )
}

// ------------------------------------------------------------------
// 4. Theme Configuration
// ------------------------------------------------------------------
export const NeonTheme: UnoCardTheme = {
  id: 'neon-clean',
  name: 'Neon Clean',
  
  colors: neonColors,
  supportsPatterns: true,
  
  getCustomBackground: getNeonBackground,
  
  cardStyle: {
    // Sharp borders, standard shadow (no bloom)
    borderWidth: '2px',
    borderColor: 'currentColor',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.4)', // Standard sleek shadow
  },
  
  renderBlob: NeonBlob,
}

export default NeonTheme