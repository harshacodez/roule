import ReactCountryFlag from 'react-country-flag'
import type { CardData } from '../../types'
import type { MonopolyPopoverThemeStyle } from '../../themes/types'
import { getSetDisplayName, getCardSubtype, getThemedDisplayNameForName } from '@/data/monopolyThemes'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { Banknote, Crown } from 'lucide-react'

interface PopoverHeaderProps {
  card: CardData
  popoverStyle?: MonopolyPopoverThemeStyle | null
  ownerName?: string
  ownerColor?: string
  /** Theme id for display name (e.g. ancient → Armory not Gas Company). Falls back to store theme. */
  themeId?: string
}

export function PopoverHeader({ card, popoverStyle, ownerName, ownerColor, themeId }: PopoverHeaderProps) {
  const storeTheme = useMonopolyStore((s) => s.theme)
  const effectiveTheme = themeId ?? storeTheme ?? 'default'
  const displayName = getThemedDisplayNameForName(effectiveTheme, card.name)

  const p = popoverStyle
  const setDisplayName = getSetDisplayName(card, effectiveTheme)
  const subtype = getCardSubtype(card)
  const isSpecial = card.icon === 'special' || card.icon === 'corner' || !card.price || card.price <= 0

  const defaultAccent = 'hsl(38 92% 50%)'
  const defaultAccentBg = 'hsla(38 92% 50% / 0.15)'
  const defaultMuted = 'hsl(var(--muted-foreground) / 0.85)'
  const accent = p?.accentColor ?? defaultAccent
  const accentBg = p?.accentBg ?? defaultAccentBg
  const titleColor = p?.titleColor ?? 'hsl(var(--foreground))'
  const subtitleColor = p?.subtitleColor ?? defaultMuted
  const valueColor = p?.valueColor ?? accent

  return (
    <div
      className="relative overflow-hidden rounded-t-[inherit]"
      style={p?.headerBorderColor ? { borderColor: p.headerBorderColor } : {}}
    >
      {/* Top accent strip — gradient for depth */}
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={
          p
            ? { background: `linear-gradient(90deg, ${p.accentColor ?? 'transparent'}, ${p.secondaryAccentColor ?? p.accentColor ?? 'transparent'})` }
            : {
                background: `linear-gradient(90deg, 
                  hsl(38 92% 45%), 
                  hsl(38 92% 55%), 
                  hsl(43 96% 56% / 0.8),
                  hsl(38 92% 45% / 0.6)
                )`,
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2), 0 1px 2px rgba(0,0,0,0.15)',
              }
        }
      />

      <div 
        className="px-2.5 pt-2.5 pb-2 relative"
        style={{
          ...(!p && {
            background: 'var(--card)',
          }),
        }}
      >
        {/* Set name + Owner — same row, compact pills */}
        {(setDisplayName || ownerName) && !isSpecial && (
          <div className="flex flex-wrap items-center gap-1 mb-1.5">
            {setDisplayName && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border"
                style={
                  p
                    ? { color: accent, backgroundColor: accentBg, borderColor: `${accent}50` }
                    : {
                        color: accent,
                        backgroundColor: accentBg,
                        borderColor: 'hsla(38 92% 50% / 0.4)',
                        boxShadow: '0 0 0 1px rgba(255,255,255,0.06) inset, 0 1px 2px rgba(0,0,0,0.08)',
                      }
                }
              >
                {setDisplayName}
              </span>
            )}
            {ownerName && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider border truncate max-w-[100px]"
                title={ownerName}
                style={
                  p
                    ? { color: accent, backgroundColor: accentBg, borderColor: `${accent}40` }
                    : {
                        color: ownerColor || accent,
                        backgroundColor: ownerColor ? `${ownerColor}20` : accentBg,
                        borderColor: ownerColor ? `${ownerColor}45` : 'hsla(38 92% 50% / 0.4)',
                        boxShadow: ownerColor ? `0 0 8px ${ownerColor}20` : '0 0 0 1px rgba(255,255,255,0.06) inset',
                      }
                }
              >
                <Crown className="w-2.5 h-2.5 shrink-0 opacity-90" />
                {ownerName}
              </span>
            )}
          </div>
        )}

        <div className="flex items-start gap-2">
          {/* Flag in a framed badge */}
          {card.icon !== 'special' && card.icon !== 'property' && subtype === 'city' && card.icon?.length === 2 && (
            <div
              className="flex-shrink-0 mt-0.5 rounded overflow-hidden border flex items-center justify-center"
              style={
                p
                  ? { backgroundColor: accentBg, borderColor: `${accent}40`, width: 26, height: 20 }
                  : {
                      width: 26,
                      height: 20,
                      backgroundColor: 'hsl(var(--muted) / 0.6)',
                      borderColor: 'hsl(var(--border) / 0.5)',
                      boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)',
                    }
              }
            >
              <ReactCountryFlag
                countryCode={card.icon || ''}
                svg
                style={{ width: 22, height: 15 }}
                className="rounded shadow-sm"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p
              className="text-[13px] sm:text-sm font-extrabold leading-tight truncate tracking-tight"
              style={{
                color: titleColor,
                textShadow: !p ? '0 1px 2px rgba(0,0,0,0.15)' : undefined,
              }}
            >
              {displayName}
            </p>
            {/* Price — badge style with icon container */}
            {!isSpecial && (
              <div className="flex items-center gap-2 mt-1">
                <div
                  className="flex items-center justify-center w-6 h-6 rounded border flex-shrink-0"
                  style={
                    p
                      ? { backgroundColor: accentBg, color: valueColor, borderColor: `${accent}50` }
                      : {
                          backgroundColor: accentBg,
                          color: valueColor,
                          borderColor: 'hsla(38 92% 50% / 0.45)',
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15), 0 1px 2px rgba(0,0,0,0.1)',
                        }
                  }
                >
                  <Banknote className="w-3 h-3 stroke-[2.5]" />
                </div>
                <div className="flex items-baseline gap-1.5 min-w-0">
                  <span
                    className="text-[9px] uppercase tracking-widest font-semibold shrink-0"
                    style={{ color: subtitleColor }}
                  >
                    Price
                  </span>
                  <span
                    className="text-sm font-extrabold tabular-nums tracking-tight"
                    style={{
                      color: valueColor,
                      textShadow: !p ? '0 1px 2px rgba(0,0,0,0.2)' : undefined,
                    }}
                  >
                    ${card.price}
                  </span>
                </div>
              </div>
            )}
            {isSpecial && card.price !== undefined && card.price > 0 && (
              <p className="text-[9px] mt-1 font-medium" style={{ color: subtitleColor }}>
                Value{' '}
                <span className="font-bold tabular-nums" style={{ color: valueColor }}>
                  ${card.price}
                </span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
