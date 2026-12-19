import { ForgotToSayUnoRequest, SayUnoRequest, UnoColorSender, UnoDrawCardSender, UnoEndTurnSender } from '@/gameHandlers/unoHandler'
import { useIsMobile } from '@/hooks/useIsMobile'
import useGameStore from '@/stores/gameStore'
import { useStarterStore } from '@/stores/starterStore'
import type { OtherPlayer } from '@/stores/unoStore'
import { useUnoStore } from '@/stores/unoStore'
import { useUserStore } from '@/stores/userStore'
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import WinModal from '../WinModal'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '../ui/alert-dialog'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'
import { Button } from '../ui/button'
import CustomDragLayer from './board-components/uno/CustomDragLayer'
import DiscardPile from './board-components/uno/discardPile'
import DragBackdrop from './board-components/uno/DragBackdrop'
import DrawPile from './board-components/uno/drawPile'
import FlyingCard from './board-components/uno/FlyingCard'
import type { UnoCardProps } from './board-components/uno/unoCard'
import UnoHand from './board-components/uno/unoHand'
import UnoHandReverse from './board-components/uno/unoHandReverse'
import type { ThemeName } from './board-components/uno/themes/front'
import { availableThemes } from './board-components/uno/themes/front'
import { checkAggregateCard } from '@/helpers/cardParser'
import HugeiconsWorkoutKicking from '@/assets/Kick'
import UnoKickPanel from './board-components/uno/UnoKickPanel'

function randomName() {
  const names = [
    'Hash',
    'Cactus',
    'Tomato',
    'Potato',
    'Carrot',
    'Onion',
    'Garlic',
    'Pepper',
    'Lettuce',
    'Cabbage',
  ]
  return names[Math.floor(Math.random() * names.length)]
}

const PlayerCardPlaceholder = memo(function PlayerCardPlaceholder({
  position,
  rotation,
  playerName,
  cardCount,
  isCurrentTurn,
  playerId,
  totalPlayerCount,
  theme = 'classic',
  hasUno = false,
}: {
  position: { x: string; y: string }
  rotation: number
  playerName?: string
  cardCount: number
  isCurrentTurn?: boolean
  playerId?: string
  totalPlayerCount: number
  theme?: ThemeName
  /** Whether this player has said UNO (used to show tooltip) */
  hasUno?: boolean
}) {
  // Scale down player elements when there are many players
  const scale = totalPlayerCount > 6 ? 0.75 : totalPlayerCount > 4 ? 0.85 : 0.95

  const namePill = (
    <div
      className={`
              flex items-center gap-2 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full border transition-all duration-300 shadow-lg backdrop-blur-md
              ${
                isCurrentTurn
                  ? 'bg-slate-800/90 border-amber-500/60 shadow-[0_0_15px_rgba(245,158,11,0.15)] scale-105'
                  : 'bg-slate-900/80 border-slate-700/50 text-slate-400'
              }
           `}
    >
      {/* Active Indicator Dot */}
      {isCurrentTurn && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
        </span>
      )}

      {/* Name */}
      <span
        className={`
                text-[10px] sm:text-xs font-bold whitespace-nowrap max-w-[60px] sm:max-w-[80px] md:max-w-[100px] overflow-hidden text-ellipsis
                ${isCurrentTurn ? 'text-amber-50' : 'text-slate-300'}
              `}
        title={playerName ?? randomName()}
      >
        {playerName ?? randomName()}
      </span>

      {/* Vertical Divider */}
      <div
        className={`h-3 w-[1px] ${isCurrentTurn ? 'bg-amber-500/30' : 'bg-slate-700'}`}
      ></div>

      {/* Count */}
      <span
        className={`
                text-[10px] sm:text-xs font-mono font-bold
                ${isCurrentTurn ? 'text-amber-400' : 'text-slate-500'}
              `}
      >
        {cardCount}
      </span>
    </div>
  )

  return (
    <div
      id={`player-hand-${playerId}`}
      className="absolute"
      style={{
        left: position.x,
        top: position.y,
        transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`,
        transformOrigin: 'center center',
      }}
    >
      <div className="flex flex-row items-center gap-2 sm:gap-3">
        {/* Card Hand — theme shows which deck/theme this opponent is using */}
        <div className="scale-90 sm:scale-95 md:scale-100">
          <UnoHandReverse handLength={cardCount} theme={theme} />
        </div>

        {/* Player Info - positioned to the side */}
        <div
          className="flex flex-col items-center"
          style={{
            transform: `rotate(${-rotation}deg)`,
          }}
        >
          {/* Name & Count Pill, optionally wrapped with UNO tooltip */}
          {hasUno ? (
            <Tooltip>
              <TooltipTrigger asChild>
                {namePill}
              </TooltipTrigger>
              <TooltipContent side="top">
                Final call!!!!!!
              </TooltipContent>
            </Tooltip>
          ) : (
            namePill
          )}
        </div>
      </div>
    </div>
  )
})

const PlayersAroundTable = memo(function PlayersAroundTable({
  playerCount,
  currentPlayerUid,
  players,
}: {
  playerCount: number
  currentPlayerUid: string | null
  players: OtherPlayer[]
}) {
  const saidUnoPlayerIds = useUnoStore((s) => s.saidUnoPlayerIds)
  const baseRadius = 36
  const radiusMultiplier = Math.max(1, Math.sqrt(playerCount / 4))
  const radius = baseRadius * radiusMultiplier

  return (
    <>
      {players.map((player, i) => {
        const angle = (360 / playerCount) * (i + 1) + 180

        // Convert polar to cartesian coordinates (centered at 50%, 50%)
        const x = 50 + radius * Math.sin((angle * Math.PI) / 180)
        const y = 50 - radius * Math.cos((angle * Math.PI) / 180)

        // Calculate rotation so the hand faces toward the center
        const rotation = angle

        const isCurrentTurn = currentPlayerUid ? player?.playerId === currentPlayerUid : false
        const hasUno = saidUnoPlayerIds.includes(player.playerId)

        // Each opponent shows their actual deck theme on card backs (from backend); fallback to index if deck missing
        const theme = (player as { deck?: string }).deck
          ? ((player as { deck: string }).deck as ThemeName)
          : (availableThemes[i % availableThemes.length] as ThemeName)

        return (
          <PlayerCardPlaceholder
            key={player.playerId}
            position={{ x: `${x}%`, y: `${y}%` }}
            rotation={rotation}
            cardCount={player.handLength}
            totalPlayerCount={playerCount}
            playerName={useGameStore.getState().getPlayerFromUid(player.playerId).name}
            isCurrentTurn={isCurrentTurn}
            playerId={player.playerId}
            theme={theme}
            hasUno={hasUno}
          />
        )
      })}
    </>
  )
})

const CurrentUserHand = memo(function CurrentUserHand({
  selectedCard,
  onCardSelect,
  isMobile,
  isCurrentTurn,
  onOpenKickPanel,
}: {
  selectedCard: UnoCardProps | null
  onCardSelect: (card: UnoCardProps) => void
  isMobile: boolean
  isCurrentTurn: boolean
  onOpenKickPanel?: () => void
}) {
  const hand = useUnoStore((s) => s.hand)
  const noopDrop = useCallback(() => {}, [])

  const aggregate = useUnoStore((s) => s.aggregate)
  const setHandLength = useUnoStore((s) => s.setHandLength)
  const setDidPlay = useUnoStore((s) => s.setDidPlay)
  const lengthRef = useRef<HTMLDivElement>(null)
  const userId = useUserStore((s) => s.user?.id)
  const players = useGameStore((s) => s.players)
  const fallbackDeck = useStarterStore((s) => s.deck)
  const myDeck =
    players.find((p) => p.uid === userId)?.deck || fallbackDeck || 'classic'

  useEffect(() => {
    const el = lengthRef.current
    if (el) {
      setHandLength(el.clientWidth)

      const resizeObserver = new ResizeObserver(() => {
        if (el) {
          setHandLength(el.clientWidth)
        }
      })

      resizeObserver.observe(el)
      return () => resizeObserver.disconnect()
    }
  }, [setHandLength])

  return (
    <div className="w-full flex flex-col items-center justify-center pt-2 pb-[max(1.75rem,env(safe-area-inset-bottom))] sm:pb-8 z-10">
      <div
        className={`w-full max-w-[95vw] sm:max-w-[450px] md:max-w-[550px] lg:max-w-[600px] min-h-[100px] sm:min-h-[120px] md:min-h-[140px] flex flex-col items-center justify-center px-1 sm:px-2 transition-all duration-500 ${
          isCurrentTurn
            ? 'bg-gradient-to-t from-amber-900/10 via-transparent to-transparent rounded-t-3xl border-t border-amber-500/20 shadow-[0_-8px_24px_rgba(245,158,11,0.08)]'
            : ''
        }`}
        ref={lengthRef}
        id="my-hand"
      >
        {/* Current Turn Indicator */}
        {isCurrentTurn && (
          <div className="mb-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="bg-amber-500/10 border border-amber-500/20 backdrop-blur-sm px-6 py-1.5 rounded-full shadow-lg">
              <span className="text-amber-400 font-bold text-sm tracking-wider uppercase flex items-center gap-2">
                Your Turn
              </span>
            </div>
          </div>
        )}

        <UnoHand
          hand={hand}
          onDrop={noopDrop}
          isMobile={isMobile}
          selectedCard={selectedCard}
          onCardSelect={onCardSelect}
          theme={myDeck as ThemeName}
        />
        <div className="flex flex-col gap-y-3 sm:gap-y-4 justify-center px-3 mt-2 sm:mt-3 md:mt-4">
          <div className="flex flex-wrap justify-center items-center gap-x-2 sm:gap-x-3 gap-y-2">
            <Button
              disabled={useUserStore.getState().user.id != useGameStore.getState().currentPlayerUid}
              onClick={() => {
                if (useUserStore.getState().user.id == useGameStore.getState().currentPlayerUid) {
                  setDidPlay(false)
                  UnoEndTurnSender()
                } else {
                  toast.error('Not your turn')
                }
              }}
              className="text-xs sm:text-sm md:text-base px-3 sm:px-4 md:px-6"
            >
              End Turn
            </Button>
            <Button
              variant={'secondary'}
              disabled={useUserStore.getState().user.id != useGameStore.getState().currentPlayerUid}
              onClick={() => {
                if (useUserStore.getState().user.id == useGameStore.getState().currentPlayerUid) {
                  UnoDrawCardSender()
                } else {
                  toast.error('Not your turn')
                }
              }}
            >
              Draw Card {aggregate >= 2 ? '( + ' + aggregate + ' )' : '( +1 )'}
            </Button>
            {onOpenKickPanel && (
              <>
                <div className="w-4 sm:w-8 shrink-0" aria-hidden />
                <Button
                  variant={'secondary'}
                  onClick={onOpenKickPanel}
                  className="text-xs sm:text-sm md:text-base px-3 sm:px-4 md:px-6"
                >
                  <HugeiconsWorkoutKicking className="mr-2 h-4 w-4 sm:h-4 sm:w-4" />
                  Vote Kick
                </Button>
              </>
            )}
          </div>
          <div className="flex flex-wrap justify-center items-center gap-x-2 sm:gap-x-3 gap-y-2">
            <Button
              disabled={hand.length > 2}
              onClick={() => {
                SayUnoRequest()
                toast.success('Final call!')
              }}
            >
              Final call
            </Button>
            <Button onClick={() => ForgotToSayUnoRequest()}>
              Forgot final call!
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
})

function DirectionArrows({
  clockWise,
  currentColor,
  tableSize,
}: {
  clockWise: boolean
  currentColor: string | null
  tableSize: number
}) {
  // Map UNO colors to hex
  const colorMap: Record<string, string> = {
    red: '#ef4444',
    blue: '#3b82f6',
    green: '#22c55e',
    yellow: '#eab308',
  }

  const arrowColor = currentColor ? colorMap[currentColor] || '#a1a1aa' : '#a1a1aa'

  // Dimensions - close to table edge
  const radius = tableSize / 2 + 18
  const svgSize = tableSize + 80
  const cx = svgSize / 2
  const cy = svgSize / 2

  // Shorter arcs - about 72 degrees each
  const arcSpan = Math.PI / 2.5
  
  // Top-left arc (centered around -135 degrees / -3π/4)
  const topLeftCenter = -Math.PI * 3 / 4
  const topLeftStartAngle = topLeftCenter - arcSpan / 2
  const topLeftEndAngle = topLeftCenter + arcSpan / 2
  
  // Bottom-right arc (centered around 45 degrees / π/4)
  const bottomRightCenter = Math.PI / 4
  const bottomRightStartAngle = bottomRightCenter - arcSpan / 2
  const bottomRightEndAngle = bottomRightCenter + arcSpan / 2

  // Helper to get point on circle
  const getPoint = (angle: number, r: number = radius) => ({
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  })

  // Create curved tapered arc that follows the circle
  const createSwooshPath = (startAngle: number, endAngle: number, isClockwise: boolean) => {
    const thickness = 8 // Max thickness at tail
    
    // Direction
    const fromAngle = isClockwise ? startAngle : endAngle
    const toAngle = isClockwise ? endAngle : startAngle
    const sweepFlag = isClockwise ? 1 : 0

    // Outer arc (tail is thick, tip is thin)
    const outerStart = getPoint(fromAngle, radius + thickness)
    const outerEnd = getPoint(toAngle, radius + 1)
    
    // Inner arc (tail is thick, tip meets outer)
    const innerStart = getPoint(fromAngle, radius - thickness)
    const innerEnd = getPoint(toAngle, radius - 1)

    // Create path with actual arc curves
    return `
      M ${outerStart.x} ${outerStart.y}
      A ${radius + thickness} ${radius + thickness} 0 0 ${sweepFlag} ${outerEnd.x} ${outerEnd.y}
      L ${innerEnd.x} ${innerEnd.y}
      A ${radius - thickness} ${radius - thickness} 0 0 ${1 - sweepFlag} ${innerStart.x} ${innerStart.y}
      Z
    `
  }

  // Arrowhead positions and rotations
  const topLeftTipAngle = clockWise ? topLeftEndAngle : topLeftStartAngle
  const bottomRightTipAngle = clockWise ? bottomRightEndAngle : bottomRightStartAngle
  const topLeftRotation = (topLeftTipAngle * 180 / Math.PI) + (clockWise ? 90 : -90)
  const bottomRightRotation = (bottomRightTipAngle * 180 / Math.PI) + (clockWise ? 90 : -90)

  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible">
      <svg
        width={svgSize}
        height={svgSize}
        viewBox={`0 0 ${svgSize} ${svgSize}`}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        <defs>
          {/* Gradient for top-left swoosh */}
          <linearGradient id="topLeftGradient" gradientUnits="userSpaceOnUse"
            x1={getPoint(clockWise ? topLeftStartAngle : topLeftEndAngle).x}
            y1={getPoint(clockWise ? topLeftStartAngle : topLeftEndAngle).y}
            x2={getPoint(clockWise ? topLeftEndAngle : topLeftStartAngle).x}
            y2={getPoint(clockWise ? topLeftEndAngle : topLeftStartAngle).y}
          >
            <stop offset="0%" stopColor={arrowColor} stopOpacity="0.15" />
            <stop offset="100%" stopColor={arrowColor} stopOpacity="0.9" />
          </linearGradient>

          {/* Gradient for bottom-right swoosh */}
          <linearGradient id="bottomRightGradient" gradientUnits="userSpaceOnUse"
            x1={getPoint(clockWise ? bottomRightStartAngle : bottomRightEndAngle).x}
            y1={getPoint(clockWise ? bottomRightStartAngle : bottomRightEndAngle).y}
            x2={getPoint(clockWise ? bottomRightEndAngle : bottomRightStartAngle).x}
            y2={getPoint(clockWise ? bottomRightEndAngle : bottomRightStartAngle).y}
          >
            <stop offset="0%" stopColor={arrowColor} stopOpacity="0.15" />
            <stop offset="100%" stopColor={arrowColor} stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Top-left swoosh */}
        <path
          d={createSwooshPath(topLeftStartAngle, topLeftEndAngle, clockWise)}
          fill="url(#topLeftGradient)"
          className="transition-all duration-300"
        />

        {/* Top-left arrowhead */}
        <g transform={`translate(${getPoint(topLeftTipAngle).x}, ${getPoint(topLeftTipAngle).y}) rotate(${topLeftRotation})`}>
          <path
            d="M -6 -8 L 10 0 L -6 8 Z"
            fill={arrowColor}
            className="transition-colors duration-300"
            style={{ opacity: 0.95 }}
          />
        </g>

        {/* Bottom-right swoosh */}
        <path
          d={createSwooshPath(bottomRightStartAngle, bottomRightEndAngle, clockWise)}
          fill="url(#bottomRightGradient)"
          className="transition-all duration-300"
        />

        {/* Bottom-right arrowhead */}
        <g transform={`translate(${getPoint(bottomRightTipAngle).x}, ${getPoint(bottomRightTipAngle).y}) rotate(${bottomRightRotation})`}>
          <path
            d="M -6 -8 L 10 0 L -6 8 Z"
            fill={arrowColor}
            className="transition-colors duration-300"
            style={{ opacity: 0.95 }}
          />
        </g>
      </svg>
    </div>
  )
}

/** Resolve deck theme for a player (client-side only; after refresh we may not have deck, then use classic). */
function getDeckThemeForPlayer(
  playerId: string,
  otherPlayers: OtherPlayer[],
  players: { uid: string; deck?: string }[],
  userId: string,
  fallbackDeck: string | null
): ThemeName {
  const fromOther = otherPlayers.find((p) => p.playerId === playerId)?.deck
  if (fromOther && availableThemes.includes(fromOther)) return fromOther as ThemeName
  const fromGame = players.find((p) => p.uid === playerId)?.deck
  if (fromGame && availableThemes.includes(fromGame)) return fromGame as ThemeName
  if (playerId === userId && fallbackDeck && availableThemes.includes(fallbackDeck))
    return fallbackDeck as ThemeName
  return 'classic'
}

function CenterPlaceholder() {
  const discardPile = useUnoStore((s) => s.discardPile)
  const playCard = useUnoStore((s) => s.playCard)
  const selectedCard = useUnoStore((s) => s.selectedCard)
  const topCardDeckThemeStored = useUnoStore((s) => s.topCardDeckTheme)
  const lastPlayedPlayer = useUnoStore((s) => s.lastPlayedPlayer)
  const otherPlayers = useUnoStore((s) => s.otherPlayers)
  const players = useGameStore((s) => s.players)
  const userId = useUserStore((s) => s.user?.id ?? '')
  const fallbackDeck = useStarterStore((s) => s.deck)
  const topCardTheme =
    discardPile.length > 0
      ? (topCardDeckThemeStored && availableThemes.includes(topCardDeckThemeStored)
          ? (topCardDeckThemeStored as ThemeName)
          : lastPlayedPlayer
            ? getDeckThemeForPlayer(lastPlayedPlayer, otherPlayers, players, userId, fallbackDeck)
            : undefined)
      : undefined
  return (
    <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center space-x-2 sm:space-x-2.5 md:space-x-3 scale-90 sm:scale-95 md:scale-100">
      <div id="draw-pile">
        <DrawPile cardsRemaining={30} />
      </div>
      <div id="discard-pile" className="w-[65px] sm:w-[70px] md:w-[80px] lg:w-[90px]">
        <DiscardPile
          pile={discardPile}
          onDrop={(card: UnoCardProps) => {
            return playCard(card)
          }}
          onTap={() => {
            if (selectedCard) {
              return playCard(selectedCard)
            }
            return false
          }}
          canTap={selectedCard !== null}
          topCardTheme={topCardTheme}
        />
      </div>
    </div>
  )
}

function ColorGrid({ onSelect }: { onSelect: () => void }) {
  const colors = ['red', 'blue', 'green', 'yellow']
  return (
    <>
      <div className="w-full max-w-[280px] sm:max-w-[320px] aspect-square justify-center items-center mx-auto grid grid-cols-2 grid-rows-2 gap-2 sm:gap-3 p-2">
        {colors.map((color) => (
          <div
            key={color}
            onClick={() => {
              UnoColorSender(color)
              onSelect()
            }}
            className={`w-full border-2 border-slate-600 h-full bg-${color}-600 rounded-lg cursor-pointer hover:scale-105 hover:border-white transition-all duration-200 active:scale-95`}
          ></div>
        ))}
      </div>
    </>
  )
}

export default function UnoBoard() {
  // ─── GRANULAR STORE SELECTORS ──────────────────────────────
  // Replaced useUnoStore() / useUserStore() / useGameStore()
  // which subscribed to EVERYTHING and caused re-renders on every mutation.
  // ───────────────────────────────────────────────────────────
  const players = useGameStore((state) => state.players)
  const playerCount = players.length
  const currentPlayerUid = useGameStore((state) => state.currentPlayerUid)
  const userId = useUserStore((state) => state.user.id)

  const realPlayerCount = useMemo(
    () =>
      players.filter(
        (p) =>
          p.isOnline !== false &&
          !p.isBankrupt &&
          !p.isKicked &&
          !p.isBot
      ).length,
    [players]
  )

  const openColorGrid = useUnoStore((state) => state.openColorGrid)
  const lastDrawEvent = useUnoStore((state) => state.lastDrawEvent)
  const lastPlayedCardEvent = useUnoStore((state) => state.lastPlayedCardEvent)
  const errorWithdrawCardEvent = useUnoStore((state) => state.errorWithdrawCardEvent)
  const lastPileCard = useUnoStore((state) => state.lastPileCard)
  const lastPlayedPlayer = useUnoStore((state) => state.lastPlayedPlayer)
  const clockWise = useUnoStore((state) => state.clockWise)
  const currentColor = useUnoStore((state) => state.currentColor)
  const selectedCard = useUnoStore((state) => state.selectedCard)
  const otherPlayers = useUnoStore((state) => state.otherPlayers)
  const discardPile = useUnoStore((state) => state.discardPile)
  const showColorGrid = useUnoStore((state) => state.showColorGrid)
  const caughtPlayerName = useUnoStore((state) => state.caughtPlayerName)
  const isMobile = useIsMobile()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [kickOpen, setKickOpen] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)
  const [dialogTitle, setDialogTitle] = useState('Your Turn')
  const [dialogDescription, setDialogDescription] = useState("It's your turn to play")
  const openKickPanel = useCallback(() => setKickOpen(true), [])
  const handleCardSelect = useCallback((card: UnoCardProps) => {
    const currentSelectedCard = useUnoStore.getState().selectedCard
    if (currentSelectedCard && currentSelectedCard.id === card.id) {
      useUnoStore.getState().setSelectedCard(null)
    } else {
      useUnoStore.getState().setSelectedCard(card)
    }
  }, [])

  const tableContainerRef = useRef<HTMLDivElement>(null)
  const [tableSize, setTableSize] = useState(0)
  const [flyingCards, setFlyingCards] = useState<
    {
      id: number
      start: { x: number; y: number }
      end: { x: number; y: number }
      cardData?: UnoCardProps
      cardId?: string
      targetScale?: number
      /** When true, onComplete also clears lastPlayedCardEvent (opponent/bot play animation) */
      isPlayAnimation?: boolean
      /** When set, onComplete calls revertPlayAndClearPending and clears errorWithdrawCardEvent */
      errorWithdrawCard?: UnoCardProps
      /** Deck theme for the card (e.g. play animation shows card in the player's theme) */
      theme?: ThemeName
    }[]
  >([])

  // Effect for Card Draw Animation
  const lastOtherDrawAnimatedRef = useRef<number>(0)
  useEffect(() => {
    const lastDraw = lastDrawEvent
    if (lastDraw && lastDraw.timestamp > Date.now() - 1000) {
      const drawPileEl = document.getElementById('draw-pile')
      if (!drawPileEl) return

      const startRect = drawPileEl.getBoundingClientRect()
      const startPos = { x: startRect.left, y: startRect.top }

      // If it's me, I might have specific card IDs to animate to
      if (
        lastDraw.playerId === userId &&
        lastDraw.cardIds &&
        lastDraw.cardIds.length > 0
      ) {
        // We need to wait for the DOM to update with the new cards
        const checkAndAnimate = (attempts = 0) => {
          if (attempts > 10) return // Give up after ~500ms

          const newFlyingCards: typeof flyingCards = []
          let allFound = true

          lastDraw.cardIds!.forEach((cardId, index) => {
            // Check if we already animated this card (avoid dupes if effect runs twice)
            if (flyingCards.some((fc) => fc.cardId === cardId)) {
              return
            }

            let targetEl =
              document.getElementById(cardId) || document.getElementById(`card-container-${cardId}`)

            if (targetEl) {
              const endRect = targetEl.getBoundingClientRect()
              const endPos = {
                x: endRect.left + endRect.width / 2 - 35, // Adjust center
                y: endRect.top + endRect.height / 2 - 50,
              }

              newFlyingCards.push({
                id: Date.now() + index,
                start: startPos,
                end: endPos,
                cardData: useUnoStore.getState().hand.find((c) => c.id === cardId),
                cardId: cardId,
                targetScale: 1,
              })
            } else {
              allFound = false
            }
          })

          if (newFlyingCards.length > 0) {
            setFlyingCards((prev) => [...prev, ...newFlyingCards])
          }

          if (!allFound) {
            setTimeout(() => checkAndAnimate(attempts + 1), 50)
          }
        }

        checkAndAnimate()
      } else if (lastDraw.playerId !== userId) {
        // Animation for other players (including bots): defer so DOM is ready, then animate each drawn card with stagger
        if (lastDraw.timestamp <= lastOtherDrawAnimatedRef.current) return
        lastOtherDrawAnimatedRef.current = lastDraw.timestamp

        const cardCount = Math.max(1, lastDraw.cardIds?.length ?? lastDraw.noOfCardsDrawn ?? 1)
        const STAGGER_MS = 90

        const runOtherPlayerDraw = () => {
          const playerHandEl = document.getElementById(`player-hand-${lastDraw.playerId}`)
          if (!playerHandEl) return

          const endRect = playerHandEl.getBoundingClientRect()
          const baseEnd = {
            x: endRect.left + endRect.width / 2,
            y: endRect.top + endRect.height / 2,
          }

          for (let i = 0; i < cardCount; i++) {
            const offset = (i - (cardCount - 1) / 2) * 12
            const endPos = { x: baseEnd.x + offset, y: baseEnd.y }
            const id = lastDraw.timestamp * 1000 + i

            if (i === 0) {
              setFlyingCards((prev) => [
                ...prev,
                {
                  id,
                  start: startPos,
                  end: endPos,
                  targetScale: 0.5,
                },
              ])
            } else {
              const index = i
              const staggeredEndPos = { x: baseEnd.x + (index - (cardCount - 1) / 2) * 12, y: baseEnd.y }
              setTimeout(() => {
                setFlyingCards((prev) => [
                  ...prev,
                  {
                    id: lastDraw.timestamp * 1000 + index + 50000,
                    start: startPos,
                    end: staggeredEndPos,
                    targetScale: 0.5,
                  },
                ])
              }, index * STAGGER_MS)
            }
          }
        }

        requestAnimationFrame(() => {
          requestAnimationFrame(runOtherPlayerDraw)
        })
      }
    }
  }, [lastDrawEvent, userId])

  // Effect for Opponent/Bot Play Card Animation (card flies from their hand to the discard pile)
  const lastPlayedAnimatedRef = useRef<number>(0)
  useEffect(() => {
    const event = lastPlayedCardEvent
    if (!event || event.timestamp <= lastPlayedAnimatedRef.current) return
    if (event.timestamp < Date.now() - 3000) return

    lastPlayedAnimatedRef.current = event.timestamp

    const playerHandEl = document.getElementById(`player-hand-${event.playerId}`)
    const discardPileEl = document.getElementById('discard-pile')
    if (!playerHandEl || !discardPileEl) return

    const startRect = playerHandEl.getBoundingClientRect()
    const endRect = discardPileEl.getBoundingClientRect()
    const startPos = {
      x: startRect.left + startRect.width / 2 - 35,
      y: startRect.top + startRect.height / 2 - 50,
    }
    const endPos = {
      x: endRect.left + endRect.width / 2 - 35,
      y: endRect.top + endRect.height / 2 - 50,
    }

    const playTheme = getDeckThemeForPlayer(
      event.playerId,
      useUnoStore.getState().otherPlayers,
      useGameStore.getState().players,
      userId,
      useStarterStore.getState().deck
    )

    setFlyingCards((prev) => [
      ...prev,
      {
        id: event.timestamp,
        start: startPos,
        end: endPos,
        cardData: event.card,
        targetScale: 0.95,
        isPlayAnimation: true,
        theme: playTheme,
      },
    ])
  }, [lastPlayedCardEvent, userId])

  // Effect for Error Withdraw (backend rejected play: card flies from pile back to player's hand)
  const errorWithdrawAnimatedRef = useRef<number>(0)
  useEffect(() => {
    const event = errorWithdrawCardEvent
    if (!event || event.timestamp <= errorWithdrawAnimatedRef.current) return
    if (event.timestamp < Date.now() - 5000) return

    errorWithdrawAnimatedRef.current = event.timestamp

    const discardPileEl = document.getElementById('discard-pile')
    const myHandEl = document.getElementById('my-hand')
    if (!discardPileEl || !myHandEl) return

    const startRect = discardPileEl.getBoundingClientRect()
    const endRect = myHandEl.getBoundingClientRect()
    const startPos = {
      x: startRect.left + startRect.width / 2 - 35,
      y: startRect.top + startRect.height / 2 - 50,
    }
    const endPos = {
      x: endRect.left + endRect.width / 2 - 35,
      y: endRect.top + endRect.height / 2 - 50,
    }

    setFlyingCards((prev) => [
      ...prev,
      {
        id: event.timestamp + 1,
        start: startPos,
        end: endPos,
        cardData: event.card,
        targetScale: 1,
        errorWithdrawCard: event.card,
      },
    ])
  }, [errorWithdrawCardEvent])

  // Effect for Turn Notification
  useEffect(() => {
    // Only show "Your Turn" if we are NOT in the middle of picking a color
    if (currentPlayerUid === userId && !openColorGrid) {
      setDialogTitle('Your Turn')
      setDialogDescription("It's your turn to play")
      useUnoStore.getState().setShowColorGrid(false)
      setIsDialogOpen(true)
    }
  }, [currentPlayerUid, userId, openColorGrid])

  // Effect for Wild Card Color Selection
  useEffect(() => {
    if (openColorGrid) {
      setDialogTitle('A Wild Card was played!')
      setDialogDescription('Choose the next color.')
      useUnoStore.getState().setShowColorGrid(true)
      setIsDialogOpen(true)
    }
  }, [openColorGrid])

  // Auto-dismiss dialog after 1.5 seconds if it's just showing turn notification (not color selection)
  useEffect(() => {
    if (isDialogOpen && !showColorGrid && currentPlayerUid === userId) {
      const timer = setTimeout(() => {
        setIsDialogOpen(false)
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [isDialogOpen, showColorGrid, currentPlayerUid, userId])

  // Force close dialog when turn ends (prevents stuck dialog after color selection)
  useEffect(() => {
    if (currentPlayerUid !== userId && isDialogOpen) {
      setIsDialogOpen(false)
    }
  }, [currentPlayerUid, userId, isDialogOpen])

  // Calculate table size from container width AND viewport height.
  // Since the page now scrolls naturally we can't use container height (it would be 0/stale),
  // but we do use viewport height as an upper bound so the table never dominates the screen.
  useEffect(() => {
    const calculateTableSize = () => {
      if (!tableContainerRef.current) return

      const availableWidth = tableContainerRef.current.clientWidth
      const vh = window.innerHeight

      // On mobile use most of the width; on desktop use roughly half the width so the
      // table feels substantial. Cap at 480px and also at 52% of viewport height.
      // Always enforce a minimum of 340px on desktop so it never looks tiny.
      const isMobileBreakpoint = availableWidth < 768
      const widthFraction = isMobileBreakpoint ? 0.85 : 0.48
      const raw = Math.min(availableWidth * widthFraction, vh * 0.52, 480)
      const size = isMobileBreakpoint ? raw : Math.max(raw, 340)

      setTableSize(size)
    }

    calculateTableSize()

    const resizeObserver = new ResizeObserver(calculateTableSize)
    if (tableContainerRef.current) {
      resizeObserver.observe(tableContainerRef.current)
    }

    window.addEventListener('resize', calculateTableSize)
    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', calculateTableSize)
    }
  }, [])

  useEffect(() => {
    const myTurn = currentPlayerUid === userId
    
    const isWild = (lastPileCard?.id?.includes('11') || lastPileCard?.id?.includes('13')) && lastPileCard?.id?.length == 4

    if (myTurn && lastPlayedPlayer == userId && isWild) {
      useUnoStore.getState().setOpenColorGrid(true)
      setDialogTitle('A Wild Card was played!')
      setDialogDescription('Choose the next color.')
      useUnoStore.getState().setShowColorGrid(true)
      setIsDialogOpen(true)
    }
  }, [currentPlayerUid, lastPlayedPlayer, lastPileCard, userId])


  useEffect(() => {
    const topCard = discardPile[discardPile.length - 1]

    if (topCard?.id && !checkAggregateCard(topCard.id)) {
      useUnoStore.getState().setAggregate(0)
    }
  }, [currentPlayerUid, discardPile])

  useEffect(() => {
    if (caughtPlayerName) {
      const timer = setTimeout(() => {
        useUnoStore.getState().setCaughtPlayerName(null)
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [caughtPlayerName])

  return (
    <>
      <div className="w-full flex flex-col relative z-0 bg-slate-900 overflow-x-hidden">
        {/* Ambient background effects */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <div className="game-board-gradient" />
          <div className="game-board-glow" />
          <div className="game-board-orbs">
            <div className="orb" />
            <div className="orb" />
            <div className="orb" />
            <div className="orb" />
            <div className="orb" />
            <div className="orb" />
          </div>
          <div className="game-board-particles">
            <div className="particle" /><div className="particle" /><div className="particle" />
            <div className="particle" /><div className="particle" /><div className="particle" />
            <div className="particle" /><div className="particle" /><div className="particle" />
            <div className="particle" /><div className="particle" /><div className="particle" />
          </div>
          <div className="game-board-noise" />
        </div>
        {currentPlayerUid === userId && (
          <div className="absolute inset-0 pointer-events-none z-0 shadow-[inset_0_0_60px_rgba(245,158,11,0.15)] sm:shadow-[inset_0_0_150px_rgba(245,158,11,0.25)] animate-pulse duration-[3000ms]"></div>
        )}
        <WinModal />
        <UnoKickPanel externalOpen={kickOpen} onExternalOpenChange={setKickOpen} />
        <AlertDialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open)
            if (open) {
              contentRef.current?.focus()
            }
          }}
        >
          <AlertDialogContent
            style={{ zIndex: 99999999 }}
            ref={contentRef}
            className="bg-gradient-to-br from-slate-800 to-slate-900 border-2 border-amber-500 shadow-xl animate-in slide-in-from-top-10 duration-300 w-[90vw] max-w-md sm:max-w-lg"
          >
            <AlertDialogTitle className="text-xl sm:text-2xl font-bold text-amber-400 text-center">
              {dialogTitle}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base sm:text-lg text-slate-200 text-center">
              {dialogDescription}
            </AlertDialogDescription>
            {showColorGrid && (
              <ColorGrid
                onSelect={() => {
                  useUnoStore.getState().setOpenColorGrid(false)
                  useUnoStore.getState().setShowColorGrid(false)
                  setIsDialogOpen(false)
                }}
              />
            )}
          </AlertDialogContent>
        </AlertDialog>
        <DragBackdrop isCardSelected={selectedCard !== null} />
        <CustomDragLayer />

        {flyingCards.map((card) => (
          <FlyingCard
            key={card.id}
            startPos={card.start}
            endPos={card.end}
            cardData={card.cardData}
            targetScale={card.targetScale}
            theme={card.theme}
            variant={card.errorWithdrawCard ? 'error' : 'normal'}
            onComplete={() => {
              setFlyingCards((prev) => prev.filter((c) => c.id !== card.id))
              if (card.cardId) {
                useUnoStore.getState().removeAnimatingCardId(card.cardId)
              }
              if (card.isPlayAnimation) {
                useUnoStore.getState().setLastPlayedCardEvent(null)
              }
              if (card.errorWithdrawCard) {
                useUnoStore.getState().revertPlayAndClearPending(card.errorWithdrawCard)
                useUnoStore.getState().setErrorWithdrawCardEvent(null)
              }
            }}
          />
        ))}

        {/* Game Table Area - naturally sized; page-level scrolling handles overflow */}
        <div
          ref={tableContainerRef}
          className="w-full relative px-1 sm:px-2 md:px-4 flex items-center justify-center py-8 pt-12"
        >
          {/* Circular Table Container */}
          {tableSize > 0 && (
            <div
              className="relative"
              style={{
                width: `${tableSize}px`,
                height: `${tableSize}px`,
              }}
            >
              {/* Table Surface */}
              <div
                className={`absolute inset-0 rounded-full bg-gradient-to-br from-amber-800 via-amber-900 to-amber-950 shadow-2xl border-2 sm:border-4 md:border-6 lg:border-8 border-amber-700`}
              >
                {/* Table Inner Shadow */}
                <div className="absolute inset-1 sm:inset-2 md:inset-3 lg:inset-4 rounded-full shadow-inner bg-gradient-to-br from-amber-900/50 to-transparent"></div>

                {/* Wood Grain Effect */}
                <div className="absolute inset-0 rounded-full opacity-20 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.3)_100%)]"></div>
              </div>

              {/* Direction Arrows */}
              <DirectionArrows
                clockWise={clockWise}
                currentColor={currentColor}
                tableSize={tableSize}
              />

              {/* Players Around Table */}
              <PlayersAroundTable
                playerCount={playerCount}
                currentPlayerUid={currentPlayerUid}
                players={otherPlayers}
              />

              {/* Center Cards (Draw Pile & Discard Pile) */}
              <CenterPlaceholder />
            </div>
          )}
        </div>

        {/* Current User Hand at Bottom */}
        <CurrentUserHand
          selectedCard={selectedCard}
          onCardSelect={handleCardSelect}
          isMobile={isMobile}
          isCurrentTurn={currentPlayerUid === userId}
          onOpenKickPanel={realPlayerCount > 2 ? openKickPanel : undefined}
        />
        
        {/* Caught Player Modal */}
        {/* Caught Player Modal */}
        <AlertDialog open={!!caughtPlayerName}>
          <AlertDialogContent className="bg-slate-950/90 backdrop-blur-md border border-red-500/20 shadow-2xl rounded-[32px] w-auto min-w-[300px] p-0 overflow-hidden outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] duration-200">
             <div className="relative p-8 flex flex-col items-center gap-4 text-center">
                {/* Glow behind */}
                <div className="absolute inset-0 bg-gradient-to-b from-red-500/10 to-transparent pointer-events-none" />
                
                {/* Icon */}
                <div className="relative z-10 bg-gradient-to-br from-red-500 to-red-600 p-3 rounded-2xl shadow-lg shadow-red-500/25 rotate-3">
                   <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
                </div>
                
                <div className="space-y-1 relative z-10">
                  <AlertDialogTitle className="text-2xl font-bold text-white tracking-tight">
                    Caught!
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-slate-400 font-medium text-base">
                     <span className="text-red-400 font-bold">{caughtPlayerName}</span> forgot final call!
                  </AlertDialogDescription>
                </div>
             </div>
          </AlertDialogContent>
        </AlertDialog>

      </div>
    </>
  )
}
