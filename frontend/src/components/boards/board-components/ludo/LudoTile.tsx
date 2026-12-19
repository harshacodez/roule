import React from 'react'
import {
  CandylandTileTheme,
  ComicTileTheme,
  DefaultTileTheme,
  GraffitiTileTheme,
  HalloweenTileTheme,
  RoyalTileTheme,
  SakuraTileTheme,
  SpaceTileTheme,
  arrowColors,
  safeZoneColors,
} from './themes'
import { useLudoStore } from '@/stores/ludoStore'
import { getColorFromPosition } from './themes'

// Precompute immutable per-position color so LudoTile re-renders stay cheap.
// This avoids running `getColorFromPosition()` (which loops) during highlight updates.
const POSITION_TO_COLOR: Record<number, string | null> = (() => {
  const map: Record<number, string | null> = {}
  for (let position = 0; position <= 71; position++) {
    map[position] =
      getColorFromPosition(position) || safeZoneColors[position] || arrowColors[position] || null
  }
  return map
})()

interface LudoTileProps {
  position: number
  theme?: string
}

const LudoTileComponent: React.FC<LudoTileProps> = ({ position, theme }) => {
  // Subscribe only to the boolean result for THIS tile.
  // This keeps updates surgical (tiles whose highlight status didn't change won't re-render).
  const isHighlighted = useLudoStore((state) => state.highlightedTiles.has(position))
  
  const color = POSITION_TO_COLOR[position]

  const themeProps = { position, color, isHighlighted }

  if (theme === 'sakura') {
    return <SakuraTileTheme {...themeProps} />
  } else if (theme === 'space') {
    return <SpaceTileTheme {...themeProps} />
  } else if (theme === 'halloween') {
    return <HalloweenTileTheme {...themeProps} />
  } else if (theme === 'candyland') {
    return <CandylandTileTheme {...themeProps} />
  } else if (theme === 'graffiti') {
    return <GraffitiTileTheme {...themeProps} />
  } else if (theme === 'royal') {
    return <RoyalTileTheme {...themeProps} />
  } else if (theme === 'comic') {
    return <ComicTileTheme {...themeProps} />
  } else {
    return <DefaultTileTheme {...themeProps} />
  }
}

const LudoTile = React.memo(LudoTileComponent)
export default LudoTile
