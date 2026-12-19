export interface LudoHomeThemeProps {
  position: 'tl' | 'tr' | 'bl' | 'br'
  positionClass: Record<'tl' | 'tr' | 'bl' | 'br', string>
  colors: ColorScheme
  positions: readonly string[]
  /** True when this home belongs to the current player (so theme can show turn effects). Passed from LudoHome so memoized themes re-render when turn changes. */
  isActiveHome?: boolean
}

export interface ColorScheme {
  outer: string
  token: string
  border: string
  shadow: string
  glow: string
  symbol: string
}

export const defaultColorScheme: Record<'tl' | 'tr' | 'bl' | 'br', ColorScheme> = {
  tl: {
    outer: 'from-blue-900 via-blue-700 to-blue-900',
    token: 'from-blue-800 to-blue-600',
    border: 'border-blue-700',
    shadow: 'shadow-blue-900/50',
    glow: 'rgba(59, 130, 246, 0.3)',
    symbol: '𓀭',
  },
  tr: {
    outer: 'from-amber-700 via-yellow-600 to-amber-800',
    token: 'from-yellow-700 to-yellow-500',
    border: 'border-yellow-700',
    shadow: 'shadow-yellow-900/50',
    glow: 'rgba(234, 179, 8, 0.3)',
    symbol: '𓇳',
  },
  bl: {
    outer: 'from-red-900 via-red-700 to-red-900',
    token: 'from-red-800 to-red-600',
    border: 'border-red-700',
    shadow: 'shadow-red-900/50',
    glow: 'rgba(220, 38, 38, 0.3)',
    symbol: '𓊖',
  },
  br: {
    outer: 'from-teal-800 via-teal-600 to-teal-800',
    token: 'from-teal-700 to-teal-500',
    border: 'border-teal-700',
    shadow: 'shadow-teal-900/50',
    glow: 'rgba(20, 184, 166, 0.3)',
    symbol: '𓁟',
  },
}

export const positionClassMap: Record<'tl' | 'tr' | 'bl' | 'br', string> = {
  tl: 'top-0 left-0',
  br: 'right-0 bottom-0',
  bl: 'bottom-0 left-0',
  tr: 'right-0 top-0',
}

export const positions = ['tl', 'tr', 'bl', 'br']
