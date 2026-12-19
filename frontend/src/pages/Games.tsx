import React, { useState, useRef, useEffect, type MouseEvent, type KeyboardEvent } from 'react'
import { animate } from '@/lib/motion'
import { useNavigate } from 'react-router-dom'
import { apiGet, apiPost } from '@/lib/api'
import {
  Users2, 
  Lock,
  Bot,
  Loader2,
  Gamepad2,
  Zap,
  Hash,
  ArrowRight,
  TriangleAlert,
  ShoppingCart,
} from 'lucide-react'
import { Input } from '@/components/ui/input'

// --- Local Imports ---
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import Streak, { useVisitStreak } from '@/components/Streak'
import { HomeSpotlightSlider } from '@/components/HomeSpotlightSlider'
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BACKEND_URL } from '@/constants'
import { getCurrentUser } from '@/firebase/firebase'
import { game, message } from '@/proto/generated'
import { useStarterStore } from '@/stores/starterStore'
import { navigateToStore, prefetchStorePage, STORE_ROUTE_READY } from '@/lib/storeNavigation'
import { unlockGameAudio } from '@/helpers/sfx'

// --- DATA CONSTANTS ---

interface GameCardProps {
  title: string
  description: string
  image: string
  apiSlug: string
  urlSlug: string
  alternativeTo?: string
  /** Set for the LCP image (first card) so the browser prioritizes loading it */
  priority?: boolean
}

const GAMES_DATA = [
  {
    title: 'Tycoon',
    alternativeTo: 'MONOPOLY',
    description: 'Property trading. Bankrupt opponents to win.',
    image: '/monopoly.webp',
    apiSlug: 'monopoly',
    urlSlug: 'tycoon',
  },
  {
    title: 'Ludo',
    description: 'Race your tokens from start to finish. A game of strategy and luck.',
    image: '/ludo.webp',
    apiSlug: 'ludo',
    urlSlug: 'ludo',
  },
  {
    title: 'Crazy 8s',
    alternativeTo: 'UNO',
    description: 'Match colors and numbers. Empty your hand first to win.',
    image: '/uno.webp',
    apiSlug: 'uno',
    urlSlug: 'crazy-8s',
  },
]

// How to Play rules for each game (3 simple points + image per rule)
// Images in /how-to-play/ — see public/how-to-play/README.md. Placeholder PNGs included; replace with your own.
const HOW_TO_PLAY_DATA: Record<string, { rules: { title: string; description: string; image: string }[] }> = {
  monopoly: {
    rules: [
      { title: "Roll & Move", description: "Roll the dice and move around the board. Land on unowned properties to buy them.", image: "/how-to-play/monopoly-1-roll-move.webp" },
      { title: "Buy & Collect", description: "Purchase properties, build houses and hotels, and collect rent when opponents land on your spaces.", image: "/how-to-play/monopoly-2-buy-collect.webp" },
      { title: "Bankrupt Opponents", description: "Be the last player standing with money. Drive your opponents into bankruptcy to win.", image: "/how-to-play/monopoly-3-bankrupt.webp" },
    ],
  },
  ludo: {
    rules: [
      { title: "Roll a Six", description: "Roll a six to get your tokens out of the starting area onto the board.", image: "/how-to-play/ludo-1-roll-six.webp" },
      { title: "Race Home", description: "Move your tokens around the board toward your colored home base. Capture opponents by landing on their token.", image: "/how-to-play/ludo-2-race-home.webp" },
      { title: "All Tokens In", description: "Get all four tokens safely into your home triangle first to win the game.", image: "/how-to-play/ludo-3-all-tokens-in.svg" },
    ],
  },
  uno: {
    rules: [
      { title: "Match & Play", description: "Match cards by color or number. Play one card from your hand each turn.", image: "/how-to-play/uno-1-match-play.webp" },
      { title: "Action Cards", description: "Use Skip, Reverse, Draw 2, and Wild cards to change the flow and challenge opponents.", image: "/how-to-play/uno-2-action-cards.webp" },
      { title: "Final call", description: "Empty your hand to win. Call \"Final call!\" when you have one card left or draw two.", image: "/how-to-play/uno-3-say-uno.svg" },
    ],
  },
}

// Tab value (URL slug) -> HOW_TO_PLAY_DATA key (API slug)
const HOW_TO_PLAY_TAB_MAP: Record<string, keyof typeof HOW_TO_PLAY_DATA> = {
  tycoon: 'monopoly',
  ludo: 'ludo',
  'crazy-8s': 'uno',
}

// --- SUB-COMPONENTS ---

const SemanticBackground = () => {
  const [mouse, setMouse] = useState(() => ({
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
  }))

  const updateFromClient = (currentTarget: Element, clientX: number, clientY: number) => {
    const { left, top } = currentTarget.getBoundingClientRect()
    setMouse({ x: clientX - left, y: clientY - top })
  }

  const handleMouseMove = ({ currentTarget, clientX, clientY }: MouseEvent<HTMLDivElement>) => {
    updateFromClient(currentTarget, clientX, clientY)
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0]
    if (touch) updateFromClient(e.currentTarget, touch.clientX, touch.clientY)
  }

  return (
    <div
      className="fixed inset-0 z-0 bg-background overflow-hidden"
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,theme(colors.border)_1px,transparent_1px),linear-gradient(to_bottom,theme(colors.border)_1px,transparent_1px)] bg-[size:2rem_2rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20" />
      <div
        className="pointer-events-none absolute -inset-px"
        style={{
          background: `radial-gradient(650px circle at ${mouse.x}px ${mouse.y}px, var(--primary), transparent 80%)`,
          opacity: 0.15,
        }}
      />
    </div>
  )
}

const ModeOptionCard = ({
  icon: Icon,
  title,
  subtitle,
  onClick,
  delay,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  subtitle: string
  onClick: () => void
  delay: number
}) => {
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: 'translateY(0)' }, { delay, duration: 0.3 })
  }, [delay])
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className="relative flex md:flex-col flex-row items-center md:justify-center justify-start p-4 h-full w-full rounded-xl border border-border bg-card/50 hover:border-primary/50 hover:-translate-y-0.5 active:scale-[0.96] transition-all duration-200 group overflow-hidden gap-4 md:gap-0"
      style={{ opacity: 0, transform: 'translateY(10px)', willChange: 'transform, opacity' }}
    >
      <div className="p-3 md:p-4 rounded-full bg-secondary md:mb-4 group-hover:bg-primary/20 transition-colors duration-300 shrink-0">
        <Icon className="w-6 h-6 md:w-8 md:h-8 text-foreground group-hover:text-primary transition-colors duration-300" />
      </div>
      <div className="text-left md:text-center">
        <h4 className="font-bold text-base md:text-lg text-foreground">{title}</h4>
        <p className="text-xs text-muted-foreground leading-relaxed">{subtitle}</p>
      </div>
    </button>
  )
}

const MAX_BOTS = 3

const GameModeDialog = ({ apiSlug, urlSlug, displayName, children }: { apiSlug: string; urlSlug: string; displayName: string; children: React.ReactNode }) => {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const { setBotMode, setMaxPlayers } = useStarterStore()

  const handleOnline = async () => {
    setIsLoading(true)
    try {
      const user = await getCurrentUser()
      const token = await user?.getIdToken()
      setBotMode(false)
      const protoData = game.GameInfo.create({ gameType: apiSlug, maxPlayers: 4, isPrivate: false })
      const messageData = message.Message.create({ gameInfo: protoData })
      const encodedData = message.Message.encode(messageData).finish()
      const binaryBody = new Blob([new Uint8Array(encodedData)], { type: 'application/octet-stream' })
      const data = await apiPost<{ gameId: string }>(`${BACKEND_URL}/game/create`, binaryBody, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setIsOpen(false)
      navigate(`/start/${urlSlug}/${data.gameId}`)
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handlePrivate = async () => {
    setIsLoading(true)
    try {
      const user = await getCurrentUser()
      const token = await user?.getIdToken()
      setBotMode(false)
      const protoData = game.GameInfo.create({ gameType: apiSlug, maxPlayers: 4, isPrivate: true })
      const messageData = message.Message.create({ gameInfo: protoData })
      const encodedData = message.Message.encode(messageData).finish()
      const binaryBody = new Blob([new Uint8Array(encodedData)], { type: 'application/octet-stream' })
      const data = await apiPost<{ gameId: string }>(`${BACKEND_URL}/game/create`, binaryBody, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setIsOpen(false)
      navigate(`/start/${urlSlug}/${data.gameId}`)
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleBot = async () => {
    setIsLoading(true)
    try {
      const user = await getCurrentUser()
      const token = await user?.getIdToken()
      const maxPlayers = 1 + MAX_BOTS // 1 human + up to 3 bots
      setBotMode(true)
      setMaxPlayers(maxPlayers)
      const protoData = game.GameInfo.create({
        gameType: apiSlug,
        maxPlayers,
        isPrivate: true,
        isBotMode: true,
      })
      const messageData = message.Message.create({ gameInfo: protoData })
      const encodedData = message.Message.encode(messageData).finish()
      const binaryBody = new Blob([new Uint8Array(encodedData)], { type: 'application/octet-stream' })
      const data = await apiPost<{ gameId: string }>(`${BACKEND_URL}/game/create`, binaryBody, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setIsOpen(false)
      navigate(`/start/${urlSlug}/${data.gameId}`)
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="w-[90vw] md:w-full max-w-4xl border-border bg-background/95 backdrop-blur-xl shadow-2xl p-6 rounded-xl">
        <DialogHeader className="items-center text-center pb-6">
          <div className="p-3 rounded-full bg-secondary border border-border mb-4">
            <Gamepad2 className="w-6 h-6 text-primary" />
          </div>
          <DialogTitle className="text-2xl font-bold tracking-tight capitalize">Play {displayName}</DialogTitle>
          <DialogDescription>Select your preferred game mode</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-sm animate-pulse text-muted-foreground">Creating room...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <ModeOptionCard delay={0.1} icon={Users2} title="Online" subtitle="Global matchmaking" onClick={handleOnline} />
            <ModeOptionCard delay={0.2} icon={Lock} title="Private" subtitle="Invite friends" onClick={handlePrivate} />
            <ModeOptionCard delay={0.3} icon={Bot} title="Bot" subtitle="Play vs bots" onClick={handleBot} />
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

const GameCard3D = ({ title, description, image, apiSlug, urlSlug, alternativeTo }: GameCardProps) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const x = (e.clientX - left) / width - 0.5;
    const y = (e.clientY - top) / height - 0.5;
    setTilt({ x: x * 10, y: y * -10 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className="relative w-full h-[240px] perspective-1000 group cursor-pointer"
    >
      <div
        style={{
          transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
          transformStyle: 'preserve-3d',
          transition: 'transform 0.1s ease-out',
        }}
        className="relative w-full h-full rounded-2xl overflow-hidden border border-white/10 bg-black shadow-2xl"
      >
        {/* Background Image with Heavy Bottom Scrim for text visibility */}
        <div className="absolute inset-0">
          <img src={image} alt={title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
          {/* This gradient is CRITICAL for description visibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
        </div>

        {/* Content Stacking */}
        <div className="absolute inset-0 p-5 flex flex-col justify-end" style={{ transform: 'translateZ(30px)' }}>
          
          {/* The "Hook" - Clearly visible comparison */}
          {alternativeTo && (
            <div className="mb-2">
              <span className="bg-red-600 text-[10px] font-black text-white px-2 py-0.5 rounded-sm uppercase tracking-tighter">
                Alternative to {alternativeTo}
              </span>
            </div>
          )}

          <h3 className="text-2xl font-black text-white leading-none drop-shadow-md">
            {title}
          </h3>
          
          {/* High Visibility Description */}
          <p className="text-[13px] text-zinc-200 font-medium leading-snug mt-2 mb-4 line-clamp-2 drop-shadow">
            {description}
          </p>

          {/* Persistent Play Button */}
          <div className="flex items-center justify-between">
            <div className="px-2 py-1 rounded bg-white/10 backdrop-blur-md border border-white/10 text-[9px] font-bold text-zinc-300 uppercase tracking-widest">
              {urlSlug.split('-')[0]}
            </div>
            
            <GameModeDialog apiSlug={apiSlug} urlSlug={urlSlug} displayName={title}>
              <button className="flex items-center gap-2 bg-white text-black hover:bg-red-600 hover:text-white px-5 py-2 rounded-full font-black text-xs uppercase transition-all shadow-xl active:scale-95">
                <Zap className="w-3.5 h-3.5 fill-current" />
                PLAY NOW
              </button>
            </GameModeDialog>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- HOW TO PLAY SECTION ---

const HowToPlaySection = () => {
  const headingRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)
  const tabsRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const el = entry.target as HTMLElement
          if (el === headingRef.current) {
            animate(el, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.4 })
            lineRef.current && animate(lineRef.current, { transform: 'scaleX(1)' }, { duration: 0.3 })
          } else if (el === tabsRef.current) {
            animate(el, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.5 })
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    )
    headingRef.current && observer.observe(headingRef.current)
    tabsRef.current && observer.observe(tabsRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="relative w-full py-12 md:py-20 overflow-hidden">
      <div className="w-full max-w-5xl mx-auto px-4">
        <div ref={headingRef} className="text-center mb-8 md:mb-12" style={{ opacity: 0, transform: 'translateY(20px)', willChange: 'transform, opacity' }}>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
            How to <span className="text-primary">Play</span>
          </h2>
          <p className="text-muted-foreground text-sm md:text-base max-w-md mx-auto">
            Quick rules for each game. Pick a tab and get started.
          </p>
          <div ref={lineRef} className="h-1 w-16 bg-primary mx-auto rounded-full mt-4" style={{ transform: 'scaleX(0)', transformOrigin: 'center', willChange: 'transform' }} />
        </div>

        <div
          ref={tabsRef}
          className="rounded-2xl border border-border bg-card/50 shadow-xl overflow-hidden backdrop-blur-sm"
          style={{ opacity: 0, transform: 'translateY(24px)', willChange: 'transform, opacity' }}
        >
          <Tabs defaultValue="tycoon" className="w-full">
            <div className="border-b border-border bg-muted/30 px-2 md:px-4 pt-2">
              <TabsList className="w-full h-auto flex flex-wrap justify-center gap-1 md:gap-2 bg-transparent p-0">
                <TabsTrigger
                  value="tycoon"
                  className="flex-1 min-w-[100px] md:min-w-[120px] py-3 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md font-semibold flex items-center justify-center"
                >
                  <img src="/monopoly.webp" alt="" width="20" height="20" decoding="async" className="w-5 h-5 mr-2 rounded object-cover shrink-0" />
                  Tycoon
                </TabsTrigger>
                <TabsTrigger
                  value="ludo"
                  className="flex-1 min-w-[100px] md:min-w-[120px] py-3 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md font-semibold flex items-center justify-center"
                >
                  <img src="/ludo.webp" alt="" width="20" height="20" decoding="async" className="w-5 h-5 mr-2 rounded object-cover shrink-0" />
                  Ludo
                </TabsTrigger>
                <TabsTrigger
                  value="crazy-8s"
                  className="flex-1 min-w-[100px] md:min-w-[120px] py-3 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md font-semibold flex items-center justify-center"
                >
                  <img src="/uno.webp" alt="" width="20" height="20" decoding="async" className="w-5 h-5 mr-2 rounded object-cover shrink-0" />
                  Crazy 8s
                </TabsTrigger>
              </TabsList>
            </div>

            {(['tycoon', 'ludo', 'crazy-8s'] as const).map((tabSlug) => (
              <TabsContent key={tabSlug} value={tabSlug} className="m-0 p-6 md:p-8 focus-visible:outline-none">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                  {HOW_TO_PLAY_DATA[HOW_TO_PLAY_TAB_MAP[tabSlug]].rules.map((rule, idx) => {
                    const isSvg = rule.image.endsWith('.svg')
                    return <RuleCard key={idx} idx={idx} rule={rule} isSvg={isSvg} />
                  })}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </section>
  )
}

function RuleCard({ idx, rule, isSvg }: { idx: number; rule: { title: string; description: string; image: string }; isSvg: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ref.current) return
    animate(ref.current, { opacity: 1, transform: 'translateY(0)' }, { delay: idx * 0.1, duration: 0.4 })
  }, [idx])
  return (
    <div ref={ref} className="group flex flex-col" style={{ opacity: 0, transform: 'translateY(16px)', willChange: 'transform, opacity' }}>
      <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-border bg-muted/80 mb-4 shadow-lg ring-1 ring-black/5 group-hover:shadow-xl group-hover:ring-primary/20 transition-all duration-300">
        <img src={rule.image} alt={rule.title} loading="lazy" decoding="async" width="800" height="600" className={`w-full h-full group-hover:scale-[1.03] transition-transform duration-500 ${isSvg ? 'object-contain p-3' : 'object-cover'}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground text-sm font-bold shadow-md">{idx + 1}</span>
          <span className="text-[10px] uppercase tracking-wider font-semibold text-white/95 drop-shadow-sm">Step {idx + 1}</span>
        </div>
      </div>
      <h3 className="font-bold text-lg text-foreground mb-2">{rule.title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{rule.description}</p>
    </div>
  )
}

// --- GAME CODE JOINER ---

// Backend gameType -> URL slug for navigation
const SLUG_MAP: Record<string, string> = {
  monopoly: 'tycoon',
  ludo: 'ludo',
  uno: 'crazy-8s',
}

const GameCodeJoiner = () => {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const handleJoin = async () => {
    unlockGameAudio()
    const trimmed = code.trim()
    if (!trimmed) return
    setStatus('loading')
    setErrorMsg('')
    try {
      const user = await getCurrentUser()
      const token = await user?.getIdToken()
      const data = await apiGet<{ error?: string; gameType?: string }>(`${BACKEND_URL}/check/${trimmed}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (data?.error) {
        setErrorMsg('Game not found. Check the code and try again.')
        setStatus('error')
        return
      }
      const slug = (data.gameType && SLUG_MAP[data.gameType]) ? SLUG_MAP[data.gameType] : 'ludo'
      navigate(`/start/${slug}/${trimmed}`)
    } catch {
      setErrorMsg('Game not found. Check the code and try again.')
      setStatus('error')
    }
  }

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleJoin()
  }

  const wrapRef = useRef<HTMLDivElement>(null)
  const errRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (wrapRef.current) animate(wrapRef.current, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.4, delay: 0.1 })
  }, [])
  useEffect(() => {
    if (status === 'error' && errRef.current) animate(errRef.current, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.2 })
  }, [status])

  return (
    <div ref={wrapRef} className="w-full max-w-xl mx-auto mb-8 px-4" style={{ opacity: 0, transform: 'translateY(16px)', willChange: 'transform, opacity' }}>
      <div className="relative group">
        {/* Glow ring on focus */}
        <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-primary/60 via-primary/30 to-primary/60 opacity-0 group-focus-within:opacity-100 blur-sm transition-opacity duration-300 pointer-events-none" />

        <div className="relative flex items-center rounded-2xl border-2 border-border bg-card shadow-lg group-focus-within:border-primary/60 transition-colors duration-300 overflow-hidden">
          {/* Icon */}
          <div className="pl-4 pr-2 shrink-0">
            <Hash className="w-4 h-4 text-primary" />
          </div>

          {/* Input */}
          <Input
            value={code}
            onChange={e => { setCode(e.target.value); setStatus('idle'); setErrorMsg('') }}
            onKeyDown={handleKey}
            placeholder="Paste a friend's game code here..."
            maxLength={20}
            className="flex-1 h-12 border-0 bg-transparent text-sm font-mono font-bold tracking-widest text-foreground placeholder:text-muted-foreground/60 placeholder:font-sans placeholder:tracking-normal placeholder:text-sm placeholder:font-normal focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none"
          />

          {/* Join button */}
          <button
            onClick={handleJoin}
            disabled={status === 'loading' || !code.trim()}
            className="flex items-center gap-2 px-5 h-12 shrink-0 text-sm font-bold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 group/btn"
          >
            {status === 'loading'
              ? <Loader2 className="w-4 h-4 animate-spin" />
              : <><span>Join</span><ArrowRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" /></>}
          </button>
        </div>

        {status === 'error' && (
          <div ref={errRef} className="flex items-center gap-2 mt-2 px-1 text-xs text-destructive" style={{ opacity: 0, transform: 'translateY(-4px)', willChange: 'transform, opacity' }}>
            <TriangleAlert className="w-3.5 h-3.5 shrink-0" />
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  )
}

// --- MAIN PAGE ---

export default function Games() {
  const navigate = useNavigate()
  const visitStreak = useVisitStreak()
  const [storeNavBusy, setStoreNavBusy] = useState(false)

  useEffect(() => {
    prefetchStorePage()
  }, [])

  useEffect(() => {
    const onReady = () => setStoreNavBusy(false)
    window.addEventListener(STORE_ROUTE_READY, onReady)
    return () => window.removeEventListener(STORE_ROUTE_READY, onReady)
  }, [])

  const handleOpenBoardCreator = () => {
    navigate('/my-boards')
  }

  const handleGoToStore = () => {
    if (!navigateToStore()) return
    setStoreNavBusy(true)
  }

  return (
    <div className="relative min-h-screen w-full flex flex-col font-sans bg-background text-foreground selection:bg-primary/20 overflow-x-hidden">
      
      <SemanticBackground />

      <div className="relative z-10 flex flex-col min-h-screen w-full">
        <div className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border">
          <Navbar />
        </div>

        <main className="flex-1 w-full px-4 py-8 flex flex-col items-center">

          <HomeSpotlightSlider
            className="mb-6 w-full max-w-6xl"
            streak={
              <Streak
                compact
                compactFill
                highestStreak={visitStreak.highestStreak}
                currentStreak={visitStreak.currentStreak}
                currentStreakStartDate={visitStreak.currentStreakStartDate}
                presentDate={visitStreak.presentDate}
                useCurrentDate={false}
              />
            }
            myBoards={
              <button
                type="button"
                onClick={handleOpenBoardCreator}
                className="group relative flex h-[84px] w-full max-w-full shrink-0 items-center gap-2.5 overflow-hidden rounded-xl border border-primary/30 bg-gradient-to-br from-primary/[0.12] via-card/50 to-transparent px-3 text-left shadow-md shadow-primary/5 backdrop-blur-sm transition-all duration-200 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 active:scale-[0.98] touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background md:h-[84px] md:w-[220px] md:max-w-[min(100%,260px)]"
              >
                <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_0%_0%,rgba(244,63,94,0.12),transparent_55%)] opacity-80 transition-opacity group-hover:opacity-100" />
                <div className="relative h-12 w-[52px] shrink-0 overflow-hidden rounded-lg border border-border/50 shadow-sm ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-[1.03]">
                  <img
                    src="/custom_board_banner.webp"
                    alt=""
                    width="400"
                    height="235"
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="relative min-w-0 flex-1">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-primary">Custom</p>
                  <p className="truncate text-sm font-bold text-foreground transition-colors group-hover:text-primary">
                    My boards
                  </p>
                  <p className="truncate text-[10px] leading-tight text-muted-foreground">Maps & themes</p>
                </div>
                <ArrowRight className="relative h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" strokeWidth={2.5} />
              </button>
            }
            storeOffer={
              <button
                type="button"
                onClick={handleGoToStore}
                onMouseEnter={prefetchStorePage}
                disabled={storeNavBusy}
                aria-busy={storeNavBusy}
                className="group relative flex w-full min-w-0 max-w-full shrink-0 items-center gap-2.5 rounded-2xl border border-amber-400/40 bg-[#1a120b] px-3 py-3 text-left shadow-[0_0_25px_-5px_rgba(251,191,36,0.15)] transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400/80 hover:shadow-[0_0_40px_-5px_rgba(251,191,36,0.3)] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background enabled:cursor-pointer disabled:pointer-events-none disabled:opacity-85 md:gap-5 md:px-5 md:py-5 md:w-[min(100%,420px)]"
              >
                {/* Clip only the decorative layers so icon glow / borders aren’t shaved by overflow-hidden */}
                <div
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
                  aria-hidden
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-orange-600/10 opacity-100 transition-opacity duration-300 group-hover:opacity-80" />
                  <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-100/10 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
                </div>

                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-amber-300/50 bg-gradient-to-br from-amber-400/20 to-orange-600/30 p-1.5 shadow-[0_0_12px_rgba(251,191,36,0.25)] transition-transform duration-300 group-hover:scale-105 md:h-16 md:w-16 md:rounded-xl md:p-2 md:shadow-[0_0_15px_rgba(251,191,36,0.3)] md:group-hover:scale-110">
                  <ShoppingCart className="h-[18px] w-[18px] text-amber-300 md:h-7 md:w-7" strokeWidth={2.5} />
                </div>

                <div className="relative min-w-0 flex-1 py-0.5 md:space-y-1">
                  {/* Mobile: two short lines, no cramped horizontal cram */}
                  <div className="flex flex-col gap-1 md:hidden">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[10px] font-black uppercase tracking-wider text-amber-400">
                        Ultimate bundle
                      </p>
                      <span className="inline-flex shrink-0 animate-pulse items-center gap-0.5 rounded-full bg-red-500/20 px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-wide text-red-400">
                        <span className="h-1 w-1 rounded-full bg-red-500" />
                        Ending
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-black tabular-nums leading-none text-amber-300">
                        $24.99
                      </span>
                      <span className="text-[10px] font-bold text-white/35 line-through">$99</span>
                      <span className="truncate text-[10px] text-white/50">Full catalog unlock</span>
                    </div>
                  </div>

                  {/* Desktop / sm+ : full marketing copy */}
                  <div className="hidden md:block">
                    <div className="flex items-center gap-2">
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-400 drop-shadow-sm">
                        Ultimate Bundle
                      </p>
                      <span className="flex animate-pulse items-center gap-1 rounded-full bg-red-500/20 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-red-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500" /> Ending
                      </span>
                    </div>
                    <h3 className="mt-1 line-clamp-2 text-[13px] font-black leading-tight text-white sm:text-[15px]">
                      {'Unlock '}
                      <span className="bg-gradient-to-r from-amber-200 to-amber-500 bg-clip-text text-transparent">
                        Everything
                      </span>
                      {' for '}
                      <span className="ml-1.5 text-[11px] font-bold text-white/40 line-through sm:text-xs">$99</span>
                      <span className="ml-1 text-lg text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)] sm:text-xl">$24.99</span>
                    </h3>
                    <p className="mt-1 line-clamp-1 text-[11px] font-medium text-amber-100/50 sm:text-xs">
                      Themes, skins, and perks. One single checkout.
                    </p>
                  </div>
                </div>
            
                <div className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-amber-400 transition-colors duration-300 group-hover:bg-amber-400 group-hover:text-black md:h-8 md:w-8">
                  {storeNavBusy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin md:h-4 md:w-4" aria-hidden />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 md:h-4 md:w-4" strokeWidth={3} />
                  )}
                </div>
              </button>
            }
          />

          {/* 1. Game Code Joiner */}
          <GameCodeJoiner />

          {/* 2. Games Grid — horizontal on mobile, portrait cards on desktop */}
          <div className="w-full max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 perspective-1000 mb-8 md:mb-12">
            {GAMES_DATA.map((game, index) => (
               <GameCard3D key={game.urlSlug} {...game} priority={index <= 1} />
            ))}
          </div>

          {/* 4. How to Play Section */}
          <HowToPlaySection />

        </main>

        <Footer />
      </div>
    </div>
  )
}