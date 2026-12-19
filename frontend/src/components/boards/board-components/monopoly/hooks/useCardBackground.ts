import { getCountryFlagColors } from '@/components/boards/board-creators/countryData'
import { useMemo } from 'react'
import { COLOR_OPACITY, TEXTURE_OPACITY } from '../constants'

/**
 * Hook to generate the background styling for a Monopoly card
 * Includes noise texture and country flag gradient overlay
 */
export function useCardBackground(icon?: string) {
  return useMemo(() => {
    const noise = `url("data:image/svg+xml,%3Csvg viewBox='0 0 500 500' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='${TEXTURE_OPACITY}'/%3E%3C/svg%3E")`
    
    if (!icon || icon === 'special' || icon === 'property') {
      return { flagGradient: null, noiseTexture: noise }
    }

    const colors = getCountryFlagColors(icon)
    const opacityHex = Math.round(COLOR_OPACITY * 255).toString(16).padStart(2, '0')

    if (colors && colors.length >= 2) {
      return {
        flagGradient: `linear-gradient(135deg, ${colors.map(c => `${c}${opacityHex}`).join(', ')})`,
        noiseTexture: noise,
      }
    } else if (colors?.length === 1) {
      return {
        flagGradient: `linear-gradient(${colors[0]}${opacityHex}, ${colors[0]}${opacityHex})`,
        noiseTexture: noise,
      }
    }

    return { flagGradient: null, noiseTexture: noise }
  }, [icon])
}
