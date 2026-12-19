import { memo } from 'react'
import { getThemedDisplayNameForName, getThemedPropertyImageUrl } from '@/data/monopolyThemes'

interface InlineIconProps {
  cardWidth: number
  cardHeight?: number
  icon: string
  name: string
  subtype?: string
  /** Theme id for themed images (e.g. ancient → /themes/monopoly/ancient/*.webp). */
  themeId?: string
}

export const InlineIcon = memo(({ 
  icon, 
  name, 
  subtype = 'city',
  cardWidth,
  themeId = 'default',
}: InlineIconProps) => {
  if (!icon || (icon !== 'special' && icon !== 'property')) {
    return null
  }

  // Shrink the icon proportions to provide better vertical breathing room on both desktop and mobile
  const iconSize = Math.max(12, Math.min(26, cardWidth * 0.38))
  
  
  const getIconData = () => {
    // Theme-specific image (e.g. ancient: port, armory, royalmint, royal_tax, temple_offering)
    const themedSrc = getThemedPropertyImageUrl(themeId, name, subtype, icon !== 'special' && icon !== 'property' ? icon : undefined)
    if (themedSrc) {
      const alt = getThemedDisplayNameForName(themeId, name)
      return { src: themedSrc, alt }
    }

    if (icon === 'property') {
      if (subtype === 'port') return { src: '/airport.webp', alt: 'Port' }
      if (subtype === 'company') {
        if (name.toLowerCase().includes('water')) return { src: '/watercompany.webp', alt: 'Water Company' }
        if (name.toLowerCase().includes('gas')) return { src: '/gascompany.webp', alt: 'Gas Company' }
        return { src: '/electriccompany.webp', alt: 'Electric Company' }
      }
    }
    if (icon === 'special') {
      if (subtype === 'tax') {
        if (name.toLowerCase().includes('income')) return { src: '/incometax.webp', alt: 'Income Tax' }
        if (name.toLowerCase().includes('luxury')) return { src: '/luxurytax.webp', alt: 'Luxury Tax' }
        return { src: '/incometax.webp', alt: 'Tax' }
      }
      if (subtype === 'special') {
        if (name.toLowerCase().includes('treasure')) return { src: '/treasure.webp', alt: 'Treasure' }
        return { src: '/surprise.webp', alt: 'Surprise' }
      }
    }
    return null
  }

  const iconData = getIconData()
  if (!iconData) return null

  return (
    <img 
      src={iconData.src} 
      alt={iconData.alt} 
      className="object-contain drop-shadow-md"
      style={{ 
        width: iconSize, 
        height: iconSize,
      }} 
    />
  )
})

InlineIcon.displayName = 'InlineIcon'
