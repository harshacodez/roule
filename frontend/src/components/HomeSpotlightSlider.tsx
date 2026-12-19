import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** `gap-3` in px for scroll snapping math (matches Tailwind 0.75rem at default root). */
const TRACK_GAP_PX = 12

/** Matches Tailwind `md` (768px): carousel + auto-advance only below this width. */
const MOBILE_CAROUSEL_MQ = '(max-width: 767px)'

type SlideKey = 'streak' | 'myBoards' | 'storeOffer'

/** Desktop: streak → boards → store. Mobile: Ultimate bundle first for visibility. */
const SLIDE_ORDER_DESKTOP: SlideKey[] = ['streak', 'myBoards', 'storeOffer']
const SLIDE_ORDER_MOBILE: SlideKey[] = ['storeOffer', 'streak', 'myBoards']

const SLIDE_LABELS: Record<SlideKey, string> = {
  streak: 'Day streak',
  myBoards: 'My boards',
  storeOffer: 'Store offer',
}

const SLIDE_SLOT_CLASS: Record<SlideKey, string> = {
  streak:
    'max-md:basis-full max-md:shrink-0 max-md:grow-0 snap-center snap-always md:basis-auto md:w-[min(210px,88vw)] md:max-w-[210px]',
  myBoards:
    'max-md:basis-full max-md:shrink-0 max-md:grow-0 snap-center snap-always md:basis-auto md:w-[min(268px,88vw)] md:max-w-[268px]',
  storeOffer:
    'max-md:basis-full max-md:shrink-0 max-md:grow-0 snap-center snap-always md:basis-auto md:w-[min(26.25rem,92vw)] md:max-w-[420px]',
}

type HomeSpotlightSliderProps = {
  className?: string
  /** Left / first spotlight card (e.g. streak) */
  streak: ReactNode
  /** Second spotlight card (e.g. My boards) */
  myBoards: ReactNode
  /** Third spotlight (e.g. store bundle CTA) */
  storeOffer: ReactNode
}

function SpotlightSlot({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'box-border flex min-h-[108px] shrink-0 items-center justify-center py-1 sm:py-1.5',
        className
      )}
    >
      <div className="flex h-full w-full min-w-0 items-center justify-center px-0.5 max-md:px-1 [&>*]:max-w-full">
        {children}
      </div>
    </div>
  )
}

/** Streak, My boards, and store: horizontal scroll-snap carousel below `md`, centered row at `md+`. */
export function HomeSpotlightSlider({ className, streak, myBoards, storeOffer }: HomeSpotlightSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [isMobileCarousel, setIsMobileCarousel] = useState(false)

  const slidesByKey: Record<SlideKey, ReactNode> = {
    streak,
    myBoards,
    storeOffer,
  }

  const slideOrder = isMobileCarousel ? SLIDE_ORDER_MOBILE : SLIDE_ORDER_DESKTOP

  const syncActiveFromScroll = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const first = track.children[0] as HTMLElement | undefined
    if (!first) return
    const slideW = first.offsetWidth
    const step = slideW + TRACK_GAP_PX
    if (step <= 0) return
    const idx = Math.round(track.scrollLeft / step)
    setActive(Math.min(2, Math.max(0, idx)))
  }, [])

  useLayoutEffect(() => {
    const mq = window.matchMedia(MOBILE_CAROUSEL_MQ)
    const apply = () => setIsMobileCarousel(mq.matches)
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    track.addEventListener('scroll', syncActiveFromScroll, { passive: true })
    const ro = new ResizeObserver(syncActiveFromScroll)
    ro.observe(track)
    syncActiveFromScroll()
    return () => {
      track.removeEventListener('scroll', syncActiveFromScroll)
      ro.disconnect()
    }
  }, [syncActiveFromScroll, isMobileCarousel])

  const scrollToSlide = useCallback((index: number) => {
    const track = trackRef.current
    if (!track) return
    const first = track.children[0] as HTMLElement | undefined
    if (!first) return
    const step = first.offsetWidth + TRACK_GAP_PX
    track.scrollTo({ left: index * step, behavior: 'smooth' })
  }, [])

  /** Mobile: auto-advance every 3.5s (pauses when tab hidden). Uses scroll position so it stays in sync with manual swipes. */
  useEffect(() => {
    if (!isMobileCarousel) return
    const id = window.setInterval(() => {
      if (document.hidden) return
      const track = trackRef.current
      if (!track) return
      const first = track.children[0] as HTMLElement | undefined
      if (!first) return
      const step = first.offsetWidth + TRACK_GAP_PX
      if (step <= 0) return
      const cur = Math.round(track.scrollLeft / step)
      const next = (cur + 1) % 3
      track.scrollTo({ left: next * step, behavior: 'smooth' })
    }, 3500)
    return () => clearInterval(id)
  }, [isMobileCarousel])

  /** After switching mobile ↔ desktop, DOM slide order changes — reset scroll & active. */
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    track.scrollLeft = 0
    setActive(0)
  }, [isMobileCarousel])

  return (
    <div
      className={cn('relative w-full select-none', className)}
      aria-label="Streak, My boards, and store"
    >
      <div
        className={cn(
          'home-spotlight-frame relative rounded-2xl border border-primary/20 bg-gradient-to-br from-card/80 via-card/40 to-background/90 p-3 shadow-xl shadow-primary/5 sm:p-3.5',
          'ring-1 ring-inset ring-white/5 backdrop-blur-md',
          /* Mobile: don’t clip slide shadows / icon glows; desktop: clip to radius for the static row */
          'max-md:overflow-visible md:overflow-hidden'
        )}
      >
        <div
          ref={trackRef}
          className={cn(
            'relative z-10 flex flex-nowrap items-stretch gap-3 overflow-x-auto scroll-smooth pb-0.5',
            'snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
            'md:flex-wrap md:justify-center md:overflow-x-visible md:snap-none md:pb-0 md:gap-3.5'
          )}
        >
          {slideOrder.map((key) => (
            <SpotlightSlot key={key} className={SLIDE_SLOT_CLASS[key]}>
              {slidesByKey[key]}
            </SpotlightSlot>
          ))}
        </div>
      </div>

      <div
        className="mt-2.5 flex justify-center gap-1.5 md:hidden"
        role="tablist"
        aria-label="Spotlight slides"
      >
        {slideOrder.map((key, i) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-label={`Show ${SLIDE_LABELS[key]}`}
            className={cn(
              'h-1.5 min-h-[6px] min-w-[6px] rounded-full transition-all duration-300',
              active === i ? 'w-6 bg-primary' : 'w-1.5 bg-muted-foreground/35 hover:bg-muted-foreground/50'
            )}
            onClick={() => scrollToSlide(i)}
          />
        ))}
      </div>
    </div>
  )
}
