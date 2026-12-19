import { useState, useMemo, memo, useCallback } from 'react'
import { useUserStore } from '@/stores/userStore'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { getCardDetails, getPriceByPosition, getThemedDisplayNameForName, getCardSubtype, getThemedPropertyImageUrl } from '@/data/monopolyThemes'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Building, Home, Zap, Gift, Plane, Train, Droplets, Wallet, Hotel, Ban } from 'lucide-react'
import { cn } from '@/lib/utils'
import { IntegratedFlag } from './IntegratedFlag'
import { getCountryFlagColors } from '@/components/boards/board-creators/countryData'

// Constants moved outside component
const NOISE_TEXTURE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 500 500' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.08'/%3E%3C/svg%3E")`

// Flag gradient helper (pure function)
const getFlagGradient = (icon?: string) => {
  if (!icon || icon === 'special' || icon === 'property' || icon === 'corner') return null
  const colors = getCountryFlagColors(icon)
  if (colors && colors.length >= 2) {
    return `linear-gradient(135deg, ${colors.map(c => `${c}18`).join(', ')})`
  } else if (colors?.length === 1) {
    return `linear-gradient(135deg, ${colors[0]}18, ${colors[0]}10)`
  }
  return null
}

// Property visuals helper (pure function). Pass theme and full cardDetails so nature/ancient/space set icons work.
const getPropertyVisuals = (
  cardDetails: { name: string; icon?: string; subtype?: string },
  theme: string | null
) => {
  const themeKey = theme ?? 'default'
  const subtype = getCardSubtype(cardDetails)
  const themedSrc = getThemedPropertyImageUrl(themeKey, cardDetails.name, subtype, cardDetails.icon)
  if (themedSrc) return { type: 'image' as const, src: themedSrc, fallbackIcon: Building }

  const name = cardDetails.name.toLowerCase()
  const isCountry = cardDetails.icon && !['special', 'corner', 'property'].includes(cardDetails.icon)


  if (name.includes('airport')) return { type: 'image', src: '/airport.webp', fallbackIcon: Plane }
  if (name.includes('railroad')) return { type: 'image', src: '/railroads.webp', fallbackIcon: Train }
  if (name.includes('water')) return { type: 'image', src: '/watercompany.webp', fallbackIcon: Droplets }
  if (name.includes('electric') || name.includes('power')) return { type: 'image', src: '/electriccompany.webp', fallbackIcon: Zap }
  if (name.includes('gas')) return { type: 'image', src: '/gascompany.webp', fallbackIcon: Building }
  if (isCountry) return { type: 'flag', countryCode: cardDetails.icon }
  
  return { type: 'icon', icon: Building, fallbackIcon: Building }
}

// Memoized special card component
const SpecialCard = memo(({ isGrid, animationDelay }: { isGrid: boolean; animationDelay: string }) => (
  <div 
    className={cn(
      "group relative overflow-hidden rounded-lg border break-inside-avoid",
      "border-amber-500/40",
      "hover:border-amber-400 hover:shadow-lg hover:shadow-amber-500/20 hover:-translate-y-0.5",
      "transition-all duration-300 ease-out",
      "animate-in fade-in-0 slide-in-from-bottom-2",
      isGrid
        ? "p-3 max-sm:flex max-sm:flex-row max-sm:items-center max-sm:gap-2.5 max-sm:p-2.5"
        : "flex items-center gap-2 px-2 py-1.5"
    )}
    style={{
      backgroundImage: `${NOISE_TEXTURE}, linear-gradient(135deg, rgba(245,158,11,0.12), rgba(234,88,12,0.08))`,
      backgroundBlendMode: 'overlay, normal',
      animationDelay,
      animationFillMode: 'backwards',
    }}
  >
    <div className={cn(
      "rounded-md bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shrink-0 text-white shadow-sm",
      "transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3",
      isGrid ? "h-10 w-10 mb-1.5 max-sm:mb-0 max-sm:h-11 max-sm:w-11" : "h-7 w-7"
    )}>
      <Gift className={isGrid ? "w-5 h-5 max-sm:w-4 max-sm:h-4" : "w-3.5 h-3.5"} />
    </div>
    <p className={cn(
      "font-bold text-amber-200/90 uppercase tracking-tight transition-colors duration-300", 
      "group-hover:text-amber-100",
      isGrid ? "text-sm leading-tight max-sm:text-[11px] max-sm:leading-snug" : "text-xs"
    )}>
      RELEASE CARD
    </p>
  </div>
))
SpecialCard.displayName = 'SpecialCard'

// Memoized building indicator
const BuildingIndicator = memo(({ level, isGrid }: { level: number; isGrid: boolean }) => {
  if (level === 5) {
    return <Hotel className={cn("text-amber-500", isGrid ? "w-3 h-3" : "w-2.5 h-2.5")} />
  }
  return (
    <>
      {isGrid ? (
        Array.from({ length: level }).map((_, i) => (
          <Home key={i} className="w-2.5 h-2.5 text-emerald-500 fill-emerald-500/40" />
        ))
      ) : (
        <>
          <span>{level}</span>
          <Home className="w-2.5 h-2.5" />
        </>
      )}
    </>
  )
})
BuildingIndicator.displayName = 'BuildingIndicator'

// Memoized property item component
const PropertyItem = memo(({ 
  position, 
  isGrid = false, 
  index = 0,
  theme,
  buildingLevel
}: { 
  position: number
  isGrid?: boolean
  index?: number
  theme: string | null
  buildingLevel: number
}) => {
  const animationDelay = isGrid ? `${index * 30}ms` : '0ms'
  
  if (position === 420) {
    return <SpecialCard isGrid={isGrid} animationDelay={animationDelay} />
  }

  const pos =
    typeof position === 'number' && Number.isFinite(position)
      ? position
      : parseInt(String(position), 10)
  if (!Number.isFinite(pos)) return null

  const effectiveTheme = theme || 'default'
  const cardDetails = getCardDetails(pos, effectiveTheme)
  const displayName = getThemedDisplayNameForName(effectiveTheme, cardDetails.name)

  if (!cardDetails || !cardDetails.name) return null

  const listPrice = getPriceByPosition(pos, effectiveTheme)
  const isMortgaged = buildingLevel === -1
  const hasBuildings = buildingLevel > 0
  const visuals = getPropertyVisuals(cardDetails, theme)
  const flagGradient = getFlagGradient(cardDetails.icon)

  const bgStyle = flagGradient 
    ? { backgroundImage: `${NOISE_TEXTURE}, ${flagGradient}`, backgroundBlendMode: 'overlay, normal' as const }
    : { backgroundImage: NOISE_TEXTURE }

  return (
    <div
      className={cn(
        "group relative overflow-hidden break-inside-avoid",
        "transition-[border-color,box-shadow] duration-200 ease-out",
        "animate-in fade-in-0 slide-in-from-bottom-2",
        isMortgaged
          ? "border-destructive/30 opacity-60"
          : "border-border/40 hover:border-primary/40 hover:shadow-md hover:shadow-primary/5",
        isGrid
          ? "flex h-full min-h-[12.5rem] flex-col rounded-xl border bg-card p-3 shadow-sm max-sm:min-h-0 max-sm:flex-row max-sm:items-center max-sm:gap-3 max-sm:p-2.5 max-sm:rounded-lg"
          : "flex items-center gap-1.5 sm:gap-2 rounded-lg border px-1.5 py-1 sm:px-2 sm:py-1.5"
      )}
      style={
        isGrid
          ? { animationDelay, animationFillMode: 'backwards' }
          : { ...bgStyle, animationDelay, animationFillMode: 'backwards' }
      }
    >
      {isGrid ? (
        <>
          {/* Square frame + cover: no non-uniform stretching; image is cropped, not scaled anisotropically */}
          <div
            className={cn(
              'relative w-full shrink-0 overflow-hidden rounded-lg bg-zinc-950 ring-1 ring-border/60',
              'aspect-square max-sm:aspect-auto max-sm:h-14 max-sm:w-14 max-sm:shrink-0 max-sm:rounded-md',
              isMortgaged && 'grayscale opacity-60'
            )}
          >
            {visuals.type === 'flag' && visuals.countryCode && (
              <>
                <div
                  className="absolute inset-0 hidden max-sm:flex items-center justify-center overflow-hidden rounded-md"
                  style={bgStyle}
                >
                  <Building className="h-6 w-6 text-foreground/85 drop-shadow-sm" />
                </div>
                <div className="absolute inset-0 flex max-sm:hidden items-center justify-center bg-muted p-1">
                  <IntegratedFlag icon={visuals.countryCode!} cardWidth={120} themeId={theme ?? 'default'} />
                </div>
              </>
            )}
            {visuals.type === 'image' && (
              <img
                src={visuals.src}
                alt=""
                width={512}
                height={512}
                className="pointer-events-none absolute inset-0 h-full w-full max-h-none max-w-none object-cover object-center"
                loading="lazy"
                decoding="async"
              />
            )}
            {visuals.type === 'icon' && visuals.icon && (
              <div
                className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-950"
              >
                <visuals.icon
                  className="h-10 w-10 text-muted-foreground sm:h-11 sm:w-11 max-sm:h-7 max-sm:w-7"
                />
              </div>
            )}
            {isMortgaged && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/70 backdrop-blur-[2px]">
                <Ban className="h-7 w-7 max-sm:h-5 max-sm:w-5 text-destructive" />
              </div>
            )}
          </div>

          <div className="mt-2.5 flex min-h-[2.75rem] flex-col justify-center gap-1 max-sm:mt-0 max-sm:min-h-0 max-sm:flex-1 max-sm:min-w-0 max-sm:gap-0.5">
            <p
              className={cn(
                'line-clamp-2 text-left text-[13px] font-semibold leading-snug tracking-tight sm:text-sm max-sm:line-clamp-1 max-sm:text-xs',
                isMortgaged ? 'text-muted-foreground line-through decoration-destructive/50' : 'text-foreground'
              )}
            >
              {displayName}
            </p>
            <div className="flex items-center gap-2 border-t border-border/50 pt-2 max-sm:border-0 max-sm:pt-0 max-sm:gap-1.5">
              {listPrice > 0 ? (
                <span className="min-w-0 flex-1 text-sm font-bold tabular-nums text-primary sm:text-[15px] max-sm:text-xs">
                  ${listPrice.toLocaleString()}
                </span>
              ) : (
                <span className="min-w-0 flex-1 text-xs text-muted-foreground">—</span>
              )}
              {hasBuildings && !isMortgaged && (
                <div className="ml-auto flex shrink-0 items-center gap-0.5 text-emerald-500 max-sm:scale-90 max-sm:origin-right">
                  <BuildingIndicator level={buildingLevel} isGrid={true} />
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <>
          <div
            className={cn(
              'relative shrink-0 overflow-hidden rounded-lg border border-border/40 bg-zinc-950',
              'h-8 w-8 sm:h-9 sm:w-9',
              isMortgaged && 'grayscale opacity-60'
            )}
          >
            {visuals.type === 'flag' && visuals.countryCode && (
              <div className="flex h-full w-full items-center justify-center bg-background/90">
                <IntegratedFlag icon={visuals.countryCode!} cardWidth={64} themeId={theme ?? 'default'} />
              </div>
            )}
            {visuals.type === 'image' && (
              <img
                src={visuals.src}
                alt=""
                className="h-full w-full object-cover object-center"
                loading="lazy"
                decoding="async"
              />
            )}
            {visuals.type === 'icon' && visuals.icon && (
              <div
                className="w-full h-full flex items-center justify-center"
              >
                <visuals.icon
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground"
                />
              </div>
            )}
          </div>
          <p
            className={cn(
              'min-w-0 flex-1 truncate text-left font-semibold text-[10px] leading-tight sm:text-xs',
              isMortgaged ? 'text-muted-foreground line-through' : 'text-foreground/90'
            )}
          >
            <span className="block truncate">{displayName}</span>
            {listPrice > 0 && (
              <span className="mt-0.5 block truncate text-[9px] font-bold tabular-nums text-amber-200/90 sm:text-[10px]">
                ${listPrice.toLocaleString()}
              </span>
            )}
          </p>
          {hasBuildings && !isMortgaged && (
            <div className="flex items-center gap-0.5 text-emerald-500 text-[9px] font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded-full shrink-0">
              <BuildingIndicator level={buildingLevel} isGrid={false} />
            </div>
          )}
        </>
      )}
    </div>
  )
})
PropertyItem.displayName = 'PropertyItem'

// Empty state component
// Concise & Beautiful Empty State
const EmptyState = memo(() => (
  <div className="w-full relative bg-card/40 rounded-xl border border-dashed border-border/60 overflow-hidden group hover:bg-card/60 transition-colors">
    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-50" />
    
    <div className="p-4 flex flex-col items-center text-center gap-2 relative z-10">
      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-secondary/80 to-muted flex items-center justify-center shrink-0 border border-border/30 shadow-sm group-hover:scale-105 transition-transform duration-300">
        <Building className="w-4 h-4 text-muted-foreground/80" />
      </div>
      <div>
        <p className="text-xs font-semibold text-foreground/80 mb-0.5">No Properties Yet</p>
        <p className="text-[10px] text-muted-foreground">Buy properties to build your empire</p>
      </div>
    </div>
  </div>
))
EmptyState.displayName = 'EmptyState'

// Reusable property grid for a given player (used in PropertyList and in player-name popover)
export const PlayerPropertyGridContent = memo(({ 
  playerId, 
  playerName 
}: { 
  playerId: string
  playerName: string 
}) => {
  const monopolyPlayers = useMonopolyStore((state) => state.monopolyPlayers)
  const positionStatusArray = useMonopolyStore((state) => state.positionStatus)
  const theme = useMonopolyStore((state) => state.theme)

  const combinedProperties = useMemo(() => {
    const player = monopolyPlayers.find((p) => p.playerId === playerId)
    const owns = player?.owns ?? []
    return [...owns].sort((a, b) => a - b)
  }, [monopolyPlayers, playerId])

  const buildingLevels = useMemo(() => {
    const levels: Record<number, number> = {}
    combinedProperties.forEach(pos => {
      const status = positionStatusArray.find((s) => s.position === pos)
      levels[pos] = status?.level || 0
    })
    return levels
  }, [combinedProperties, positionStatusArray])

  if (combinedProperties.length === 0) {
    return (
      <div className="p-3">
        <p className="text-xs text-muted-foreground text-center">
          {playerName} has no properties yet.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[min(52vh,300px)] min-h-0 sm:h-[min(60vh,380px)]">
      <div className="px-2 py-1.5 sm:px-3 sm:py-2 border-b border-border bg-muted/30 shrink-0 flex items-center gap-2">
        <div className="p-0.5 sm:p-1 rounded-md bg-rose-500/10 border border-rose-500/20">
          <Wallet className="w-3 h-3 text-rose-500" />
        </div>
        <span className="font-semibold text-xs sm:text-sm truncate">{playerName}&apos;s properties</span>
        <Badge variant="secondary" className="ml-auto h-5 min-w-[20px] text-[10px] sm:text-xs justify-center px-1.5">
          {combinedProperties.length}
        </Badge>
      </div>
      <ScrollArea className="flex-1 min-h-0 overflow-hidden">
        <div className="p-2 sm:p-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 sm:gap-4 items-stretch [&>*]:break-inside-avoid">
            {combinedProperties.map((position, index) => (
              <PropertyItem
                key={`grid-${playerId}-${position}-${index}`}
                position={position}
                isGrid={true}
                index={index}
                theme={theme}
                buildingLevel={buildingLevels[position] || 0}
              />
            ))}
          </div>
        </div>
      </ScrollArea>
    </div>
  )
})
PlayerPropertyGridContent.displayName = 'PlayerPropertyGridContent'

function PropertyList() {
  const [showAllModal, setShowAllModal] = useState(false)
  const currentUserId = useUserStore((state) => state.user.id)
  
  // Access raw state values instead of calling functions that return new arrays
  const monopolyPlayers = useMonopolyStore((state) => state.monopolyPlayers)
  const positionStatusArray = useMonopolyStore((state) => state.positionStatus)
  const theme = useMonopolyStore((state) => state.theme)
  
  // Memoize user properties to avoid creating new array references on each render
  const userProperties = useMemo(() => {
    const player = monopolyPlayers.find((p) => p.playerId === currentUserId)
    return player?.owns ?? []
  }, [monopolyPlayers, currentUserId])
  
  // Memoize sorted properties
  const combinedProperties = useMemo(() => 
    [...userProperties].sort((a, b) => a - b),
    [userProperties]
  )

  // Memoize building levels lookup using raw positionStatus array
  const buildingLevels = useMemo(() => {
    const levels: Record<number, number> = {}
    combinedProperties.forEach(pos => {
      const status = positionStatusArray.find((s) => s.position === pos)
      levels[pos] = status?.level || 0
    })
    return levels
  }, [combinedProperties, positionStatusArray])

  const handleOpenModal = useCallback(() => setShowAllModal(true), [])
  const handleCloseModal = useCallback((open: boolean) => setShowAllModal(open), [])

  if (userProperties.length === 0) {
    return <EmptyState />
  }

  const displayedProperties = combinedProperties.slice(0, 3)
  const hasMore = combinedProperties.length > 3

  return (
    <>
      <div className="w-full relative bg-card rounded-xl border border-border shadow-lg shadow-black/20 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-2 py-2 bg-muted border-b border-border">
          <h3 className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 text-foreground">
            <div className="p-1 rounded-md bg-rose-500/10 border border-rose-500/20">
              <Wallet className="w-3 h-3 text-rose-500" />
            </div>
            Properties
          </h3>
          <Badge variant="secondary" className="h-4 min-w-[18px] text-[10px] justify-center px-1.5">
            {userProperties.length}
          </Badge>
        </div>
        
        {/* Content */}
        <div className="p-2">
          <div className="flex flex-col gap-1 relative">
            {displayedProperties.map((position, index) => (
              <PropertyItem 
                key={`list-${position}-${index}`} 
                position={position} 
                isGrid={false}
                theme={theme}
                buildingLevel={buildingLevels[position] || 0}
              />
            ))}
            
            {hasMore && (
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-card via-card/90 to-transparent pointer-events-none z-10" />
            )}
          </div>
          
          {hasMore && (
            <div className="relative z-20 -mt-1 pt-1">
              <Button
                variant="ghost"
                onClick={handleOpenModal}
                className="w-full h-6 text-[10px] font-semibold text-muted-foreground hover:text-foreground"
              >
                View All (+{combinedProperties.length - 3})
              </Button>
            </div>
          )}
        </div>
      </div>

      <Dialog open={showAllModal} onOpenChange={handleCloseModal}>
        <DialogContent className="max-w-3xl max-h-[85vh] p-0 overflow-hidden bg-card border border-border shadow-2xl rounded-xl flex flex-col isolate">
          <DialogHeader className="p-4 pb-3 border-b bg-muted/20 shrink-0">
            <DialogTitle className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Wallet className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold tracking-tight">Your Properties</h2>
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-hidden">
            <ScrollArea className="h-full bg-card">
              <div className="p-3 sm:p-4">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 sm:gap-4 items-stretch [&>*]:break-inside-avoid">
                  {combinedProperties.map((position, index) => (
                    <PropertyItem 
                      key={`grid-${position}-${index}`} 
                      position={position} 
                      isGrid={true} 
                      index={index}
                      theme={theme}
                      buildingLevel={buildingLevels[position] || 0}
                    />
                  ))}
                </div>
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default memo(PropertyList)
