import { useMonopolyStore } from '@/stores/monopolyStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { memo, useMemo, useEffect, useRef } from 'react'
import { animate, Presence } from '@/lib/motion'
import { getMonopolyTheme } from './themes'

// Noise texture extracted from game theme
const TEXTURE_OPACITY = 0.4 // Slightly more visible for special cards
const NOISE_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 500 500' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='${TEXTURE_OPACITY}'/%3E%3C/svg%3E")`

/** Theme ids that get custom popup styling (ancient, nature, space). Others use default card look. */
const THEMED_SPECIAL_CARD_THEMES = new Set(['ancient', 'nature', 'space'])

interface SpecialCardProps {
  show: boolean
}

export default memo(function SpecialCard({ show }: SpecialCardProps) {
  const specialCardDetails = useMonopolyStore((s) => s.specialCardDetails)
  const themeId = useMonopolyStore((s) => s.theme) ?? 'default'

  const themeStyles = useMemo(() => {
    if (!THEMED_SPECIAL_CARD_THEMES.has(themeId)) return null
    const config = getMonopolyTheme(themeId)
    const popover = config?.popover
    if (!popover) return null
    return {
      card: {
        background: popover.contentBackground,
        border: popover.contentBorder,
        borderRadius: popover.contentBorderRadius,
        boxShadow: popover.contentBoxShadow,
      },
      titleColor: popover.titleColor,
      descColor: popover.subtitleColor ?? popover.mutedColor,
    }
  }, [themeId])

  return (
    <Presence visible={show} exitDuration={0.2}>
      <SpecialCardInner themeStyles={themeStyles} specialCardDetails={specialCardDetails} />
    </Presence>
  )
})

function SpecialCardInner({
  themeStyles,
  specialCardDetails,
}: {
  themeStyles: { card: { background?: string; border?: string; borderRadius?: string; boxShadow?: string }; titleColor?: string; descColor?: string } | null
  specialCardDetails: { title: string; description: string }
}) {
  const ref = useRef<HTMLDivElement>(null)
  const iconRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: 'scale(1) translateY(0)' }, { duration: 0.35 })
    if (iconRef.current) animate(iconRef.current, { transform: 'rotateY(360deg)' }, { duration: 3, repeat: Infinity, ease: 'linear' })
  }, [])
  return (
    <div
      ref={ref}
      className="absolute inset-0 z-[100] flex items-center justify-center pointer-events-none isolate"
      style={{ opacity: 0, transform: 'scale(0.8) translateY(10px)', willChange: 'transform, opacity' }}
    >
      <div className="relative group perspective-1000">
        <Card
              className="relative w-52 shadow-lg overflow-hidden pointer-events-auto transform-gpu"
              style={
                themeStyles?.card
                  ? {
                      background: themeStyles.card.background,
                      border: themeStyles.card.border,
                      borderRadius: themeStyles.card.borderRadius,
                      boxShadow: themeStyles.card.boxShadow,
                    }
                  : { border: '1px solid rgba(255,255,255,0.1)', background: 'rgb(24 24 27)' }
              }
            >
              {!themeStyles && (
                <>
                  <div
                    className="absolute inset-0 opacity-50 pointer-events-none z-0"
                    style={{ backgroundImage: NOISE_SVG }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none z-0" />
                </>
              )}

              <CardHeader className="text-center relative pb-1 space-y-1 pt-4 z-10 flex flex-col items-center">
                <div
                  ref={iconRef}
                  className="w-6 h-6 rounded-full bg-gradient-to-br from-yellow-300 via-yellow-500 to-yellow-600 shadow-[0_0_10px_rgba(234,179,8,0.3)] flex items-center justify-center border border-yellow-200/50"
                  style={{ transformStyle: "preserve-3d", willChange: 'transform' }}
                >
                  <span className="text-[14px] font-black text-yellow-950 font-serif leading-none select-none">?</span>
                </div>
                <CardTitle
                  className="text-base font-bold tracking-wide uppercase line-clamp-1"
                  style={themeStyles?.titleColor ? { color: themeStyles.titleColor } : { color: 'rgb(254 249 195 / 0.9)' }}
                >
                  {specialCardDetails.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center pb-4 px-3 relative z-10">
                <p
                  className="text-xs font-medium leading-tight"
                  style={themeStyles?.descColor ? { color: themeStyles.descColor } : { color: 'rgb(203 213 225)' }}
                >
                  {specialCardDetails.description}
                </p>
              </CardContent>
            </Card>
          </div>
    </div>
  )
}

