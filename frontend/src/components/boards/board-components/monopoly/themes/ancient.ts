import type { MonopolyThemeConfig } from './types'

/**
 * Ancient Civilizations theme — pyramids, domes, temples, sandstone, gold.
 * Warm desert palette: sandy golds, papyrus beige, deep amber, terracotta,
 * with accents of turquoise (Egyptian) and deep burgundy (Roman).
 * Cards: sandstone texture + hieroglyphic noise + flag tint.
 * Corners: ancient stone with gold inlay.
 */

// Sandstone noise texture
const sandstoneNoise = `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='s'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.04' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23s)' opacity='0.18'/%3E%3C/svg%3E")`

// Hieroglyphic-inspired decorative pattern for corners
const hieroglyphicPattern = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='hiero' width='40' height='40' patternUnits='userSpaceOnUse'%3E%3Cpath d='M10 5 L15 0 L20 5 L15 10 Z' fill='rgba(212,175,85,0.08)'/%3E%3Cpath d='M30 25 L35 20 L40 25 L35 30 Z' fill='rgba(212,175,85,0.06)'/%3E%3Ccircle cx='5' cy='30' r='2' fill='none' stroke='rgba(212,175,85,0.07)' stroke-width='0.5'/%3E%3Cpath d='M20 35 L25 30 L25 35 Z' fill='rgba(212,175,85,0.05)'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23hiero)'/%3E%3C/svg%3E")`

function ancientIconLayer(icon: string): string | null {
  const iconFileByKey: Record<string, string> = {
    inca: 'inca_icon.webp',
    maya: 'maya_icon.webp',
    // Note: file is intentionally spelled "mesopotomia_icon.webp" in public assets.
    mesopotamia: 'mesopotomia_icon.webp',
    mauryan: 'mauryan_icon.webp',
    han: 'han_icon.webp',
    greek: 'greek_icon.webp',
    egyptian: 'egyptian_icon.webp',
    roman: 'roman_icon.webp',
  }

  const file = iconFileByKey[icon]
  if (!file) return null

  // Fill the full card without stretching (preserve aspect ratio).
  // Any overflow is effectively clipped by the card's overflow-hidden container.
  // Slightly bias the image upward so the focal point sits above the text/price.
  return `url("/themes/monopoly/ancient/${file}") center 40%/cover no-repeat`
}

function ancientCardBackground(icon: string): string {
  if (!icon || icon === 'special' || icon === 'property') {
    return `
      ${sandstoneNoise},
      radial-gradient(ellipse 70% 70% at 50% 50%, rgba(180, 140, 60, 0.2) 0%, transparent 50%),
      radial-gradient(ellipse 100% 100% at 50% 50%, rgba(42, 32, 18, 0.95) 0%, rgba(28, 22, 12, 0.98) 100%)
    `
  }
  const iconLayer = ancientIconLayer(icon) ?? 'transparent'
  return `
    ${iconLayer},
    linear-gradient(180deg, rgba(0, 0, 0, 0.35) 0%, rgba(0, 0, 0, 0.35) 100%),
    radial-gradient(ellipse 70% 55% at 50% 52%, rgba(0, 0, 0, 0.35) 0%, transparent 65%),
    radial-gradient(ellipse 65% 65% at 50% 45%, rgba(255, 215, 120, 0.10) 0%, transparent 55%),
    ${sandstoneNoise},
    radial-gradient(ellipse 70% 70% at 50% 50%, rgba(200, 160, 70, 0.15) 0%, transparent 55%),
    radial-gradient(ellipse 100% 100% at 50% 50%, rgba(38, 28, 14, 0.96) 0%, rgba(24, 18, 10, 0.99) 100%)
  `
}

export const ancientTheme: MonopolyThemeConfig = {
  id: 'ancient',
  name: 'Ancient',
  card: {
    getBackground: ancientCardBackground,
    borderRadius: 4,
    border: '1px solid rgba(212, 175, 85, 0.35)',
    boxShadow: `
      0 0 20px rgba(180, 140, 50, 0.15),
      inset 0 1px 0 rgba(255, 220, 120, 0.1),
      0 4px 16px rgba(0, 0, 0, 0.55)
    `,
    textColor: 'rgba(245, 225, 180, 0.95)',
    // Blend icon into sandstone; "screen" removes the dark icon background while keeping gold.
    backgroundBlendMode: 'soft-light, normal, normal, overlay, overlay, overlay, normal',
  },
  corner: {
    background: `
      ${hieroglyphicPattern},
      ${sandstoneNoise},
      radial-gradient(ellipse 100% 100% at 30% 30%, rgba(180, 140, 60, 0.3) 0%, transparent 50%),
      radial-gradient(ellipse 80% 80% at 70% 70%, rgba(140, 80, 40, 0.18) 0%, transparent 45%),
      linear-gradient(160deg, #1a1408 0%, #251c0e 35%, #16100a 100%),
      linear-gradient(135deg, transparent 48%, #16100a 50%)
    `,
    boxShadow: `
      inset 0 0 35px rgba(180, 140, 50, 0.1),
      inset 0 1px 0 rgba(255, 220, 120, 0.08),
      0 0 22px rgba(180, 140, 50, 0.14),
      0 4px 18px rgba(0, 0, 0, 0.55)
    `,
    border: '1px solid rgba(212, 175, 85, 0.2)',
    labelColor: 'rgba(245, 225, 180, 0.95)',
    cornerVoidPatchColor: '#16100a',
  },
  board: {
    containerBackground: `
      radial-gradient(ellipse 120% 120% at 50% 50%, rgba(120, 90, 30, 0.3) 0%, transparent 50%),
      radial-gradient(ellipse 80% 80% at 20% 80%, rgba(160, 80, 30, 0.15) 0%, transparent 45%),
      radial-gradient(ellipse 60% 60% at 80% 20%, rgba(80, 60, 30, 0.2) 0%, transparent 45%),
      linear-gradient(180deg, #0c0a06 0%, #14100a 25%, #1a140c 50%, #0a0806 100%)
    `,
    boardBorder: '2px solid rgba(212, 175, 85, 0.4)',
    boardBoxShadow: `
      0 0 80px rgba(180, 140, 50, 0.25),
      0 0 140px rgba(140, 100, 30, 0.12),
      inset 0 0 80px rgba(0, 0, 0, 0.4)
    `,
    boardBorderRadius: '12px',
    centerBackground: `
      radial-gradient(ellipse 80% 80% at 50% 50%, rgba(212, 175, 85, 0.08) 0%, transparent 60%),
      radial-gradient(ellipse 100% 100% at 50% 50%, rgba(30, 24, 14, 0.82) 0%, rgba(18, 14, 8, 0.9) 100%)
    `,
    hasCustomBackgroundLayer: true,
  },
  jail: {
    background: `
      radial-gradient(ellipse 50% 50% at 30% 30%, rgba(100, 75, 25, 0.25) 0%, transparent 50%),
      radial-gradient(ellipse 60% 60% at 70% 70%, rgba(80, 50, 15, 0.2) 0%, transparent 45%),
      radial-gradient(ellipse 100% 100% at 50% 50%, rgba(22, 16, 8, 0.98) 0%, rgba(12, 8, 4, 0.99) 100%),
      ${sandstoneNoise}
    `,
    boxShadow: `
      inset 0 0 50px rgba(0, 0, 0, 0.7),
      inset 0 0 25px rgba(100, 75, 25, 0.1),
      0 0 24px rgba(212, 175, 85, 0.2),
      0 4px 18px rgba(0, 0, 0, 0.55)
    `,
    border: '1px solid rgba(212, 175, 85, 0.3)',
    innerBorder: '1px solid rgba(212, 175, 85, 0.15)',
    labelBackground: 'linear-gradient(180deg, rgba(120, 85, 25, 0.92) 0%, rgba(80, 55, 18, 0.96) 100%)',
    labelColor: 'rgba(255, 230, 150, 0.95)',
    labelBorder: '1px solid rgba(212, 175, 85, 0.5)',
    labelBoxShadow: '0 0 14px rgba(212, 175, 85, 0.3), inset 0 1px 0 rgba(255, 230, 150, 0.15), 0 2px 6px rgba(0, 0, 0, 0.5)',
    barsVariant: 'ancient',
  },
  popover: {
    contentBackground: 'rgba(24, 18, 10, 0.98)',
    contentBorder: '1px solid rgba(212, 175, 85, 0.3)',
    contentBorderRadius: '10px',
    contentBoxShadow: '0 0 30px rgba(180, 140, 50, 0.18), 0 20px 50px rgba(0, 0, 0, 0.5)',
    headerBorderColor: 'rgba(212, 175, 85, 0.2)',
    titleColor: 'rgba(245, 225, 180, 0.95)',
    subtitleColor: 'rgba(220, 195, 150, 0.8)',
    valueColor: 'rgba(255, 215, 100, 0.95)',
    sectionBorderColor: 'rgba(180, 140, 50, 0.18)',
    accentColor: 'rgba(255, 215, 100, 0.95)',
    accentBg: 'rgba(180, 140, 50, 0.15)',
    secondaryAccentColor: 'rgba(100, 200, 170, 0.95)',
    secondaryAccentBg: 'rgba(60, 160, 120, 0.15)',
    destructiveColor: 'rgba(220, 100, 80, 0.95)',
    destructiveBg: 'rgba(160, 60, 40, 0.2)',
    rentActiveBg: 'rgba(180, 140, 50, 0.35)',
    rentActiveText: 'rgba(255, 255, 255, 0.95)',
    rentInactiveBg: 'rgba(60, 45, 20, 0.35)',
    mutedColor: 'rgba(190, 170, 130, 0.7)',
  },
}

export default ancientTheme
