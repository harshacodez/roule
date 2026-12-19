import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import {
  format,
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
  getDay,
  subMonths,
  addMonths,
  isSameDay,
  parseISO,
} from 'date-fns'
import { animate, Presence, tweenNumber, easeOutCubic } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { FRONTEND_URL } from '@/constants'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import RedditIcon from '@/assets/Reddit'
import TwitterIcon from '@/assets/Twitter'
import WhatsappIcon from '@/assets/Whatsapp'
import { Flame, Share2 } from 'lucide-react'

const VISIT_STREAK_KEY = 'roule_visit_streak_v1'

function localYmd(d: Date): string {
  return format(d, 'yyyy-MM-dd')
}

function addLocalDays(ymd: string, days: number): string {
  const [y, m, d] = ymd.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() + days)
  return format(dt, 'yyyy-MM-dd')
}

function ymdToNoonIso(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(y, m - 1, d, 12, 0, 0, 0).toISOString()
}

export type VisitStreakState = {
  highestStreak: number
  currentStreak: number
  currentStreakStartDate: string | null
  presentDate: string
}

/** Client-side daily visit streak for the home page until a backend exists */
export function useVisitStreak(): VisitStreakState {
  return useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        highestStreak: 0,
        currentStreak: 0,
        currentStreakStartDate: null,
        presentDate: new Date().toISOString(),
      }
    }
    const today = localYmd(new Date())
    type Stored = {
      lastVisitYmd: string
      currentStreak: number
      highestStreak: number
      startYmd: string
    }
    let s: Stored | null = null
    try {
      s = JSON.parse(localStorage.getItem(VISIT_STREAK_KEY) || 'null')
    } catch {
      s = null
    }
    if (!s || typeof s.currentStreak !== 'number') {
      s = {
        lastVisitYmd: today,
        currentStreak: 1,
        highestStreak: 1,
        startYmd: today,
      }
    } else if (s.lastVisitYmd === today) {
      /* same calendar day */
    } else if (addLocalDays(s.lastVisitYmd, 1) === today) {
      const next = s.currentStreak + 1
      s = {
        lastVisitYmd: today,
        currentStreak: next,
        highestStreak: Math.max(s.highestStreak, next),
        startYmd: s.startYmd,
      }
    } else {
      s = {
        lastVisitYmd: today,
        currentStreak: 1,
        highestStreak: Math.max(s.highestStreak, 1),
        startYmd: today,
      }
    }
    try {
      localStorage.setItem(VISIT_STREAK_KEY, JSON.stringify(s))
    } catch {
      /* ignore quota */
    }
    return {
      highestStreak: s.highestStreak,
      currentStreak: s.currentStreak,
      currentStreakStartDate: ymdToNoonIso(s.startYmd),
      presentDate: ymdToNoonIso(today),
    }
  }, [])
}

export interface StreakProps {
  highestStreak?: number
  currentStreak?: number
  currentStreakStartDate?: string | null
  presentDate?: string | null
  useCurrentDate?: boolean
  /** Smaller card for carousels / tight layouts */
  compact?: boolean
  /** With `compact`, stretch to the column width (e.g. Keen slider half) instead of fixed 200px */
  compactFill?: boolean
}

const getCurrentUTC = (): string => new Date().toISOString()

function streakShareBaseUrl(): string {
  const fromEnv = typeof FRONTEND_URL === 'string' ? FRONTEND_URL.replace(/\/$/, '') : ''
  if (fromEnv) return fromEnv
  if (typeof window !== 'undefined') return window.location.origin
  return ''
}

function buildStreakSharePayload(currentStreak: number, highestStreak: number) {
  const url = streakShareBaseUrl() || 'https://roule.io'
  if (currentStreak > 0) {
    const text = `I'm on a ${currentStreak}-day streak on roule.io! My personal best is ${highestStreak} days. Come play Ludo, Monopoly-style games, UNO & more with me.`
    return {
      url,
      title: `${currentStreak}-day streak on roule.io`,
      text,
    }
  }
  const text =
    "I'm on roule.io — online board games you can jump into fast. Come build a streak with me!"
  return { url, title: 'roule.io — online board games', text }
}

function openShareTab(targetUrl: string) {
  try {
    window.open(targetUrl, '_blank', 'noopener,noreferrer')
  } catch {
    /* ignore */
  }
}

/** Start-screen style: one share control opens a dialog (device share + WhatsApp / X / Reddit / copy). */
function StreakShareSection({
  currentStreak,
  highestStreak,
}: {
  currentStreak: number
  highestStreak: number
}) {
  const [shareOpen, setShareOpen] = useState(false)
  const { url, title, text } = useMemo(
    () => buildStreakSharePayload(currentStreak, highestStreak),
    [currentStreak, highestStreak]
  )
  const shareText = useMemo(() => `${text}\n\n${url}`, [text, url])

  const copyShareText = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      const { toast } = await import('sonner')
      toast.success('Share message copied. Paste it into any chat.')
    } catch {
      const { toast } = await import('sonner')
      toast.error('Failed to copy share message')
    }
  }, [shareText])

  const handleSystemShare = useCallback(async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, text: shareText, url })
        setShareOpen(false)
        return
      } catch {
        /* fall through */
      }
    }
    await copyShareText()
  }, [title, shareText, url, copyShareText])

  const shareToWhatsapp = useCallback(() => {
    openShareTab(`https://wa.me/?text=${encodeURIComponent(shareText)}`)
  }, [shareText])

  const shareToTwitter = useCallback(() => {
    openShareTab(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`
    )
  }, [shareText])

  const shareToReddit = useCallback(() => {
    openShareTab(
      `https://www.reddit.com/submit?title=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`
    )
  }, [title, url])

  return (
    <div className="mt-6 border-t border-orange-500/15 pt-5">
      <div className="flex flex-col items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-12 w-12 rounded-full border-pink-500/60 bg-pink-500/10 p-0 text-pink-400 shadow-[0_0_24px_rgba(236,72,153,0.15)] transition-all hover:border-pink-500 hover:bg-pink-500/20 hover:shadow-[0_0_28px_rgba(236,72,153,0.28)]"
          onClick={() => setShareOpen(true)}
          aria-label="Share your streak"
        >
          <Share2 className="h-5 w-5" aria-hidden />
        </Button>
        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Share streak
        </p>
      </div>

      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="max-w-md border-orange-500/20 bg-gradient-to-b from-slate-900 to-slate-950 text-slate-100 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Share your streak</DialogTitle>
            <DialogDescription className="text-slate-400">
              Same flow as your lobby invite — pick an app or copy the message.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Button
              type="button"
              className="w-full justify-center gap-3 bg-gradient-to-r from-orange-500 to-amber-500 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:from-orange-400 hover:to-amber-400"
              onClick={() => void handleSystemShare()}
            >
              <Share2 className="h-5 w-5" aria-hidden />
              Share using device menu
            </Button>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                className="w-full justify-center gap-2 border-white/10 bg-white/5 text-slate-100 hover:bg-white/10"
                onClick={shareToWhatsapp}
              >
                <WhatsappIcon className="h-5 w-5 text-green-500" aria-hidden />
                WhatsApp
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-center gap-2 border-white/10 bg-white/5 text-slate-100 hover:bg-white/10"
                onClick={shareToTwitter}
              >
                <TwitterIcon className="h-5 w-5 text-sky-400" aria-hidden />
                X (Twitter)
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-center gap-2 border-white/10 bg-white/5 text-slate-100 hover:bg-white/10"
                onClick={shareToReddit}
              >
                <RedditIcon className="h-5 w-5 text-orange-500" aria-hidden />
                Reddit
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-center gap-2 border-white/10 bg-white/5 text-slate-100 hover:bg-white/10"
                onClick={() => void copyShareText()}
              >
                Copy message
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

const calculateStreakStartDate = (
  currentDate: string,
  streakLength: number
): string => {
  if (streakLength <= 0) return currentDate
  const date = parseISO(currentDate)
  date.setDate(date.getDate() - (streakLength - 1))
  return date.toISOString()
}

const generateStreakDates = (
  startDateStr: string | null,
  endDateStr: string | null,
  streakLength: number
): Date[] => {
  if (!startDateStr) return []
  const startDate = parseISO(startDateStr)
  let endDate: Date
  if (endDateStr) {
    endDate = parseISO(endDateStr)
  } else {
    endDate = new Date(startDate)
    endDate.setDate(startDate.getDate() + streakLength - 1)
  }
  return eachDayOfInterval({ start: startDate, end: endDate })
}

const FireAnimation = ({ cornerClass }: { cornerClass: string }) => {
  const refs = useRef<(HTMLDivElement | null)[]>([])

  useLayoutEffect(() => {
    const ctrls: { cancel?: () => void }[] = []
    refs.current.forEach((el, i) => {
      if (!el) return
      const dx = (Math.random() - 0.5) * 14
      const dy = -(12 + Math.random() * 18)
      const dur = 0.75 + Math.random() * 0.55
      const del = Math.random() * 1.6 + i * 0.07
      const c = animate(
        el,
        {
          transform: ['translate(0px, 0px) scale(1)', `translate(${dx}px, ${dy}px) scale(0)`],
          opacity: [1, 0],
        },
        {
          duration: dur,
          delay: del,
          easing: 'ease-out',
          repeat: Infinity,
        }
      )
      ctrls.push(c as { cancel?: () => void })
    })
    return () => ctrls.forEach((c) => c.cancel?.())
  }, [])

  return (
    <div
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', cornerClass)}
      aria-hidden
    >
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-orange-500/25 to-transparent blur-sm" />
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          key={`fire-${i}`}
          ref={(n) => {
            refs.current[i] = n
          }}
          className="absolute bottom-1 h-1 w-1 rounded-full"
          style={{
            left: `${8 + (i * 9) % 84}%`,
            background: `radial-gradient(circle, rgb(255, ${120 + (i % 5) * 8}, 0), transparent 70%)`,
            opacity: 0,
            willChange: 'transform, opacity',
          }}
        />
      ))}
    </div>
  )
}

const CountingNumber = ({
  value,
  className,
}: {
  value: number
  className?: string
}) => {
  const [display, setDisplay] = useState(value)
  const prev = useRef(value)

  useEffect(() => {
    const from = prev.current
    prev.current = value
    return tweenNumber(from, value, 0.55, easeOutCubic, (v) => {
      setDisplay(Math.round(v))
    })
  }, [value])

  return (
    <span
      className={cn(
        'font-black tabular-nums tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-orange-300 to-orange-600 drop-shadow-[0_0_20px_rgba(251,146,60,0.35)]',
        className ?? 'text-4xl'
      )}
    >
      {display}
    </span>
  )
}

const StreakCard = ({
  onExpand,
  currentStreak,
  compact,
  compactFill,
}: {
  onExpand: () => void
  currentStreak: number
  compact?: boolean
  compactFill?: boolean
}) => {
  const cardRef = useRef<HTMLButtonElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const iconRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!cardRef.current) return
    animate(
      cardRef.current,
      { opacity: 1, transform: 'translateY(0) scale(1)' },
      { duration: 0.45, easing: [0.22, 1, 0.36, 1] }
    )
  }, [])

  useEffect(() => {
    if (currentStreak !== 0 || !glowRef.current) return
    const el = glowRef.current
    const c = animate(
      el,
      { opacity: [0.25, 0.85, 0.25], transform: ['scale(1)', 'scale(1.03)', 'scale(1)'] },
      { duration: 2.2, repeat: Infinity, easing: 'ease-in-out' }
    )
    return () => (c as { cancel?: () => void }).cancel?.()
  }, [currentStreak])

  useEffect(() => {
    if (!iconRef.current || currentStreak === 0) return
    const c = animate(
      iconRef.current,
      { transform: ['rotate(-6deg) scale(1)', 'rotate(6deg) scale(1.08)', 'rotate(-6deg) scale(1)'] },
      { duration: 2.5, repeat: Infinity, easing: 'ease-in-out' }
    )
    return () => (c as { cancel?: () => void }).cancel?.()
  }, [currentStreak])

  const isCold = currentStreak === 0
  const r = compact ? 'rounded-xl' : 'rounded-2xl'

  return (
    <button
      type="button"
      ref={cardRef}
      onClick={onExpand}
      className={cn(
        'group relative border text-left shadow-lg transition-shadow duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        compact
          ? compactFill
            ? 'h-[84px] w-full min-w-0 max-w-full'
            : 'h-[84px] w-[200px]'
          : 'h-[108px] w-[min(100%,220px)]',
        r,
        isCold
          ? 'border-red-500/40 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950'
          : 'border-orange-500/30 bg-gradient-to-br from-slate-950 via-slate-900 to-orange-950/40 hover:border-orange-400/50 hover:shadow-orange-500/20'
      )}
      style={{ opacity: 0, transform: 'translateY(12px) scale(0.96)', willChange: 'transform, opacity' }}
    >
      {!isCold && <FireAnimation cornerClass={r} />}
      {isCold && (
        <div
          ref={glowRef}
          className={cn('pointer-events-none absolute inset-0 ring-2 ring-red-500/50', r)}
          style={{ opacity: 0.35, willChange: 'opacity, transform' }}
        />
      )}
      <div className={cn('relative z-10 flex h-full items-center', compact ? 'gap-2 px-3' : 'gap-3 px-4')}>
        <div
          ref={iconRef}
          className={cn(
            'flex shrink-0 items-center justify-center rounded-lg',
            compact ? 'h-9 w-9' : 'h-12 w-12 rounded-xl',
            isCold ? 'bg-red-950/80 text-red-400' : 'bg-orange-500/20 text-orange-300'
          )}
          style={{ willChange: 'transform' }}
        >
          <Flame
            className={cn(
              compact ? 'h-5 w-5' : 'h-7 w-7',
              isCold ? '' : 'drop-shadow-[0_0_8px_rgba(251,146,60,0.8)]'
            )}
            strokeWidth={2.2}
          />
        </div>
        <div className="min-w-0 flex-1">
          <CountingNumber value={currentStreak} className={compact ? 'text-3xl' : undefined} />
          <p
            className={cn(
              'font-semibold uppercase tracking-wider',
              compact ? 'mt-0 text-[10px]' : 'mt-0.5 text-xs',
              isCold ? 'text-red-400/90' : 'text-orange-100/90'
            )}
          >
            {isCold ? 'Start streak' : 'Day streak'}
          </p>
          <p className="text-[9px] text-muted-foreground/80 leading-tight">Tap · calendar</p>
        </div>
      </div>
      <div
        className={cn(
          'pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-orange-400/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100',
          r
        )}
      />
    </button>
  )
}

const ExpandedView = ({
  onCollapse,
  highestStreak,
  currentStreak,
  currentStreakStartDate,
  presentDate,
}: {
  onCollapse: () => void
  highestStreak: number
  currentStreak: number
  currentStreakStartDate: string | null
  presentDate: string | null
}) => {
  const today = presentDate ? parseISO(presentDate) : new Date()
  const streakDates = generateStreakDates(
    currentStreakStartDate,
    presentDate,
    currentStreak
  )
  const calculatedEndDate =
    streakDates.length > 0 ? streakDates[streakDates.length - 1] : today

  const initialMonth = startOfMonth(calculatedEndDate)
  const [displayedMonth, setDisplayedMonth] = useState(initialMonth)

  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(displayedMonth),
    end: endOfMonth(displayedMonth),
  })
  const firstDayWeekday = getDay(startOfMonth(displayedMonth))
  const totalCells = firstDayWeekday + daysInMonth.length
  const remainingCells = 7 - (totalCells % 7 || 7)
  const calendarGrid = [
    ...Array(firstDayWeekday).fill(null),
    ...daysInMonth,
    ...Array(remainingCells).fill(null),
  ]

  const backdropRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (backdropRef.current) {
      animate(backdropRef.current, { opacity: 1 }, { duration: 0.22 })
    }
    if (panelRef.current) {
      animate(
        panelRef.current,
        { opacity: 1, transform: 'scale(1) translateY(0)' },
        { duration: 0.38, easing: [0.22, 1, 0.36, 1] }
      )
    }
    if (headerRef.current) {
      animate(headerRef.current, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.3, delay: 0.08 })
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCollapse()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onCollapse])

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 touch-manipulation">
      <div
        ref={backdropRef}
        role="presentation"
        className="absolute inset-0 bg-black/75 backdrop-blur-md"
        style={{ opacity: 0 }}
        onClick={onCollapse}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="streak-dialog-title"
        className="relative max-h-[min(90dvh,720px)] w-full max-w-[400px] overflow-y-auto overflow-x-hidden rounded-2xl border border-orange-500/25 bg-gradient-to-b from-slate-900/98 to-slate-950/98 p-5 shadow-[0_0_60px_rgba(234,88,12,0.2)] backdrop-blur-xl [scrollbar-gutter:stable]"
        style={{
          opacity: 0,
          transform: 'scale(0.94) translateY(16px)',
          willChange: 'transform, opacity',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-orange-500/20 blur-3xl"
          aria-hidden
        />
        <div ref={headerRef} className="relative mb-4 flex items-start justify-between gap-3" style={{ opacity: 0, transform: 'translateY(8px)', willChange: 'transform, opacity' }}>
          <div>
            <h2 id="streak-dialog-title" className="text-xl font-bold text-white">
              Streak history
            </h2>
            <p className="text-xs text-slate-400">Keep coming back to climb the calendar</p>
          </div>
          <button
            type="button"
            onClick={onCollapse}
            className="rounded-lg px-2 py-1 text-sm font-medium text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            Close
          </button>
        </div>

        <div className="relative mb-5 flex justify-end gap-6">
          <div className="text-right">
            <span className="text-3xl font-black tabular-nums text-transparent bg-clip-text bg-gradient-to-b from-amber-100 to-orange-500">
              {currentStreak}
            </span>
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Current</div>
          </div>
          <div className="text-right">
            <span className="text-3xl font-black tabular-nums text-transparent bg-clip-text bg-gradient-to-b from-amber-100 to-orange-500">
              {highestStreak}
            </span>
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Best</div>
          </div>
        </div>

        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setDisplayedMonth((p) => subMonths(p, 1))}
            className="rounded-lg px-2 py-1 text-lg font-bold text-white transition-colors hover:bg-white/10 hover:text-orange-300"
            aria-label="Previous month"
          >
            ◀
          </button>
          <h3 className="text-sm font-semibold text-white">{format(displayedMonth, 'MMMM yyyy')}</h3>
          <button
            type="button"
            onClick={() => setDisplayedMonth((p) => addMonths(p, 1))}
            className="rounded-lg px-2 py-1 text-lg font-bold text-white transition-colors hover:bg-white/10 hover:text-orange-300"
            aria-label="Next month"
          >
            ▶
          </button>
        </div>

        <div className="mb-1 grid grid-cols-7 gap-1">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center text-[10px] font-medium text-slate-500">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarGrid.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="aspect-square" />
            }
            const isStreakDay = streakDates.some((sd) => isSameDay(sd, day))
            const isToday = isSameDay(day, calculatedEndDate)
            return (
              <div
                key={format(day, 'yyyy-MM-dd')}
                className={`flex aspect-square items-center justify-center rounded-lg text-[11px] font-semibold transition-transform duration-200 hover:scale-110 ${
                  isStreakDay
                    ? 'bg-gradient-to-br from-orange-400 to-amber-600 text-white shadow-md shadow-orange-500/30'
                    : isToday
                      ? 'bg-slate-700/50 text-white ring-1 ring-orange-400/60'
                      : 'bg-slate-800/40 text-slate-500'
                }`}
              >
                {format(day, 'd')}
              </div>
            )
          })}
        </div>

        <StreakShareSection currentStreak={currentStreak} highestStreak={highestStreak} />

        {currentStreak === 0 && (
          <div className="mt-5 rounded-xl border border-red-500/30 bg-red-950/20 p-4 text-center">
            <p className="text-sm font-bold text-red-400">Streak reset</p>
            <p className="mt-1 text-xs text-slate-400">Play again today to start a fresh run on the calendar.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Streak({
  highestStreak = 0,
  currentStreak = 0,
  currentStreakStartDate = null,
  presentDate = null,
  useCurrentDate = true,
  compact = false,
  compactFill = false,
}: StreakProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const effectivePresentDate = presentDate ?? getCurrentUTC()

  const effectiveStartDate = (() => {
    if (currentStreak <= 0) return null
    if (currentStreakStartDate) return currentStreakStartDate
    if (useCurrentDate) {
      return calculateStreakStartDate(effectivePresentDate, currentStreak)
    }
    return null
  })()

  const onCollapse = useCallback(() => setIsExpanded(false), [])

  const modal =
    typeof document !== 'undefined' ? (
      createPortal(
        <Presence visible={isExpanded} exitDuration={0.22}>
          <ExpandedView
            onCollapse={onCollapse}
            highestStreak={highestStreak}
            currentStreak={currentStreak}
            currentStreakStartDate={effectiveStartDate}
            presentDate={effectivePresentDate}
          />
        </Presence>,
        document.body
      )
    ) : null

  return (
    <>
      <StreakCard
        compact={compact}
        compactFill={compactFill}
        onExpand={() => setIsExpanded(true)}
        currentStreak={currentStreak}
      />
      {modal}
    </>
  )
}
