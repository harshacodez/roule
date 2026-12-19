import { memo } from 'react'

interface TaxAmountBadgeProps {
  name: string
  cardWidth: number
  themeId?: string
}

/** Shows ($75) for Luxury Tax and (10%) for Income Tax on tax cards — normal text, clean and striking. */
export const TaxAmountBadge = memo(({ name, cardWidth }: TaxAmountBadgeProps) => {
  const isLuxury = name.toLowerCase().includes('luxury')
  const isIncome = name.toLowerCase().includes('income')
  if (!isLuxury && !isIncome) return null

  const isMobile = cardWidth <= 45
  const fontSize = isMobile 
    ? Math.max(5, Math.min(7, cardWidth * 0.16))
    : Math.max(9, Math.min(13, cardWidth * 0.18))

  return (
    <span
      className="inline-block rounded-[4px] bg-foreground/[0.08] text-foreground/95 font-semibold tabular-nums select-none shadow-sm"
      style={{ 
        fontSize: `${fontSize}px`, 
        lineHeight: 1.1,
        paddingTop: isMobile ? 1 : 2,
        paddingBottom: isMobile ? 1 : 2,
        paddingLeft: isMobile ? 3 : 6,
        paddingRight: isMobile ? 3 : 6,
      }}
    >
      {isLuxury ? '$75' : '10%'}
    </span>
  )
})
TaxAmountBadge.displayName = 'TaxAmountBadge'
