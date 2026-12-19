import type { BlobProps, UnoCardTheme, UnoColors } from './types'

// ------------------------------------------------------------------
// 1. Colors: High Contrast Print
// We use slightly darker shades so they are legible on white text.
// ------------------------------------------------------------------
export const bauhausColors: UnoColors = {
  red:    { main: '#D93025', pattern: '#D93025' }, // Google Red
  blue:   { main: '#1A73E8', pattern: '#1A73E8' }, // Google Blue
  green:  { main: '#1E8E3E', pattern: '#1E8E3E' }, // Google Green
  yellow: { main: '#F9AB00', pattern: '#F9AB00' }, // Google Yellowish
  
  // Secondaries
  pink:   { main: '#D01884', pattern: '#D01884' },
  purple: { main: '#9334E6', pattern: '#9334E6' },
  teal:   { main: '#007B83', pattern: '#007B83' },
  orange: { main: '#E8710A', pattern: '#E8710A' },
  black:  { main: '#202124', pattern: '#202124' },
}

// ------------------------------------------------------------------
// 2. Background: Pure White Canvas
// ------------------------------------------------------------------
const getBauhausBackground = (cardColor: string) => {
  return {
    backgroundColor: '#ffffff',
    // A thick, bold border in the card's color. 
    // This acts as the "suit" indicator.
    border: `3px solid ${cardColor}`,
    backgroundSize: 'cover',
  }
}

// ------------------------------------------------------------------
// 3. The "Blob": Typography Only
// We are hijacking the blob to render the Text instead of a shape.
// ------------------------------------------------------------------
const BauhausContent = ({ number, cardColor }: BlobProps) => {
  const isWild = number === '11'      // Color change / Wild
  const isPlusFour = number === '13'  // Draw 4
  const isAction = ['10', '11', '12', '13', '14'].includes(number)

  // -------------------------
  // WILD CARD (color change): The Color Wheel + "WILD"
  // -------------------------
  if (isWild) {
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        <div 
          className="w-[60%] h-[60%] rounded-full border-[6px]"
          style={{
            borderColor: 'transparent',
            background: `conic-gradient(
              #D93025 0deg 90deg, 
              #1A73E8 90deg 180deg, 
              #1E8E3E 180deg 270deg, 
              #F9AB00 270deg 360deg
            )`,
            mask: 'radial-gradient(transparent 55%, black 56%)',
            WebkitMask: 'radial-gradient(transparent 55%, black 56%)'
          }}
        />
        <span className="absolute text-xs font-bold tracking-widest uppercase text-gray-500">
          WILD
        </span>
      </div>
    )
  }

  // -------------------------
  // +4 CARD: Color ring + "+4" text (distinct from Wild)
  // -------------------------
  if (isPlusFour) {
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        <div 
          className="w-[60%] h-[60%] rounded-full border-[6px]"
          style={{
            borderColor: 'transparent',
            background: `conic-gradient(
              #D93025 0deg 90deg, 
              #1A73E8 90deg 180deg, 
              #1E8E3E 180deg 270deg, 
              #F9AB00 270deg 360deg
            )`,
            mask: 'radial-gradient(transparent 55%, black 56%)',
            WebkitMask: 'radial-gradient(transparent 55%, black 56%)'
          }}
        />
        <span 
          className="absolute font-bold text-gray-800"
          style={{ fontSize: '1.75rem', fontFamily: 'Inter, Helvetica, sans-serif' }}
        >
          +4
        </span>
      </div>
    )
  }

  // -------------------------
  // STANDARD CARDS
  // -------------------------
  
  // Mapping standard Uno symbols to clean text if needed
  let displaySymbol = number
  if (number === '10') displaySymbol = '⊘' // Skip
  if (number === '12') displaySymbol = '+2' // Draw 2
  if (number === '14') displaySymbol = '⇄' // Reverse (using standard mapping logic)

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      {/* We render the number HUGE in the center. 
         This replaces the "blob" entirely.
      */}
      <span 
        className="font-bold leading-none"
        style={{
          fontSize: isAction ? '3rem' : '4.5rem',
          color: cardColor, // The text takes the card color
          fontFamily: 'Inter, Helvetica, sans-serif',
          letterSpacing: '-0.05em',
        }}
      >
        {displaySymbol}
      </span>
    </div>
  )
}

// ------------------------------------------------------------------
// 4. Theme Configuration
// ------------------------------------------------------------------
export const BauhausTheme: UnoCardTheme = {
  id: 'bauhaus-minimal',
  name: 'Bauhaus',

  colors: bauhausColors,
  supportsPatterns: false,

  getCustomBackground: getBauhausBackground,

  cardStyle: {
    // Defines the container shape
    borderRadius: '12px',
    borderWidth: '0px', // We handle border in background
    
    // Crisp shadow
    boxShadow: '0 2px 5px rgba(0,0,0,0.08)',
  },

  // Hide default elements - we render everything custom in the blob
  hideCornerNumbers: true,
  hideCenterPiece: true,

  renderBlob: BauhausContent,
}

export default BauhausTheme