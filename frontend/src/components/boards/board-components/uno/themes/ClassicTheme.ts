import type { BackgroundPattern, PatternInfo, UnoCardTheme, UnoColors } from './types'

// Default colors - exactly as originally designed
export const classicColors: UnoColors = {
  red: { main: '#dc2626', pattern: '#fecaca' },
  blue: { main: '#2563eb', pattern: '#bfdbfe' },
  green: { main: '#16a34a', pattern: '#bbf7d0' },
  yellow: { main: '#ca8a04', pattern: '#fef08a' },
  pink: { main: '#db2777', pattern: '#fbcfe8' },
  purple: { main: '#9333ea', pattern: '#e9d5ff' },
  teal: { main: '#0d9488', pattern: '#99f6e4' },
  orange: { main: '#f97316', pattern: '#fed7aa' },
  black: { main: '#000000', pattern: '#000000' },
}

// Pattern generator - exactly as originally designed
export const getClassicPatterns = (pColor: string): Record<BackgroundPattern, PatternInfo> => {
  const encoded = encodeURIComponent(pColor)
  const tileSize = '30px'
  const smallTileSize = '15px'

  // Dots: SVG grid of circles so it tiles as a true dot pattern (repeating-radial-gradient makes rings, not dots)
  const dotsSvg = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30"><circle cx="15" cy="15" r="4" fill="${pColor.replace(/"/g, '')}"/></svg>`
  )}`

  // Halftone: smaller dots in a 15px grid
  const halftoneSvg = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"><circle cx="7.5" cy="7.5" r="3" fill="${pColor.replace(/"/g, '')}"/></svg>`
  )}`

  return {
    sunburst: {
      image: `repeating-conic-gradient(from 45deg, ${pColor} 0deg 4deg, transparent 4deg 8deg)`,
      size: 'auto',
    },
    stripes: {
      image: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'%3E%3Cpath d='M0 0L10 10ZM-2 2L2 -2ZM8 12L12 8Z' stroke='${encoded}' stroke-width='2'/%3E%3C/svg%3E")`,
      size: smallTileSize,
    },
    dots: {
      image: `url("${dotsSvg.replace(/"/g, '&quot;')}")`,
      size: tileSize,
    },
    plain: { image: '', size: 'cover' },
    halftone: {
      image: `url("${halftoneSvg.replace(/"/g, '&quot;')}")`,
      size: smallTileSize,
    },
    crosshatch: {
      image: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'%3E%3Cpath d='M0 0L10 10ZM10 0L0 10Z' stroke='${encoded}' stroke-width='1.5' stroke-opacity='0.7'/%3E%3C/svg%3E")`,
      size: smallTileSize,
    },
    wavy: {
      image: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Cpath fill='none' stroke='${encoded}' stroke-width='2' stroke-opacity='0.7' d='M0 10C5 0,15 20,20 10'/%3E%3C/svg%3E")`,
      size: '20px',
    },
    checkerboard: {
      image: `repeating-conic-gradient(${pColor} 0% 25%, transparent 25% 50%)`,
      size: `${tileSize} ${tileSize}`,
    },
    bubbles: {
      image: `radial-gradient(circle at 20% 20%, ${pColor} 12%, transparent 13%), radial-gradient(circle at 80% 60%, ${pColor} 18%, transparent 19%)`,
      size: 'cover',
    },
  }
}

// Classic theme configuration - preserves all original styling
export const ClassicTheme: UnoCardTheme = {
  id: 'classic',
  name: 'Classic',

  colors: classicColors,

  // Classic theme supports all background patterns
  supportsPatterns: true,
  defaultPattern: 'wavy',
  getPatterns: getClassicPatterns,

  // Card styling - exactly as original
  cardStyle: {
    borderWidth: '4px',
    borderColor: 'white',
    borderRadius: '0.5rem', // rounded-lg
  },

  // Blob styling - exactly as original


  // Corner styling - exactly as original


  // Center styling - exactly as original

}

export default ClassicTheme
