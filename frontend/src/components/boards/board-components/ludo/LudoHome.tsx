import React from 'react'
import {
  CandylandTheme,
  ComicTheme,
  DefaultTheme,
  GraffitiTheme,
  HalloweenTheme,
  RoyalTheme,
  SakuraTheme,
  SpaceTheme,
  defaultColorScheme,
  positionClassMap,
} from './themes'

interface LudoHomeProps {
  position: 'tl' | 'tr' | 'bl' | 'br'
  theme?: string
  /** Passed from parent so only the active corner rerenders. */
  isActiveHome: boolean
}

const LudoHomeComponent: React.FC<LudoHomeProps> = ({ position, theme, isActiveHome }) => {

  const colors = defaultColorScheme[position]

  const themeProps = {
    position,
    positionClass: positionClassMap,
    colors,
    positions: ['tl', 'tr', 'bl', 'br'] as const,
    isActiveHome,
  }

  if (theme === 'sakura') {
    return <SakuraTheme {...themeProps} />
  } else if (theme === 'space') {
    return <SpaceTheme {...themeProps} />
  } else if (theme === 'halloween') {
    return <HalloweenTheme {...themeProps} />
  } else if (theme === 'candyland') {
    return <CandylandTheme {...themeProps} />
  } else if (theme === 'graffiti') {
    return <GraffitiTheme {...themeProps} />
  } else if (theme === 'royal') {
    return <RoyalTheme {...themeProps} />
  } else if (theme === 'comic') {
    return <ComicTheme {...themeProps} />
  } else {
    return (
      <DefaultTheme
        position={position}
        positionClass={positionClassMap}
        isActiveHome={isActiveHome}
      />
    )
  }
}

const LudoHome = React.memo(LudoHomeComponent)
export default LudoHome
