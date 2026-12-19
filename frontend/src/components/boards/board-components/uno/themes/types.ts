import type { ReactNode } from 'react'

// Color definitions for UNO cards
export interface UnoColorSet {
  main: string
  pattern: string
}

export type UnoColor = 'red' | 'blue' | 'green' | 'yellow' | 'pink' | 'purple' | 'teal' | 'orange' | 'black'

export type UnoColors = Record<UnoColor, UnoColorSet>

// Background pattern types (only available for themes that support patterns - classic only)
export type BackgroundPattern =
  | 'sunburst'
  | 'stripes'
  | 'dots'
  | 'plain'
  | 'halftone'
  | 'crosshatch'
  | 'wavy'
  | 'checkerboard'
  | 'bubbles'

export interface PatternInfo {
  image: string
  size: string
}

// Props for blob render function
export interface BlobProps {
  number: string
  cardColor: string
  className?: string
}

// =============================================================================
// ASSET & LAYERING SYSTEM
// For creating high-end card visuals like Hearthstone, Balatro, MTG
// =============================================================================

// Layout positioning for card elements
export interface CardLayout {
  // Where does the main art/illustration sit?
  artPosition?: {
    top?: string      // e.g. "50%"
    left?: string     // e.g. "50%"
    width?: string    // e.g. "80%"
    height?: string   // e.g. "80%"
    zIndex?: number   // e.g. 1
  }
  // Where does the number/symbol content sit?
  contentPosition?: {
    top?: string
    left?: string
    scale?: number
    color?: string    // Override text color per position
  }
  // Corner number positioning override
  cornerPosition?: {
    topLeft?: { top?: string; left?: string }
    bottomRight?: { bottom?: string; right?: string }
  }
}

// Illustration info returned by getIllustration
export interface IllustrationInfo {
  src: string
  scale?: number      // Zoom level for this specific image
  rotate?: number     // Rotation adjustment in degrees
  flip?: boolean      // Horizontal flip
  opacity?: number    // 0-1
}

// Asset definitions for image-based themes
export interface CardAssets {
  // 1. The material texture (e.g., 'wood-texture.webp', 'parchment.jpg')
  //    This is the bottom-most layer
  baseTexture?: string

  // 2. The frame/border overlay (can be different per color)
  //    This sits on TOP of everything as a decorative border
  getFrame?: (cardColor: string) => string | null

  // 3. The specific illustration for this card number
  //    This is the main "art" layer
  getIllustration?: (number: string, cardColor: string) => IllustrationInfo | null

  // 4. Optional: Additional decorative overlays (shine, foil effect, etc.)
  overlays?: string[]
}

// Theme configuration interface
// NOTE: Themes should ONLY customize colors, blob, and card styling
// Icon proportions are NEVER changed to preserve the original design
export interface UnoCardTheme {
  // Theme identifier
  id: string
  name: string

  // Colors - if not provided, uses default colors
  colors?: Partial<UnoColors>

  // Whether this theme supports the classic background patterns (wavy, dots, etc.)
  supportsPatterns: boolean

  // Default pattern (only used if supportsPatterns is true)
  defaultPattern?: BackgroundPattern

  // Pattern generator function (only for classic theme with multiple patterns)
  getPatterns?: (patternColor: string) => Record<BackgroundPattern, PatternInfo>

  // Custom background pattern for non-classic themes (CSS background properties)
  // This is a function that takes the card color and returns CSS background properties
  getCustomBackground?: (cardColor: string) => {
    backgroundImage?: string
    backgroundSize?: string
    backgroundPosition?: string
    backgroundColor?: string
    border?: string
  }

  // Card styling (border, shadow, etc.)
  cardStyle?: {
    borderWidth?: string
    borderColor?: string
    borderRadius?: string
    boxShadow?: string
    textColor?: string // Text color for numbers/symbols (defaults to white)
    backgroundColor?: string
  }

  // Visibility controls - allows themes to hide default elements
  hideCornerNumbers?: boolean  // Hide top/bottom corner numbers
  hideCenterPiece?: boolean    // Hide the default center piece (number/icon)

  // Custom blob render function (the ellipse behind the center piece)
  // NOTE: If using asset system, you can set renderBlob to () => null to disable
  renderBlob?: (props: BlobProps) => ReactNode

  // =============================================================================
  // ASSET & LAYERING SYSTEM (Optional - for premium card visuals)
  // =============================================================================

  // Image assets (textures, frames, illustrations)
  assets?: CardAssets

  // Custom layout/positioning for card elements
  layout?: CardLayout
}

// Theme registry type
export type ThemeRegistry = Record<string, UnoCardTheme>
