import { memo } from 'react'
import ReactCountryFlag from 'react-country-flag'
interface IntegratedFlagProps {
  cardWidth: number
  cardHeight?: number
  icon: string
  ownerColor?: string
  /** Optional theme id (e.g. 'default', 'ancient'). When 'ancient', renders custom icon images. */
  themeId?: string
}

export const IntegratedFlag = memo(({ 
  icon, 
  cardWidth,
  ownerColor,
}: IntegratedFlagProps) => {
  // Only render flags for 2-character ISO 3166-1 alpha-2 country codes.
  // This handles sentinels (special/property/corner), non-country theme slugs
  // (ancient: inca/maya, nature: forests/oceans, space: satellites/galaxies), and
  // any custom theme icons that aren't country codes — all safely excluded.
  if (!icon || icon.length !== 2) {
    return null
  }

  // Keep flag size unchanged; only special/tax/property icons are enlarged (see InlineIcon).
  const flagWidth = Math.max(14, Math.min(28, cardWidth * 0.4))
  const flagHeight = flagWidth * 0.65

  return (
    <div className="relative flex items-center justify-center">
      <ReactCountryFlag
        countryCode={icon}
        svg
        style={{
          width: flagWidth,
          height: flagHeight,
          borderRadius: 3,
          boxShadow: ownerColor 
            ? `0 2px 8px ${ownerColor}40`
            : '0 2px 6px rgba(0,0,0,0.3)',
        }}
      />
    </div>
  )
})

IntegratedFlag.displayName = 'IntegratedFlag'
