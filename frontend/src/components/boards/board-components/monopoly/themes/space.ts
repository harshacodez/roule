import type { MonopolyThemeConfig } from './types'

/** Space-theme accent tints by set (no country flags). */
const SPACE_SET_TINTS: Record<string, string> = {
  satellites: 'rgba(180, 200, 255, 0.25)',
  inner_planets: 'rgba(220, 180, 120, 0.28)',
  outer_planets: 'rgba(120, 200, 220, 0.26)',
  stars: 'rgba(255, 248, 220, 0.28)',
  nebulae: 'rgba(200, 160, 255, 0.24)',
  galaxies: 'rgba(255, 200, 180, 0.22)',
  phenomena: 'rgba(160, 220, 255, 0.26)',
  deep_space: 'rgba(80, 100, 180, 0.3)',
  // Current space theme data uses these keys
  star_clusters: 'rgba(200, 160, 255, 0.24)',
  black_holes: 'rgba(80, 100, 180, 0.3)',
  telescopes: 'rgba(200, 220, 255, 0.22)',
}

/** Map space set icon key to image file in public/themes/monopoly/space/ */
function spaceIconLayer(icon: string): string | null {
  const iconFileByKey: Record<string, string> = {
    satellites: 'satellites_icon.webp',
    inner_planets: 'inner_planets.webp',
    outer_planets: 'outer_planets.webp',
    stars: 'stars_icon.webp',
    nebulae: 'nebulae_icon.webp',
    galaxies: 'galaxies_icon.webp',
    // Best available matches from existing assets
    phenomena: 'starClusters_icon.webp',
    deep_space: 'blackHoles_icon.webp',
    // Current space theme data uses these keys
    star_clusters: 'starClusters_icon.webp',
    black_holes: 'blackHoles_icon.webp',
    telescopes: 'starClusters_icon.webp',
  }
  const file = iconFileByKey[icon]
  if (!file) return null
  return `url("/themes/monopoly/space/${file}") center 40%/cover no-repeat`
}

/**
 * Space theme — solar system palette: deep space + subtle set-based tint (no country flags).
 * Cards: deep space + starfield texture; city/set cards get a small accent tint by set, not flag.
 */
function spaceCardBackground(icon: string): string {
  if (!icon || icon === 'special' || icon === 'property') {
    return `
      radial-gradient(ellipse 80% 80% at 50% 50%, rgba(50, 80, 140, 0.35) 0%, transparent 50%),
      radial-gradient(ellipse 100% 100% at 50% 50%, rgba(15, 25, 50, 0.92) 0%, rgba(8, 12, 28, 0.98) 100%),
      url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='s'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.02' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23s)' opacity='0.12'/%3E%3Ccircle cx='50' cy='80' r='0.5' fill='white' opacity='0.9'/%3E%3Ccircle cx='120' cy='200' r='0.5' fill='white' opacity='0.7'/%3E%3Ccircle cx='280' cy='100' r='0.5' fill='white' opacity='0.8'/%3E%3Ccircle cx='200' cy='320' r='0.5' fill='white' opacity='0.6'/%3E%3Ccircle cx='350' cy='280' r='0.5' fill='white' opacity='0.5'/%3E%3C/svg%3E")
    `
  }
  const iconLayer = spaceIconLayer(icon) ?? 'transparent'
  const tint = SPACE_SET_TINTS[icon]
    ? `linear-gradient(135deg, ${SPACE_SET_TINTS[icon]}, transparent 60%)`
    : 'transparent'
  return `
    ${iconLayer},
    linear-gradient(180deg, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, 0.25) 100%),
    radial-gradient(ellipse 72% 58% at 50% 52%, rgba(0, 0, 0, 0.20) 0%, transparent 65%),
    ${tint},
    radial-gradient(ellipse 80% 80% at 50% 50%, rgba(70, 120, 200, 0.18) 0%, transparent 55%),
    radial-gradient(ellipse 100% 100% at 50% 50%, rgba(12, 18, 40, 0.95) 0%, rgba(6, 10, 25, 0.99) 100%),
    url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='s'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.02' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23s)' opacity='0.1'/%3E%3Ccircle cx='30' cy='60' r='0.5' fill='white' opacity='0.9'/%3E%3Ccircle cx='180' cy='120' r='0.5' fill='white' opacity='0.7'/%3E%3Ccircle cx='300' cy='250' r='0.5' fill='white' opacity='0.8'/%3E%3Ccircle cx='90' cy='300' r='0.5' fill='white' opacity='0.6'/%3E%3C/svg%3E")
  `
}

// Starfield overlay for corners (small stars)
const starfieldOverlay = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='20' cy='30' r='0.8' fill='white' opacity='0.9'/%3E%3Ccircle cx='80' cy='15' r='0.5' fill='white' opacity='0.7'/%3E%3Ccircle cx='150' cy='60' r='0.6' fill='white' opacity='0.8'/%3E%3Ccircle cx='40' cy='120' r='0.5' fill='white' opacity='0.6'/%3E%3Ccircle cx='120' cy='160' r='0.7' fill='white' opacity='0.85'/%3E%3Ccircle cx='180' cy='100' r='0.5' fill='white' opacity='0.5'/%3E%3Ccircle cx='60' cy='180' r='0.5' fill='white' opacity='0.7'/%3E%3C/svg%3E")`

export const spaceTheme: MonopolyThemeConfig = {
  id: 'space',
  name: 'Space',
  card: {
    getBackground: spaceCardBackground,
    borderRadius: 8,
    border: '1px solid rgba(100, 160, 220, 0.4)',
    boxShadow: `
      0 0 28px rgba(80, 140, 200, 0.2),
      inset 0 1px 0 rgba(255,255,255,0.08),
      0 4px 16px rgba(0,0,0,0.5)
    `,
    textColor: 'rgba(220, 230, 255, 0.95)',
    // Softer icon treatment (lower perceived opacity) while still visible.
    backgroundBlendMode: 'soft-light, normal, normal, overlay, overlay, overlay, normal',
  },
  corner: {
    background: `
      ${starfieldOverlay},
      radial-gradient(ellipse 100% 100% at 30% 30%, rgba(50, 90, 160, 0.45) 0%, transparent 50%),
      radial-gradient(ellipse 80% 80% at 70% 70%, rgba(180, 80, 55, 0.2) 0%, transparent 45%),
      linear-gradient(160deg, #0a0e1a 0%, #0f1528 35%, #080c14 100%)
    `,
    boxShadow: `
      inset 0 0 40px rgba(60, 100, 180, 0.1),
      inset 0 1px 0 rgba(255,255,255,0.08),
      0 0 24px rgba(50, 90, 180, 0.18),
      0 4px 20px rgba(0,0,0,0.5)
    `,
    border: '1px solid rgba(80, 140, 200, 0.25)',
    labelColor: 'rgba(200, 220, 255, 0.95)',
  },
  board: {
    containerBackground: `
      radial-gradient(ellipse 120% 120% at 50% 50%, rgba(30, 50, 100, 0.5) 0%, transparent 50%),
      radial-gradient(ellipse 80% 80% at 20% 80%, rgba(180, 90, 60, 0.2) 0%, transparent 45%),
      radial-gradient(ellipse 60% 60% at 80% 20%, rgba(120, 180, 200, 0.25) 0%, transparent 45%),
      linear-gradient(180deg, #050810 0%, #0a1020 25%, #0d1525 50%, #060a12 100%)
    `,
    boardBorder: '2px solid rgba(100, 160, 220, 0.45)',
    boardBoxShadow: `
      0 0 80px rgba(60, 100, 200, 0.3),
      0 0 140px rgba(40, 80, 160, 0.18),
      inset 0 0 80px rgba(0, 0, 0, 0.4)
    `,
    boardBorderRadius: '16px',
    centerBackground: `
      radial-gradient(ellipse 80% 80% at 50% 50%, rgba(255, 235, 180, 0.12) 0%, transparent 60%),
      radial-gradient(ellipse 100% 100% at 50% 50%, rgba(18, 25, 50, 0.78) 0%, rgba(8, 12, 28, 0.88) 100%)
    `,
    hasCustomBackgroundLayer: true,
  },
  jail: {
    background: `
      radial-gradient(ellipse 60% 60% at 70% 30%, rgba(30, 25, 60, 0.6) 0%, transparent 50%),
      radial-gradient(ellipse 100% 100% at 50% 50%, rgba(12, 8, 28, 0.98) 0%, rgba(6, 4, 18, 0.99) 100%),
      url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='25' cy='40' r='0.5' fill='white' opacity='0.4'/%3E%3Ccircle cx='160' cy='80' r='0.4' fill='white' opacity='0.35'/%3E%3Ccircle cx='80' cy='150' r='0.5' fill='white' opacity='0.3'/%3E%3C/svg%3E")
    `,
    boxShadow: `
      inset 0 0 40px rgba(0, 0, 0, 0.7),
      inset 0 0 20px rgba(60, 80, 180, 0.08),
      0 0 20px rgba(60, 100, 220, 0.2),
      0 4px 16px rgba(0, 0, 0, 0.5)
    `,
    border: '1px solid rgba(80, 140, 200, 0.3)',
    innerBorder: '1px solid rgba(80, 140, 200, 0.15)',
    labelBackground: 'linear-gradient(180deg, rgba(40, 60, 120, 0.9) 0%, rgba(25, 45, 100, 0.95) 100%)',
    labelColor: 'rgba(200, 220, 255, 0.95)',
    labelBorder: '1px solid rgba(100, 160, 220, 0.4)',
    labelBoxShadow: '0 0 12px rgba(60, 120, 200, 0.25), inset 0 1px 0 rgba(255,255,255,0.1)',
    barsVariant: 'energy',
  },
  popover: {
    contentBackground: 'rgba(12, 15, 30, 0.98)',
    contentBorder: '1px solid rgba(80, 140, 200, 0.3)',
    contentBorderRadius: '12px',
    contentBoxShadow: '0 0 30px rgba(50, 90, 180, 0.2), 0 20px 50px rgba(0,0,0,0.5)',
    headerBorderColor: 'rgba(80, 140, 200, 0.2)',
    titleColor: 'rgba(220, 230, 255, 0.95)',
    subtitleColor: 'rgba(180, 195, 220, 0.8)',
    valueColor: 'rgba(120, 200, 255, 0.95)',
    sectionBorderColor: 'rgba(60, 120, 200, 0.18)',
    accentColor: 'rgba(255, 220, 160, 0.95)',
    accentBg: 'rgba(220, 190, 120, 0.15)',
    secondaryAccentColor: 'rgba(100, 220, 180, 0.95)',
    secondaryAccentBg: 'rgba(60, 180, 140, 0.15)',
    destructiveColor: 'rgba(255, 120, 120, 0.95)',
    destructiveBg: 'rgba(180, 60, 60, 0.2)',
    rentActiveBg: 'rgba(80, 140, 200, 0.4)',
    rentActiveText: 'rgba(255, 255, 255, 0.95)',
    rentInactiveBg: 'rgba(30, 45, 90, 0.35)',
    mutedColor: 'rgba(150, 170, 210, 0.7)',
  },
}

export default spaceTheme
