import { useMemo } from 'react'
import type { ThemeName } from './themes/front'
import { reverseCardBackStyles, reverseCardLogoFilter } from './themes/reverseCardThemes'
import type { ReverseCardThemeProps } from './themes/reverse/types'
import ClassicReverse from './themes/reverse/ClassicReverse'
import RoyalReverse from './themes/reverse/RoyalReverse'
import NeonReverse from './themes/reverse/NeonReverse'
import MinimalReverse from './themes/reverse/MinimalReverse'
import ArcadeReverse from './themes/reverse/ArcadeReverse'
import FolkReverse from './themes/reverse/FolkReverse'
import CasinoReverse from './themes/reverse/CasinoReverse'
import FallbackReverse from './themes/reverse/FallbackReverse'

export interface ReverseCardProps {
  className?: string
  coverImg?: string
  theme?: ThemeName
}

export default function ReverseCard({ className, coverImg, theme = 'classic' }: ReverseCardProps) {
  const styles = useMemo(() => reverseCardBackStyles[theme] || reverseCardBackStyles.classic, [theme])
  const logoFilterStyle = useMemo(
    () => ({ filter: reverseCardLogoFilter[theme] || reverseCardLogoFilter.classic }),
    [theme],
  )

  const sharedProps: ReverseCardThemeProps = {
    className,
    coverImg,
    styles,
    logoFilterStyle,
  }

  if (theme === 'classic') return <ClassicReverse {...sharedProps} />
  if (theme === 'royal') return <RoyalReverse {...sharedProps} />
  if (theme === 'neon') return <NeonReverse {...sharedProps} />
  if (theme === 'minimal') return <MinimalReverse {...sharedProps} />
  if (theme === 'arcade') return <ArcadeReverse {...sharedProps} />
  if (theme === 'folk') return <FolkReverse {...sharedProps} />
  if (theme === 'casino') return <CasinoReverse {...sharedProps} />

  return <FallbackReverse {...sharedProps} />
}
