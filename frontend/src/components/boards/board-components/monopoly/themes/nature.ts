import type { MonopolyThemeConfig } from './types'

/**
 * Nature theme — pastel, warm, welcoming.
 * Palette: sage, mint, eucalyptus, cream, soft peach accents.
 * Cards: foliage texture + set icons blended in (same pattern as ancient theme). Corners: gentle botanical layers.
 */

// Soft foliage noise — used on property cards
const foliageNoise = `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.035' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)' opacity='0.08'/%3E%3C/svg%3E")`

/** Map nature set icon key to image file in public/themes/monopoly/nature/ */
function natureIconLayer(icon: string): string | null {
  const iconFileByKey: Record<string, string> = {
    forests: 'forests_icon.webp',
    canyons: 'canyons_icon.webp',
    deserts: 'deserts_icon.webp',
    volcanoes: 'volcano_icon.webp',
    waterfalls: 'waterfalls_icon.webp',
    islands: 'islands_icon.webp',
    oceans: 'oceans_icon.webp',
    mountains: 'mountains_icon.webp',
    // wildlife has no icon file; card will use tint-only
  }
  const file = iconFileByKey[icon]
  if (!file) return null
  return `url("/themes/monopoly/nature/${file}") center 40%/cover no-repeat`
}

// —— Corner: pastel botanical layers ——

// Soft leaf shapes — pastel sage/mint wash
const cornerLeafSilhouettes = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='leaves' width='80' height='80' patternUnits='userSpaceOnUse'%3E%3Cpath d='M40 8 C48 20 44 36 40 44 C36 36 32 20 40 8' fill='rgba(160,200,165,0.08)'/%3E%3Cpath d='M60 50 C68 58 64 72 58 78 C52 72 56 58 60 50' fill='rgba(150,195,158,0.06)'/%3E%3Cpath d='M18 45 C28 38 38 48 32 58 C24 52 14 50 18 45' fill='rgba(165,205,170,0.06)'/%3E%3Cpath d='M70 18 C76 28 70 42 62 38 C68 28 72 18 70 18' fill='rgba(155,198,162,0.07)'/%3E%3Cpath d='M50 62 Q58 54 66 62 Q58 70 50 62' fill='rgba(158,202,165,0.05)'/%3E%3C/pattern%3E%3Cpattern id='leaves2' width='60' height='60' patternUnits='userSpaceOnUse' patternTransform='rotate(-12 30 30)'%3E%3Cpath d='M30 4 C36 14 34 26 30 32 C26 26 24 14 30 4' fill='rgba(168,210,172,0.045)'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23leaves)'/%3E%3Crect width='100%25' height='100%25' fill='url(%23leaves2)'/%3E%3C/svg%3E")`

// Delicate fern fronds — pastel
const cornerFernPattern = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='fern' width='44' height='44' patternUnits='userSpaceOnUse'%3E%3Cpath d='M22 2 Q26 10 22 18 Q18 26 22 34' stroke='rgba(170,210,175,0.06)' stroke-width='0.5' fill='none'/%3E%3Cpath d='M22 2 Q18 10 22 18 Q26 26 22 34' stroke='rgba(170,210,175,0.06)' stroke-width='0.5' fill='none'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23fern)'/%3E%3C/svg%3E")`

// Soft vine curves
const cornerVinePattern = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='vine' width='50' height='50' patternUnits='userSpaceOnUse'%3E%3Cpath d='M5 25 Q20 15 35 25 Q50 35 45 48' stroke='rgba(162,200,168,0.06)' stroke-width='1' fill='none' stroke-linecap='round'/%3E%3Cpath d='M25 5 Q35 22 25 40' stroke='rgba(158,198,164,0.05)' stroke-width='0.8' fill='none' stroke-linecap='round'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23vine)'/%3E%3C/svg%3E")`

// Moss patches — pastel sage blobs
const cornerMossPatches = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cellipse cx='40' cy='35' rx='28' ry='18' fill='rgba(140,185,148,0.14)'/%3E%3Cellipse cx='120' cy='150' rx='35' ry='22' fill='rgba(130,178,138,0.12)'/%3E%3Cellipse cx='160' cy='50' rx='22' ry='28' fill='rgba(145,192,152,0.1)'/%3E%3Cellipse cx='25' cy='120' rx='30' ry='20' fill='rgba(135,182,142,0.1)'/%3E%3Cellipse cx='95' cy='75' rx='20' ry='25' fill='rgba(148,195,155,0.08)'/%3E%3C/svg%3E")`

// Dappled light — warm, creamy sun spots
const cornerDappledLight = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3CradialGradient id='d1' cx='30%25' cy='25%25' r='50%25'%3E%3Cstop offset='0%25' stop-color='rgba(220,245,215,0.18)'/%3E%3Cstop offset='60%25' stop-color='rgba(180,220,185,0.06)'/%3E%3Cstop offset='100%25' stop-color='transparent'/%3E%3C/radialGradient%3E%3CradialGradient id='d2' cx='72%25' cy='68%25' r='45%25'%3E%3Cstop offset='0%25' stop-color='rgba(235,248,228,0.14)'/%3E%3Cstop offset='100%25' stop-color='transparent'/%3E%3C/radialGradient%3E%3CradialGradient id='d3' cx='55%25' cy='22%25' r='38%25'%3E%3Cstop offset='0%25' stop-color='rgba(210,240,212,0.12)'/%3E%3Cstop offset='100%25' stop-color='transparent'/%3E%3C/radialGradient%3E%3Crect width='100%25' height='100%25' fill='url(%23d1)'/%3E%3Crect width='100%25' height='100%25' fill='url(%23d2)'/%3E%3Crect width='100%25' height='100%25' fill='url(%23d3)'/%3E%3C/svg%3E")`

// Subtle dew highlights — warm cream sparkle
const cornerDewHighlights = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='dew' width='40' height='40' patternUnits='userSpaceOnUse'%3E%3Ccircle cx='10' cy='14' r='1.2' fill='rgba(255,252,248,0.08)'/%3E%3Ccircle cx='28' cy='8' r='0.8' fill='rgba(248,255,245,0.06)'/%3E%3Ccircle cx='34' cy='26' r='1' fill='rgba(252,255,250,0.07)'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23dew)'/%3E%3C/svg%3E")`

/** Nature set tints — pastel, warm hues per property group (used when no icon image, e.g. wildlife) */
const NATURE_SET_TINTS: Record<string, string> = {
  forests: 'rgba(160, 200, 170, 0.32)',
  rivers: 'rgba(150, 210, 215, 0.28)',
  meadows: 'rgba(220, 230, 180, 0.26)',
  mountains: 'rgba(190, 205, 215, 0.28)',
  oceans: 'rgba(170, 215, 235, 0.28)',
  wildlife: 'rgba(215, 200, 165, 0.26)',
  jungle: 'rgba(165, 215, 175, 0.3)',
  glaciers: 'rgba(210, 235, 245, 0.26)',
  canyons: 'rgba(180, 165, 145, 0.28)',
  deserts: 'rgba(220, 200, 160, 0.26)',
  volcanoes: 'rgba(200, 150, 130, 0.28)',
  waterfalls: 'rgba(160, 210, 220, 0.28)',
  islands: 'rgba(180, 220, 200, 0.26)',
}

function natureCardBackground(icon: string): string {
  if (!icon || icon === 'special' || icon === 'property') {
    return `
      ${foliageNoise},
      radial-gradient(ellipse 70% 70% at 50% 50%, rgba(140, 185, 150, 0.22) 0%, transparent 50%),
      radial-gradient(ellipse 100% 100% at 50% 50%, rgba(38, 52, 42, 0.92) 0%, rgba(32, 45, 38, 0.96) 100%)
    `
  }
  const iconLayer = natureIconLayer(icon) ?? 'transparent'
  const tint = NATURE_SET_TINTS[icon]
    ? `linear-gradient(145deg, ${NATURE_SET_TINTS[icon]}, transparent 55%)`
    : 'transparent'
  return `
    ${iconLayer},
    linear-gradient(180deg, rgba(0, 0, 0, 0.32) 0%, rgba(0, 0, 0, 0.32) 100%),
    radial-gradient(ellipse 70% 55% at 50% 52%, rgba(0, 0, 0, 0.3) 0%, transparent 65%),
    radial-gradient(ellipse 65% 65% at 50% 45%, rgba(200, 235, 210, 0.08) 0%, transparent 55%),
    ${tint},
    ${foliageNoise},
    radial-gradient(ellipse 70% 70% at 50% 50%, rgba(140, 180, 150, 0.12) 0%, transparent 55%),
    radial-gradient(ellipse 100% 100% at 50% 50%, rgba(35, 48, 40, 0.94) 0%, rgba(28, 40, 33, 0.98) 100%)
  `
}

export const natureTheme: MonopolyThemeConfig = {
  id: 'nature',
  name: 'Nature',
  card: {
    getBackground: natureCardBackground,
    borderRadius: 6,
    border: '1px solid rgba(150, 190, 158, 0.4)',
    boxShadow: `
      0 0 20px rgba(120, 170, 135, 0.15),
      inset 0 1px 0 rgba(245, 252, 242, 0.12),
      0 4px 16px rgba(20, 35, 28, 0.35)
    `,
    textColor: 'rgba(238, 248, 235, 0.98)',
    // Blend icon into foliage/sage layers (same idea as ancient: soft-light for image, overlay for texture)
    backgroundBlendMode: 'soft-light, normal, normal, normal, overlay, overlay, overlay, normal',
  },
  corner: {
    background: `
      ${cornerDewHighlights},
      ${cornerLeafSilhouettes},
      ${cornerFernPattern},
      ${cornerVinePattern},
      ${cornerDappledLight},
      ${cornerMossPatches},
      radial-gradient(ellipse 100% 100% at 25% 25%, rgba(130, 180, 140, 0.35) 0%, transparent 52%),
      radial-gradient(ellipse 85% 85% at 75% 75%, rgba(100, 155, 115, 0.25) 0%, transparent 48%),
      radial-gradient(ellipse 60% 60% at 50% 50%, rgba(115, 170, 128, 0.15) 0%, transparent 65%),
      linear-gradient(155deg, #1a2420 0%, #222d26 25%, #1e2822 50%, #1a231e 75%, #162019 100%),
      linear-gradient(135deg, transparent 46%, #1a231e 50%)
    `,
    boxShadow: `
      inset 0 0 45px rgba(120, 170, 135, 0.08),
      inset 0 1px 0 rgba(230, 248, 225, 0.1),
      0 0 24px rgba(100, 160, 120, 0.12),
      0 4px 18px rgba(25, 40, 32, 0.4)
    `,
    border: '1px solid rgba(160, 200, 168, 0.35)',
    labelColor: 'rgba(235, 248, 230, 0.98)',
    cornerVoidPatchColor: '#1a231e',
  },
  board: {
    containerBackground: `
      radial-gradient(ellipse 120% 120% at 50% 50%, rgba(140, 195, 155, 0.22) 0%, transparent 50%),
      radial-gradient(ellipse 80% 80% at 20% 80%, rgba(180, 220, 190, 0.15) 0%, transparent 45%),
      radial-gradient(ellipse 60% 60% at 80% 20%, rgba(160, 200, 175, 0.18) 0%, transparent 45%),
      linear-gradient(180deg, #1c2622 0%, #232e28 25%, #28352e 50%, #1e2a24 100%)
    `,
    boardBorder: '2px solid rgba(150, 195, 162, 0.45)',
    boardBoxShadow: `
      0 0 60px rgba(130, 185, 150, 0.2),
      0 0 100px rgba(120, 175, 140, 0.12),
      inset 0 0 60px rgba(15, 28, 22, 0.3)
    `,
    boardBorderRadius: '14px',
    centerBackground: `
      radial-gradient(ellipse 80% 80% at 50% 50%, rgba(180, 220, 190, 0.12) 0%, transparent 60%),
      radial-gradient(ellipse 100% 100% at 50% 50%, rgba(38, 55, 45, 0.88) 0%, rgba(32, 48, 40, 0.94) 100%)
    `,
    hasCustomBackgroundLayer: true,
  },
  jail: {
    background: `
      radial-gradient(ellipse 50% 50% at 30% 30%, rgba(120, 165, 130, 0.25) 0%, transparent 50%),
      radial-gradient(ellipse 60% 60% at 70% 70%, rgba(100, 150, 115, 0.2) 0%, transparent 45%),
      radial-gradient(ellipse 100% 100% at 50% 50%, rgba(32, 48, 40, 0.96) 0%, rgba(28, 42, 35, 0.98) 100%),
      ${foliageNoise}
    `,
    boxShadow: `
      inset 0 0 40px rgba(20, 35, 28, 0.5),
      inset 0 0 18px rgba(130, 185, 145, 0.08),
      0 0 20px rgba(150, 200, 165, 0.15),
      0 4px 16px rgba(25, 42, 34, 0.4)
    `,
    border: '1px solid rgba(150, 195, 162, 0.35)',
    innerBorder: '1px solid rgba(150, 195, 162, 0.18)',
    labelBackground: 'linear-gradient(180deg, rgba(120, 175, 135, 0.92) 0%, rgba(100, 160, 125, 0.96) 100%)',
    labelColor: 'rgba(240, 252, 235, 0.98)',
    labelBorder: '1px solid rgba(170, 215, 178, 0.45)',
    labelBoxShadow: '0 0 14px rgba(130, 185, 145, 0.22), inset 0 1px 0 rgba(250, 255, 245, 0.15), 0 2px 6px rgba(20, 35, 28, 0.35)',
    barsVariant: 'metal',
  },
  popover: {
    contentBackground: 'rgba(38, 52, 45, 0.98)',
    contentBorder: '1px solid rgba(140, 190, 155, 0.35)',
    contentBorderRadius: '12px',
    contentBoxShadow: '0 0 28px rgba(120, 180, 145, 0.18), 0 20px 50px rgba(20, 38, 30, 0.4)',
    headerBorderColor: 'rgba(150, 200, 165, 0.25)',
    titleColor: 'rgba(242, 250, 238, 0.98)',
    subtitleColor: 'rgba(215, 235, 210, 0.88)',
    valueColor: 'rgba(180, 230, 185, 0.98)',
    sectionBorderColor: 'rgba(130, 180, 145, 0.25)',
    accentColor: 'rgba(185, 235, 195, 0.98)',
    accentBg: 'rgba(120, 180, 140, 0.22)',
    secondaryAccentColor: 'rgba(160, 220, 175, 0.98)',
    secondaryAccentBg: 'rgba(100, 180, 145, 0.22)',
    destructiveColor: 'rgba(235, 160, 150, 0.98)',
    destructiveBg: 'rgba(180, 90, 85, 0.2)',
    rentActiveBg: 'rgba(120, 180, 140, 0.4)',
    rentActiveText: 'rgba(255, 255, 255, 0.98)',
    rentInactiveBg: 'rgba(55, 85, 68, 0.38)',
    mutedColor: 'rgba(195, 220, 190, 0.8)',
  },
}

export default natureTheme
