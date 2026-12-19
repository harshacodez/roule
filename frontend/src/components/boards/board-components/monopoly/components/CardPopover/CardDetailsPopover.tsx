import { PopoverContent } from '@/components/ui/popover'
import type { CardData } from '../../types'
import type { MonopolyPopoverThemeStyle } from '../../themes/types'
import { ActionButtons } from './ActionButtons'
import { BuildDemolishButtons } from './BuildDemolishButtons'
import { PopoverHeader } from './PopoverHeader'
import { RentGrid } from './RentGrid'
import { Plane, Zap, TrendingUp } from 'lucide-react'
import { calculateUpgradePrice } from '@/components/boards/boardhelpers/calculateRent'
import { PositionArranger, getCardSubtype, getPortRentLabels } from '@/data/monopolyThemes'
import { memo, useMemo } from 'react'
import { Home } from 'lucide-react'
import useGameStore from '@/stores/gameStore'
import { useUserStore } from '@/stores/userStore'
import { useMonopolyStore } from '@/stores/monopolyStore'

interface CardDetailsPopoverProps {
  card: CardData
  cardLevel: number
  canBuild: boolean
  canDemolish: boolean
  isMortgageable: boolean
  isCreatorMode: boolean
  isCountryCard: boolean
  isCurrentUserOwner: boolean
  position?: number
  ownerName?: string
  ownerColor?: string
  onBuild?: () => void
  onDemolish?: () => void
  onMortgage?: () => void
  onUnmortgage?: () => void
  onSell?: () => void
  /** Themed popover styles (e.g. space theme). When set, overrides default popover look. */
  popoverStyle?: MonopolyPopoverThemeStyle | null
  /** Theme id for display names in header (e.g. ancient → Armory, Royal Mint). */
  themeId?: string
}

// Highest price in the same color/set for the current theme (used for build cost).
function getHighestPriceForIcon(icon: string, themeId?: string): number {
  const theme = themeId ?? 'default'
  const cards = PositionArranger(theme)
  const sameColorCards = cards.filter(c => c.icon === icon)
  return sameColorCards.reduce((max, c) => Math.max(max, c.price || 0), 0)
}

const defaultSectionBorder = 'hsl(var(--border) / 0.35)'
const defaultMuted = 'hsl(var(--muted-foreground) / 0.8)'
const defaultAmber = 'hsl(38 92% 50%)'
const defaultAmberBg = 'hsla(38 92% 50% / 0.12)'

export const CardDetailsPopover = memo(function CardDetailsPopover({
  card,
  cardLevel,
  canBuild,
  canDemolish,
  isMortgageable,
  isCreatorMode,
  isCountryCard,
  isCurrentUserOwner,
  position,
  ownerName,
  ownerColor,
  onBuild,
  onDemolish,
  onMortgage,
  onUnmortgage,
  onSell,
  popoverStyle,
  themeId,
}: CardDetailsPopoverProps) {
  const p = popoverStyle
  const sectionBorder = p?.sectionBorderColor ?? defaultSectionBorder
  const accentColor = p?.accentColor ?? defaultAmber
  const accentBg = p?.accentBg ?? defaultAmberBg
  const mutedColor = p?.mutedColor ?? defaultMuted

  const currentPlayerUid = useGameStore(state => state.currentPlayerUid)
  const userId = useUserStore(state => state.user?.id)
  const isUsersTurn = currentPlayerUid === userId

  const userMoney = useMonopolyStore(state =>
    state.monopolyPlayers.find(pl => pl.playerId === userId)?.money ?? 0
  )

  const buildCost = useMemo(() => {
    if (!isCountryCard || !card.icon) return 0
    const highestPrice = getHighestPriceForIcon(card.icon, themeId)
    return calculateUpgradePrice(highestPrice)
  }, [isCountryCard, card.icon, themeId])

  const canAffordBuild = userMoney >= buildCost
  const subtype = getCardSubtype(card)
  const isPort = subtype === 'port'
  const isCompany = subtype === 'company'
  const portRentLabels = getPortRentLabels(themeId)

  const cardStyle = (accent: string, bg: string) =>
    p ? {} : {
      background: `linear-gradient(135deg, ${bg} 0%, ${bg} 50%, transparent 100%)`,
      border: `1px solid ${accent}30`,
      boxShadow: `inset 0 1px 0 rgba(255,255,255,0.06), 0 1px 3px rgba(0,0,0,0.08)`,
    }
  const iconBoxStyle = (color: string) =>
    p ? {} : {
      backgroundColor: `${color}18`,
      borderColor: `${color}45`,
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1), 0 1px 2px rgba(0,0,0,0.06)',
    }

  return (
    <PopoverContent
      side="bottom"
      className="w-[72vw] max-w-[188px] sm:max-w-[200px] sm:w-[200px] p-0 overflow-hidden z-[100] transition-all duration-300 origin-top border-0 bg-transparent shadow-none"
      sideOffset={6}
      avoidCollisions={true}
      collisionPadding={10}
    >
      <div
        className="overflow-hidden rounded-[12px]"
        style={{
          background: p?.contentBackground ?? 'var(--popover)',
          border: p?.contentBorder ?? '1px solid hsl(var(--border) / 0.4)',
          borderRadius: (p?.contentBorderRadius as string) ?? '12px',
          boxShadow: p?.contentBoxShadow ?? '0 20px 40px -12px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.05) inset',
        }}
      >
      <PopoverHeader
        card={card}
        popoverStyle={popoverStyle}
        ownerName={!isCreatorMode ? ownerName : undefined}
        ownerColor={ownerColor}
        themeId={themeId}
      />

      {/* Port Rent Explanation */}
      {isPort && !isCreatorMode && (
        <div
          className="px-2.5 py-2"
          style={{
            ...(accentBg ? { background: `linear-gradient(to bottom right, ${accentBg}, transparent)` } : { background: 'linear-gradient(to bottom right, rgb(14 165 233 / 0.08), rgb(59 130 246 / 0.06), transparent)' }),
          }}
        >
          <div className="flex items-center gap-2.5 mb-2">
            <div
              className="flex items-center justify-center w-8 h-8 rounded-lg border"
              style={p ? { backgroundColor: accentBg, borderColor: `${accentColor}40` } : { ...iconBoxStyle('rgb(56 189 248)') }}
            >
              <Plane className="w-4 h-4" style={{ color: accentColor || 'rgb(56 189 248)' }} />
            </div>
            <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: accentColor || 'rgb(56 189 248 / 0.95)' }}>
              {portRentLabels.rentLabel}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {[1, 2, 3, 4].map((count) => (
              <div
                key={count}
                className="flex flex-col items-center gap-0.5 p-1 rounded-md border"
                style={p ? { background: accentBg, borderColor: sectionBorder } : { ...cardStyle('rgb(56 189 248)', 'rgba(56 189 248 / 0.08)') }}
              >
                <span className="text-[8px] font-semibold" style={{ color: mutedColor }}>{count}×</span>
                <span className="text-[10px] font-bold tabular-nums" style={{ color: accentColor || 'rgb(56 189 248)' }}>
                  ${25 * Math.pow(2, count - 1)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 shrink-0" style={{ color: accentColor ? `${accentColor}99` : 'rgb(56 189 248 / 0.6)' }} />
            <p className="text-[8px] leading-relaxed" style={{ color: mutedColor }}>
              {portRentLabels.doublesText}
            </p>
          </div>
        </div>
      )}

      {/* Company Rent Explanation */}
      {isCompany && !isCreatorMode && (
        <div
          className="px-2.5 py-2"
          style={{
            ...(accentBg ? { background: `linear-gradient(to bottom right, ${accentBg}, transparent)` } : { background: 'linear-gradient(to bottom right, rgb(245 158 11 / 0.08), rgb(234 179 8 / 0.06), transparent)' }),
          }}
        >
          <div className="flex items-center gap-1.5 mb-1">
            <div
              className="flex items-center justify-center w-6 h-6 rounded border"
              style={p ? { backgroundColor: accentBg, borderColor: `${accentColor}40` } : { ...iconBoxStyle('rgb(251 191 36)') }}
            >
              <Zap className="w-3 h-3" style={{ color: accentColor || 'rgb(251 191 36)' }} />
            </div>
            <span className="text-[9px] uppercase tracking-wider font-bold" style={{ color: accentColor || 'rgb(251 191 36 / 0.95)' }}>
              Company Rent
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between p-1.5 rounded-md border" style={p ? { background: accentBg, borderColor: sectionBorder } : { ...cardStyle('rgb(251 191 36)', 'rgba(251 191 36 / 0.06)') }}>
              <span className="text-[9px] font-medium" style={{ color: mutedColor }}>1 Company</span>
              <span className="text-[10px] font-bold tabular-nums" style={{ color: accentColor || 'rgb(251 191 36)' }}>Dice × 4</span>
            </div>
            <div className="flex items-center justify-between p-1.5 rounded-md border" style={p ? { background: accentBg, borderColor: sectionBorder } : { ...cardStyle('rgb(251 191 36)', 'rgba(251 191 36 / 0.06)') }}>
              <span className="text-[9px] font-medium" style={{ color: mutedColor }}>2 Companies</span>
              <span className="text-[10px] font-bold tabular-nums" style={{ color: accentColor || 'rgb(251 191 36)' }}>Dice × 10</span>
            </div>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 shrink-0" style={{ color: accentColor ? `${accentColor}99` : 'rgb(251 191 36 / 0.6)' }} />
            <p className="text-[8px] leading-relaxed" style={{ color: mutedColor }}>
              Rent based on your dice roll
            </p>
          </div>
        </div>
      )}

      {/* Mortgage & Sell — compact row */}
      {!isCreatorMode && card.price != null && card.price > 0 && (
        <ActionButtons
          price={card.price}
          isMortgageable={isMortgageable}
          isOwner={isCurrentUserOwner}
          position={position}
          onMortgage={onMortgage}
          onUnmortgage={onUnmortgage}
          onSell={onSell}
          popoverStyle={popoverStyle}
        />
      )}

      {isCountryCard && (
        <>
          <RentGrid price={card.price || 0} currentLevel={cardLevel} popoverStyle={popoverStyle} />
          {/* Build price: visible to everyone for city cards, integrated below rent grid */}
          {buildCost > 0 && (
            <div
              className="px-2.5 py-2 flex items-center justify-between gap-2 rounded-b-[2px]"
              style={{
                ...(accentBg ? { background: `linear-gradient(to top, ${accentBg}, transparent)` } : { background: 'linear-gradient(to top, hsla(38 92% 50% / 0.08), transparent)' }),
                borderTop: `1px solid ${sectionBorder}`,
              }}
            >
              <div className="flex items-center gap-2">
                <div
                  className="flex items-center justify-center w-7 h-7 rounded-md border"
                  style={p ? { backgroundColor: accentBg, borderColor: `${accentColor}40` } : { backgroundColor: 'hsla(38 92% 50% / 0.12)', borderColor: 'hsla(38 92% 50% / 0.4)' }}
                >
                  <Home className="w-3.5 h-3.5" style={{ color: accentColor }} />
                </div>
                <span className="text-[9px] uppercase tracking-wider font-semibold" style={{ color: mutedColor }}>
                  Build price
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] font-bold tabular-nums" style={{ color: accentColor }}>
                  ${buildCost}
                </span>
                <p className="text-[8px] leading-tight" style={{ color: mutedColor }}>per house</p>
              </div>
            </div>
          )}
        </>
      )}

      {!isCreatorMode && isCountryCard && isCurrentUserOwner && (
        <BuildDemolishButtons
          canBuild={canBuild && isUsersTurn && canAffordBuild}
          canDemolish={canDemolish && isUsersTurn}
          position={position}
          buildCost={buildCost > 0 ? buildCost : undefined}
          onBuild={onBuild}
          onDemolish={onDemolish}
          popoverStyle={popoverStyle}
        />
      )}
      </div>
    </PopoverContent>
  )
})
