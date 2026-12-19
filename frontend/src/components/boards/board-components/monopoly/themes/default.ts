import type { MonopolyThemeConfig } from './types'

/**
 * Default / Classic theme — current board look.
 * Card: flag gradient + noise (handled in MonopolyCard when no theme override).
 * Corner: dark gradient + dot pattern (current CornerCard style).
 */
const dotPattern = `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='1' fill='rgba(255,255,255,0.03)'/%3E%3C/svg%3E")`
const noiseTexture = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.15'/%3E%3C/svg%3E")`

export const defaultTheme: MonopolyThemeConfig = {
  id: 'default',
  name: 'Classic',
  card: {
    borderRadius: 6,
    border: '1px solid rgba(255,255,255,0.08)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
    backgroundBlendMode: 'overlay',
    // getBackground not set — MonopolyCard uses flag gradient + noise
  },
  corner: {
    background: `
      ${dotPattern},
      ${noiseTexture},
      linear-gradient(145deg, #1e1e24 0%, #16161a 50%, #121215 100%)
    `,
    boxShadow: `
      inset 0 1px 1px rgba(255,255,255,0.05),
      inset 0 -2px 4px rgba(0,0,0,0.4),
      0 2px 8px rgba(0,0,0,0.4),
      0 0 0 1px rgba(255,255,255,0.03)
    `,
    border: '1px solid rgba(255,255,255,0.04)',
    labelColor: '#e5e5e5',
  },
}

export default defaultTheme
