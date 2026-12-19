import React from 'react'
import {
  CandylandCenterTheme,
  ComicCenterTheme,
  DefaultCenterTheme,
  GraffitiCenterTheme,
  HalloweenCenterTheme,
  RoyalCenterTheme,
  SakuraCenterTheme,
  SpaceCenterTheme,
} from './themes'

const LudoCenterComponent: React.FC<{ theme?: string }> = ({ theme }) => {
  if (theme === 'sakura') {
    return <SakuraCenterTheme />
  } else if (theme === 'space') {
    return <SpaceCenterTheme />
  } else if (theme === 'halloween') {
    return <HalloweenCenterTheme />
  } else if (theme === 'candyland') {
    return <CandylandCenterTheme />
  } else if (theme === 'graffiti') {
    return <GraffitiCenterTheme />
  } else if (theme === 'royal') {
    return <RoyalCenterTheme />
  } else if (theme === 'comic') {
    return <ComicCenterTheme />
  } else {
    return <DefaultCenterTheme />
  }
}

const LudoCenter = React.memo(LudoCenterComponent)
export default LudoCenter
