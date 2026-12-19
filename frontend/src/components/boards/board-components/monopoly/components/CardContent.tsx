import { memo } from 'react'
import type { CardData, CardDimensionsProps } from '../types'
import { InlineIcon } from './InlineIcon'
import { IntegratedFlag } from './IntegratedFlag'
import { PriceBadge } from './PriceBadge'
import { SmartTitle } from './SmartTitle'
import { TaxAmountBadge } from './TaxAmountBadge'
import { getCardSubtype, getThemedDisplayNameForName } from '@/data/monopolyThemes'

interface CardContentProps extends CardDimensionsProps {
  card: CardData
  ownerColor?: string
  /** Theme id for visuals (e.g. 'default', 'ancient'). */
  themeId?: string
  /** Optional; defaults to ~property-tile proportions. */
  cardHeight?: number
}

export const CardContent = memo(({ card, cardWidth, ownerColor, themeId, cardHeight }: CardContentProps) => {
  // Only ISO 3166-1 alpha-2 codes (exactly 2 chars) render as flags.
  // This covers continent-based built-in themes and custom themes with country icons,
  // while safely excluding special/property sentinels and non-country theme slugs (ancient, space, nature).
  const hasFlag = card.icon?.length === 2
  const hasInlineIcon = card.icon === 'special' || card.icon === 'property'
  const showPrice = card.price !== undefined && card.price !== 0 && card.icon !== 'special'
  const effectiveTheme = themeId ?? 'default'
  const displayName = getThemedDisplayNameForName(effectiveTheme, card.name)

  return (
    <div className="flex flex-col items-center justify-center gap-1 w-full h-full py-1 px-1">
      {hasFlag && (
        <IntegratedFlag 
          icon={card.icon} 
          cardWidth={cardWidth}
          ownerColor={ownerColor}
          themeId={themeId}
        />
      )}
      
      {hasInlineIcon && (
        <InlineIcon 
          icon={card.icon} 
          name={card.name} 
          subtype={getCardSubtype(card)}
          cardWidth={cardWidth}
          themeId={themeId}
        />
      )}
      
      <SmartTitle
        name={displayName}
        cardWidth={cardWidth}
        cardHeight={cardHeight ?? cardWidth * 2.2}
        themeId={themeId}
      />

      {getCardSubtype(card) === 'tax' && (
        <TaxAmountBadge name={card.name} cardWidth={cardWidth} themeId={themeId} />
      )}

      {showPrice && <PriceBadge price={card.price!} cardWidth={cardWidth} />}
    </div>
  )
})

CardContent.displayName = 'CardContent'
