import BackBtn from '@/components/BackBtn'
import Balance from '@/components/Balance'
import StoreCard from '@/components/store/StoreCard'
import {
  DICE_OPTIONS,
  FREE_TOKEN_IDS,
  LUDO_THEME_OPTIONS,
  MONOPOLY_THEME_OPTIONS,
  TOKEN_OPTIONS,
} from '@/components/CustomizationDialog'
import { optionIdToProductName, FREE_OPTION_IDS, getPurchases, buildOwnedOptionIds, getProductPrice } from '@/api/payments'
import type { DiceProps } from '@/components/boards/board-components/dice/types'
import type { PieceType } from '@/components/pieces/types'
import { useIsMobile } from '@/hooks/use-mobile'
import { CircleDot, Coins, Dices, Gamepad2, Layers, Sparkles, X } from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarHeader,
  useSidebar
} from '@/components/ui/sidebar'
import UnderlinedHead from '@/components/UnderlinedHead'
import { Button } from '@/components/ui/button'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { useUserStore } from '@/stores/userStore'
import {
  getPurchaseAllEligibility,
  PAYPAL_PURCHASE_ALL_PLAN_ID,
} from '@/api/payments'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'

const SIDEBAR_ITEMS = [
  { id: 'coins', title: 'Coins', url: '#coins', icon: Coins },
  { id: 'dice', title: 'Dice', url: '#dice', icon: Dices },
  { id: 'tokens', title: 'Tokens', url: '#tokens', icon: CircleDot },
  { id: 'ludo-boards', title: 'Ludo Boards', url: '#ludo-boards', icon: Gamepad2 },
  { id: 'tycoon-decks', title: 'Tycoon Decks', url: '#tycoon-decks', icon: Layers },
  { id: 'crazy8-decks', title: 'Crazy 8s Decks', url: '#crazy8-decks', icon: Layers },
] as const

const FREE_TOKEN_SET = new Set<string>(FREE_TOKEN_IDS)

function StoreSidebarHeader() {
  const { setOpenMobile, isMobile } = useSidebar()
  return (
    <SidebarHeader className="border-b border-sidebar-border/80 px-4 py-4 flex flex-row items-center justify-between gap-2 bg-gradient-to-b from-sidebar-accent/30 to-transparent">
      <span className="font-bold text-sm tracking-tight bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
        Categories
      </span>
      {isMobile && (
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 rounded-full hover:bg-sidebar-accent"
          onClick={() => setOpenMobile(false)}
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </SidebarHeader>
  )
}

function StoreSidebarNav({ activeSection }: { activeSection: string | null }) {
  const { setOpenMobile, isMobile } = useSidebar()

  const handleNavClick = () => {
    if (isMobile) setOpenMobile(false)
  }

  return (
    <SidebarMenu className="gap-1">
      {SIDEBAR_ITEMS.map((item) => {
        const isActive = activeSection === item.id
        return (
          <SidebarMenuItem key={item.id}>
            <SidebarMenuButton
              asChild
              size="lg"
              className={cn(
                'rounded-xl py-3 transition-all duration-200',
                isActive && 'bg-primary/15 text-primary font-semibold shadow-sm ring-1 ring-primary/20'
              )}
              data-active={isActive}
            >
              <a
                href={item.url}
                onClick={handleNavClick}
                className="flex items-center gap-3 font-medium"
              >
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-200',
                    isActive ? 'bg-primary text-primary-foreground shadow-md' : 'bg-sidebar-accent text-sidebar-accent-foreground'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                </span>
                <span>{item.title}</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )
      })}
    </SidebarMenu>
  )
}

function StoreMobilePillNav({
  activeSection,
  onNavigate,
}: {
  activeSection: string | null
  onNavigate: (id: string) => void
}) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden p-3 pt-0"
      aria-label="Store categories"
    >
      <div className="mx-3 mb-3 rounded-2xl border border-border/80 bg-background/95 shadow-xl shadow-black/20 backdrop-blur-xl">
        <div className="flex gap-2 overflow-x-auto p-2 hidden-scrollbar">
          {SIDEBAR_ITEMS.map((item) => {
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={cn(
                  'shrink-0 flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25 scale-[1.02]'
                    : 'bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
                aria-current={isActive ? 'true' : undefined}
                aria-label={`Go to ${item.title}`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.title}</span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}

export default function Store() {
  const isMobile = useIsMobile()
  const navigate = useNavigate()
  const user = useUserStore((s) => s.user)
  const isRealUser = Boolean(user && user.isAnon !== true)
  const [purchaseAllEligible, setPurchaseAllEligible] = useState<boolean | null>(null)
  const [activeSection, setActiveSection] = useState<string | null>('coins')
  const [ownedDice, setOwnedDice] = useState<string[]>([])
  const [ownedTokens, setOwnedTokens] = useState<string[]>([])
  const [ownedLudo, setOwnedLudo] = useState<string[]>([])
  const [ownedMonopoly, setOwnedMonopoly] = useState<string[]>([])
  const [ownedUno, setOwnedUno] = useState<string[]>([])

  const refreshOwned = () => {
    getPurchases("dice")
      .then((data) => setOwnedDice(buildOwnedOptionIds("dice", data)))
      .catch(() => {})
    getPurchases("token")
      .then((data) => setOwnedTokens(buildOwnedOptionIds("token", data)))
      .catch(() => {})
    getPurchases("ludo")
      .then((data) => setOwnedLudo(buildOwnedOptionIds("ludo", data)))
      .catch(() => {})
    getPurchases("monopoly")
      .then((data) => setOwnedMonopoly(buildOwnedOptionIds("monopoly", data)))
      .catch(() => setOwnedMonopoly(FREE_OPTION_IDS.monopoly ?? []))
    getPurchases("uno")
      .then((data) => setOwnedUno(buildOwnedOptionIds("uno", data)))
      .catch(() => {})
  }

  useEffect(() => {
    refreshOwned()
  }, [])

  useEffect(() => {
    if (!isRealUser) {
      setPurchaseAllEligible(null)
      return
    }
    let cancelled = false
    getPurchaseAllEligibility()
      .then((r) => {
        if (!cancelled) setPurchaseAllEligible(r.eligible)
      })
      .catch(() => {
        if (!cancelled) setPurchaseAllEligible(true)
      })
    return () => {
      cancelled = true
    }
  }, [isRealUser, user?.uid])

  const showPurchaseAllBanner =
    !isRealUser || purchaseAllEligible === true || purchaseAllEligible === null

  const handlePurchaseAllClick = () => {
    if (!isRealUser) {
      toast.message('Sign in required', {
        description: 'Use a full account (not guest) to unlock everything with PayPal.',
      })
      navigate('/login')
      return
    }
    if (purchaseAllEligible === false) return
    navigate(`/checkout?planId=${PAYPAL_PURCHASE_ALL_PLAN_ID}`)
  }

  useEffect(() => {
    const prev = document.documentElement.style.scrollBehavior
    document.documentElement.style.scrollBehavior = 'smooth'
    return () => {
      document.documentElement.style.scrollBehavior = prev
    }
  }, [])

  useEffect(() => {
    let observer: IntersectionObserver | null = null
    const t = setTimeout(() => {
      const sectionIds = ['coins', 'dice', 'tokens', 'ludo-boards', 'tycoon-decks', 'crazy8-decks'] as const
      const elToId = new Map<Element, string>()
      sectionIds.forEach((id) => {
        const el = document.getElementById(id)
        if (el) elToId.set(el, id)
      })
      const elements = Array.from(elToId.keys()) as HTMLElement[]
      if (elements.length === 0) return
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.filter((e) => e.isIntersecting)
          if (visible.length > 0) {
            const topmost = visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
            const id = elToId.get(topmost.target)
            if (id) setActiveSection(id)
          }
        },
        { rootMargin: '-15% 0px -55% 0px', threshold: 0 }
      )
      elements.forEach((el) => observer!.observe(el))
    }, 100)
    return () => {
      clearTimeout(t)
      observer?.disconnect()
    }
  }, [])

  const handleMobileNav = (id: string) => {
    setActiveSection(id)
    const el = document.getElementById(id)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      {/* Desktop: Balance fixed bottom-right. Mobile: Balance in header so it doesn't obstruct content or bottom nav */}
      {!isMobile && (
        <div className="fixed bottom-3 right-3 z-50">
          <Balance />
        </div>
      )}
      <SidebarProvider>
        {!isMobile && (
          <Sidebar>
            <StoreSidebarHeader />
            <SidebarContent className="px-2 py-3">
              <SidebarGroup>
                <SidebarGroupContent>
                  <StoreSidebarNav activeSection={activeSection} />
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
        )}
        <SidebarInset
          className={cn(
            'p-4 gap-5 min-h-svh scroll-smooth',
            isMobile ? 'pb-28 mb-0' : 'mb-6'
          )}
          id="store-main"
        >
          <header className="w-full flex items-center justify-between gap-2">
            <BackBtn to="/" />
            {isMobile && (
              <div className="shrink-0">
                <Balance />
              </div>
            )}
          </header>

          {showPurchaseAllBanner && (
            <div
              className={cn(
                'relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 via-primary/5 to-amber-500/10 p-4 sm:p-5 shadow-lg shadow-primary/10 max-w-6xl mx-auto w-full'
              )}
              role="region"
              aria-label="Unlock entire store"
            >
              <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/20 blur-2xl" />
              <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-3 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
                    <Sparkles className="h-5 w-5" aria-hidden />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground text-sm sm:text-base leading-snug">
                      {isMobile ? (
                        <>
                          <span className="text-primary">Unlock the full store</span>
                          {' — '}full catalog, one checkout.
                        </>
                      ) : (
                        <>
                          Unlock every purchase — all dice, tokens, boards, and decks for every game — one
                          PayPal checkout.
                        </>
                      )}
                    </p>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                      {isMobile ? (
                        'Dice, tokens, boards & decks — pay once, use in every match.'
                      ) : (
                        'Adds every catalog dice skin, premium token, Ludo board, Tycoon board theme, and Crazy 8s deck. Increase your collection and jump straight into matches with every look.'
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col sm:items-end gap-2 shrink-0">
                  <Button
                    type="button"
                    size="lg"
                    className="w-full sm:w-auto font-semibold shadow-md"
                    disabled={isRealUser && purchaseAllEligible === false}
                    onClick={handlePurchaseAllClick}
                  >
                    {isRealUser && purchaseAllEligible === false ? (
                      'You own it all'
                    ) : isMobile ? (
                      '$24.99 — Checkout'
                    ) : (
                      <>$24.99 — Continue to checkout</>
                    )}
                  </Button>
                  {isRealUser && purchaseAllEligible === null && (
                    <p className="text-[11px] text-muted-foreground sm:text-right">
                      Checking your unlocks…
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <section id="coins" className="scroll-mt-24">
            <div className="w-full flex my-4">
              <UnderlinedHead title="COINS" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 items-stretch justify-center gap-2 sm:gap-4 max-w-6xl mx-auto">
            <StoreCard
              title="350 Coins"
              description=""
              price={2.99}
              planId="350"
              productId="eb7d8c7c-d57a-4a1d-9039-c30dd19baabe"
              imgUrl="/350Coins.webp"
            />
            <StoreCard
              title="600 Coins"
              description=""
              price={4.99}
              planId="600"
              productId="9d1d61a0-d0ba-46bb-8f03-86b674ceba23"
              imgUrl="/600Coins.webp"
            />
            <StoreCard
              title="1250 Coins"
              description=""
              price={9.99}
              planId="1250"
              productId="9f1d819d-b5c9-4cd5-9ffc-b79471103e24"
              imgUrl="/1250Coins.webp"
            />
            <StoreCard
              title="3000 Coins"
              description=""
              price={24.99}
              planId="3000"
              productId="a0d0e900-e001-4abc-b86d-4fda3f41fede"
              imgUrl="/3000Coins.webp"
            />

            <StoreCard
              title="7800 Coins"
              description=""
              price={49.99}
              planId="7800"
              productId="f4f7a6c9-7e0e-47da-8ed3-e29def9205ff"
              imgUrl="/7800Coins.webp"
            />
            <StoreCard
              title="16000 Coins"
              description=""
              price={99.99}
              planId="16000"
              productId="ab41ac2a-2bab-4ae1-9852-208cba11fe2b"
              imgUrl="/16000Coins.webp"
            />
          </div>
          </section>

          <section id="dice" className="scroll-mt-24">
          <div className="mx-auto my-5">
            <UnderlinedHead title="DICE" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 justify-center items-stretch max-w-6xl mx-auto">
            {DICE_OPTIONS.filter((d) => !FREE_OPTION_IDS.dice?.includes(d.id)).map((dice) => (
              <StoreCard
                key={dice.id}
                title={dice.title}
                description={dice.description}
                price={300}
                productId={dice.id}
                diceZdogTexture={dice.id as DiceProps['texture']}
                isCoins={true}
                productType="dice"
                isPurchased={ownedDice.includes(dice.id)}
                onPurchaseSuccess={refreshOwned}
              />
            ))}
          </div>
          </section>

          <section id="tokens" className="scroll-mt-24">
            <div className="mx-auto my-5">
              <UnderlinedHead title="GAME TOKENS" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 justify-center items-stretch max-w-6xl mx-auto">
              {TOKEN_OPTIONS.filter((t) => !FREE_TOKEN_SET.has(t.id)).map((tok) => (
                <StoreCard
                  key={tok.id}
                  title={tok.title}
                  description={tok.description}
                  price={getProductPrice(tok.id, 'token') ?? 300}
                  productId={`token-${tok.id}`}
                  apiProductId={optionIdToProductName(tok.id, 'token') ?? undefined}
                  tokenPieceId={tok.id as PieceType}
                  isCoins={true}
                  productType="token"
                  isPurchased={ownedTokens.includes(tok.id)}
                  onPurchaseSuccess={refreshOwned}
                />
              ))}
            </div>
          </section>

          <section id="ludo-boards" className="scroll-mt-24">
          <div className="mx-auto my-5">
            <UnderlinedHead title="LUDO BOARDS" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 justify-center items-stretch max-w-6xl mx-auto">
            {LUDO_THEME_OPTIONS.filter((t) => !FREE_OPTION_IDS.ludo?.includes(t.id)).map((theme) => (
              <StoreCard
                key={theme.id}
                title={theme.title}
                description={theme.description}
                price={500}
                productId={`ludo-theme-${theme.id}`}
                apiProductId={optionIdToProductName(theme.id, 'ludo') ?? undefined}
                ludoThemeId={theme.id}
                posterUrl={theme.thumbnail}
                isCoins={true}
                productType="ludo-board"
                isPurchased={ownedLudo.includes(theme.id)}
                onPurchaseSuccess={refreshOwned}
              />
            ))}
          </div>
          </section>

          <section id="tycoon-decks" className="scroll-mt-24">
          <div className="mx-auto my-5">
            <UnderlinedHead title="TYCOON BOARDS" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 justify-center items-stretch max-w-6xl mx-auto">
            {MONOPOLY_THEME_OPTIONS.filter((t) => !FREE_OPTION_IDS.monopoly?.includes(t.id))
              .map((theme) => (
              <StoreCard
                key={theme.id}
                title={theme.title}
                description={theme.description}
                price={getProductPrice(theme.id, 'monopoly') ?? 500}
                productId={`tycoon-theme-${theme.id}`}
                apiProductId={optionIdToProductName(theme.id, 'monopoly') ?? undefined}
                posterUrl={theme.thumbnail}
                tycoonThemeId={theme.id}
                isCoins={true}
                productType="tycoon-deck"
                isPurchased={ownedMonopoly.includes(theme.id)}
                onPurchaseSuccess={refreshOwned}
              />
            ))}
          </div>
          </section>

          <section id="crazy8-decks" className="scroll-mt-24">
          <div className="mx-auto my-5">
            <UnderlinedHead title="CRAZY 8S DECKS" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 justify-center items-stretch max-w-6xl mx-auto">
            {[
              { id: 'minimal', title: 'Minimal', description: 'Clean minimal card design' },
              { id: 'neon', title: 'Neon', description: 'Glowing neon card style' },
              { id: 'arcade', title: 'Arcade', description: 'Retro arcade vibes' },
              { id: 'casino', title: 'Casino', description: 'Casino-style deck' },
              { id: 'folk', title: 'Folk', description: 'Folk art card design' },
              { id: 'royal', title: 'Royal', description: 'Regal royal deck', mediaId: 'royal' },
            ]
              .filter((deck) => !FREE_OPTION_IDS.uno?.includes(deck.id))
              .map((deck: { id: string; title: string; description: string; mediaId?: string }) => {
              const mediaId = deck.mediaId ?? deck.id
              return (
                <StoreCard
                  key={deck.id}
                  title={deck.title}
                  description={deck.description}
                  price={600}
                  productId={`uno-deck-${deck.id}`}
                  apiProductId={optionIdToProductName(deck.id, 'uno') ?? undefined}
                  previewVideo={`/themes/uno/${mediaId}_preview.mp4`}
                  posterUrl={`/themes/uno/${mediaId}_thumbnail.mp4`}
                  isCoins={true}
                  productType="uno-deck"
                  isPurchased={ownedUno.includes(deck.id)}
                  onPurchaseSuccess={refreshOwned}
                />
              )
            })}
          </div>
          </section>

          {/* Extra padding at end so all content can be scrolled into view (especially on mobile above bottom nav) */}
          <div className="w-full min-h-[40vh] py-16 sm:py-24" aria-hidden />
          
        </SidebarInset>
        {isMobile && (
          <StoreMobilePillNav activeSection={activeSection} onNavigate={handleMobileNav} />
        )}
      </SidebarProvider>
    </>
  )
}
