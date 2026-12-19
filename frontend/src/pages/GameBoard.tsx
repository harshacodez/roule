import type { UnoCardProps } from '@/components/boards/board-components/uno/unoCard'
import Ludo from '@/components/boards/Ludo'
import LudoDiceControls from '@/components/boards/board-components/ludo/LudoDiceControls'
import Monopoly from '@/components/boards/Monopoly'
import UnoBoard from '@/components/boards/UnoBoard'
import Chat, { type ChatRef } from '@/components/Chat'
import { ChatSettingsPopover } from '@/components/ChatSettingsPopover'
import GameInfo from '@/components/GameInfo'
import LoadingScreen from '@/components/LoadingScreen'
import MonopolyTrade from '@/components/boards/board-components/monopoly/MonopolyTrade'
import PlayerInfo from '@/components/PlayerInfo'
import { BugReportDialog } from '@/components/BugReportDialog'
import { animate, Presence } from '@/lib/motion'
import { createPortal } from 'react-dom'
import { BACKEND_URL } from '@/constants'
import { getCurrentUser } from '@/firebase/firebase'
import { cardArrParser, cardDiscardParser } from '@/helpers/cardParser'
import { connectToGame, disconnectFromGame } from '@/helpers/sockets'
// import { moneyTraceInitGame } from '@/helpers/moneyTrace'
import useGameStore from '@/stores/gameStore'
import { useLudoStore } from '@/stores/ludoStore'
import type { MonopolyPlayer } from '@/stores/monopolyStore'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { useUnoStore } from '@/stores/unoStore'
import { useUserStore } from '@/stores/userStore'
import { apiGet } from '@/lib/api'
import { cn } from '@/lib/utils'
import { MessageCircle, ScrollText, X } from 'lucide-react'
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import PropertyList from '@/components/boards/board-components/monopoly/components/PropertyList'
import DisconnectOverlay from '@/components/DisconnectOverlay'
import GameLogDebug from '@/components/GameLogDebug'
import WinModal from '@/components/WinModal'
// import MonopolyMoneyTestPanel from '@/components/MonopolyMoneyTestPanel'
import KickedModal from '@/components/KickedModal'
import { toast } from 'sonner'

// Pre-rendered background elements (static, memoized)
const BackgroundElements = memo(() => (
  <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
    <div className="game-board-gradient" />
    <div className="game-board-glow" />
    <div className="game-board-grid" />
    <div className="game-board-orbs">
      <div className="orb" />
      <div className="orb" />
      <div className="orb" />
      <div className="orb" />
      <div className="orb" />
      <div className="orb" />
    </div>
    <div className="game-board-particles">
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
    </div>
    <div className="game-board-noise" />
  </div>
));
BackgroundElements.displayName = 'BackgroundElements';

function MobileChatOverlay({
  open,
  children,
  ...props
}: {
  open: boolean
  children: React.ReactNode
  onTouchStartCapture: (e: React.TouchEvent) => void
  onTouchMoveCapture: (e: React.TouchEvent) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (open && ref.current) {
      animate(ref.current, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.4, easing: [0.2, 1, 0.22, 1] })
    }
  }, [open])
  return (
    <div
      ref={ref}
      className="fixed inset-0 z-[9999] bg-card flex flex-col"
      style={{ height: '100dvh', overscrollBehavior: 'none', opacity: 0, transform: 'translateY(100%)', willChange: 'transform, opacity' }}
      {...props}
    >
      {children}
    </div>
  )
}

/**
 * Full-screen mobile chat.
 * The overlay is portalled directly into document.body so it escapes the
 * game's <section> which has overflow:hidden. On iOS Safari that ancestor
 * overflow clips and traps touch events inside the game DOM tree, making
 * the chat completely unresponsive. Portal + stopPropagation fix both issues.
 */
const MobileChatFullScreen = memo(function MobileChatFullScreen({
  open,
  onOpenChange,
  chatRef,
  unreadCount,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  chatRef: React.RefObject<ChatRef | null>
  unreadCount: number
}) {
  return (
    <>
      {/* FAB — stays inside the game section */}
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        aria-label="Open chat"
        className="hover:scale-110 z-[100] transition rounded-full cursor-pointer fixed bottom-5 right-5 bg-primary flex justify-center items-center p-4 shadow-lg hover:shadow-xl active:scale-95 duration-200 touch-manipulation"
      >
        <div className="relative">
          <MessageCircle className="text-primary-foreground w-6 h-6" />
          {unreadCount > 0 && (
            <div className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center border-2 border-background animate-in zoom-in duration-200">
              {unreadCount}
            </div>
          )}
        </div>
      </button>

      {/* Overlay — portalled into body, completely outside the game DOM tree */}
      {createPortal(
        <Presence visible={open} exitDuration={0.3}>
          <MobileChatOverlay open={open} onTouchStartCapture={e => e.stopPropagation()} onTouchMoveCapture={e => e.stopPropagation()}>
              {/* Header */}
              <div className="shrink-0 flex items-center justify-between px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] bg-muted/80 border-b border-border shadow-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 shrink-0">
                    <MessageCircle className="w-4 h-4 text-emerald-500" />
                  </div>
                  <span className="text-sm font-bold uppercase tracking-wider text-foreground">Chat</span>
                  <ChatSettingsPopover />
                </div>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close chat"
                  className="rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors touch-manipulation"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Chat Content */}
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <Chat ref={chatRef} />
              </div>
          </MobileChatOverlay>
        </Presence>,
        document.body
      )}
    </>
  )
})

function Game() {
  const { gamename, gameid } = useParams()
  const location = useLocation()
  const chatRef = useRef<ChatRef>(null)
  const navigate = useNavigate()
  const isDesktop = useMediaQuery({ minWidth: 1024 })
  const [isChecking, setIsChecking] = useState(true)
  const [lastReadCount, setLastReadCount] = useState(0)
  const [isChatOpen, setIsChatOpen] = useState(false)
  
  // Optimized selectors
  const chatMessagesLength = useGameStore((state) => state.chatMessages.length)
  const userId = useUserStore((state) => state.user?.id)
  const players = useGameStore((state) => state.players)
  const isBotMode = useGameStore((state) => state.gameMode === 'bot')

  // Check if current user is a spectator (not in players list)
  const isSpectator = useMemo(() => {
    if (!userId || players.length === 0) return false
    return !players.some((p) => p.uid === userId)
  }, [userId, players])

  // Stable ref: `navigate` from react-router can change identity and was reconnecting the socket every time.
  const navigateRef = useRef(navigate)
  navigateRef.current = navigate

  useEffect(() => {
    if (gameid) {
      connectToGame(gameid)
    }

    // Handle permanent WebSocket errors (game not found, etc.)
    const handlePermanentError = (event: CustomEvent) => {
      console.error('Permanent WebSocket error:', event.detail)
      toast.error('Unable to connect to game. Redirecting…')
      navigateRef.current('/')
    }

    // Handle max reconnection attempts reached
    const handleReconnectFailed = () => {
      toast.error('Connection lost. Redirecting…')
      navigateRef.current('/')
    }

    window.addEventListener('websocketPermanentError', handlePermanentError as EventListener)
    window.addEventListener('websocketReconnectFailed', handleReconnectFailed as EventListener)

    return () => {
      window.removeEventListener('websocketPermanentError', handlePermanentError as EventListener)
      window.removeEventListener('websocketReconnectFailed', handleReconnectFailed as EventListener)
      disconnectFromGame()
    }
  }, [gameid])

  useEffect(() => {
    const checkGameStart = async () => {
      try {
        const user = await getCurrentUser()
        if (!user) {
          navigate('/login')
          return
        }
        const token = await user.getIdToken()

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data = (await apiGet(`${BACKEND_URL}/check/${gameid}`, {
          headers: { Authorization: `Bearer ${token}` },
        })) as any

        if (!data?.didStart) {
          navigate(`/start/${gamename}/${gameid}`)
          return
        } else if (data?.error) {
          toast.error(data.error)
          console.error('Game check failed with error:', data.error)
          navigate('/')
          return
        }

        // Use getState() to avoid re-renders during initialization
        const gameStoreState = useGameStore.getState()
        const monopolyStoreState = useMonopolyStore.getState()
        const unoStoreState = useUnoStore.getState()
        const ludoStoreState = useLudoStore.getState()

        gameStoreState.setChatMessages([])
        gameStoreState.setShowWinModal(false)
        gameStoreState.setWinners([])
        gameStoreState.setWinPromptWinnerCount(0)
        gameStoreState.setCurrentGame(gamename ?? '')
        // When loading players from the REST API on game page mount, be careful
        // about the isOnline field. During the lobby→game transition all players
        // briefly close their lobby WebSocket and open a new one, which can cause
        // the backend to transiently mark them offline in Redis before their new
        // socket registers. To avoid showing everyone as offline right after game
        // start, we preserve the store's online status when the store already has
        // player data (populated by START_GAME_RESPONSE). On a true page refresh
        // the store is empty, so we trust the REST API value directly.
        const existingPlayers = gameStoreState.players
        const hasStoreData = existingPlayers.length > 0
        const mergedPlayers = (data?.players || []).map((p: any) => {
          if (!hasStoreData) {
            // Page refresh: use REST API value (false means genuinely offline)
            return { ...p, isOnline: p.isOnline ?? true }
          }
          const existing = existingPlayers.find((ep) => ep.uid === p.uid)
          return {
            ...p,
            // Don't downgrade online→offline from the REST snapshot during transition;
            // only keep offline if the store already marked this player offline (a
            // DISCONNECT_RESPONSE was already received for them).
            isOnline: existing?.isOnline !== false ? true : (p.isOnline ?? true),
          }
        })
        gameStoreState.setPlayers(mergedPlayers)
        gameStoreState.setDice(data.dice)
        gameStoreState.setHost(data.host)
        gameStoreState.setCurrentPlayerUid(data.currentPlayer)
        gameStoreState.setGameMode(data.isBotMode ? 'bot' : 'online')

        if (data.didEnd && data.winnerList) {
          // Game has ended - navigate to results page
          navigate(`/result/${gamename}/${gameid}`)
          return
        }
        
        // Initialize trades from backend data (clear first to avoid duplicates)
        monopolyStoreState.clearTrades()
        if (data.trades && Array.isArray(data.trades)) {
          data.trades.forEach((trade: any) => {
            monopolyStoreState.setTrade({
              payer: trade.payer,
              receiver: trade.receiver,
              payerMoney: trade.payerMoney ?? 0,
              receiverMoney: trade.receiverMoney ?? 0,
              payerOwns: trade.payerOwns ?? [],
              receiverOwns: trade.receiverOwns ?? [],
              tradeType: trade.tradeType ?? 'standard',
              tradeId: trade.tradeId,
              tradeStatus: trade.tradeStatus ?? 'active',
            });
          });
        }

        monopolyStoreState.setPositionStatus(data.positionStatus || [])
        if (data.startMoney != null && data.startMoney !== undefined) {
          gameStoreState.setStartMoney(Number(data.startMoney))
        }
        if (data.unoPlayer && data.gameType == 'uno') {
          unoStoreState.setDiscardPile(cardDiscardParser(data.topCard) as UnoCardProps[])
          unoStoreState.setTopCardDeckTheme(null)
          if (data.currentColor) {
            unoStoreState.setCurrentColor(data.currentColor)
          }
          unoStoreState.setHand(cardArrParser(data.unoPlayer[0].hand) as UnoCardProps[])
          unoStoreState.setAggregate(data.aggregate)
          unoStoreState.setLastDrawnPlayer(data.lastDrawnPlayer)
          unoStoreState.setShowColorGrid(data.showColorGrid)
          if (data.showColorGrid) {
            unoStoreState.setOpenColorGrid(true)
          }
           // Set lastPileCard to the top card so that UnoBoard logic can use it
          const topCardProps = cardDiscardParser(data.topCard)[0] as UnoCardProps
          if (topCardProps) {
            unoStoreState.setLastPileCard(topCardProps)
          }
        }

        if (data.gameType == 'ludo') {
          // Restore stage so UI (dice controls, etc.) matches server
          if (data.currentStage) {
            ludoStoreState.setCurrentStage(data.currentStage)
          }
          // Only restore diceValue if the player has actually rolled this turn.
          // rollCount === 0 means no roll yet — diceValue is stale from the previous turn.
          const ludoRollCount = data.rollCount ?? 0
          const ludoMoveCount = data.moveCount ?? 0
          // Never trigger dice animation on restore (only on actual DICE_RESPONSE)
          ludoStoreState.setTriggerDiceAnimation(null)
          if (ludoRollCount > 0) {
            ludoStoreState.setDieValue(data.diceValue)
            // Player rolled but hasn't moved yet — re-activate token selection when it's our turn and stage is MOVE
            const isMyTurn = data.currentPlayer === useUserStore.getState().user?.id
            const isMoveStage = data.currentStage === 'MOVE'
            if (isMyTurn && isMoveStage && ludoRollCount > ludoMoveCount) {
              ludoStoreState.setActivateTokenSelection(true)
            }
          } else {
            // No roll this turn yet — clear any stale diceValue so tokens don't activate
            ludoStoreState.setDieValue(0)
          }
        }

        if (data.gameType === 'monopoly' || data.gameType === 'tycoon') {
          const monopolyPlayers: MonopolyPlayer[] = (data.players || []).map((player: any) => ({
            playerId: player.uid,
            position: player.position,
            owns: player.owns,
            money: player.money,
          }))
          monopolyStoreState.setMonopolyPlayers(monopolyPlayers)
          // moneyTraceInitGame(
          //   gameid || '',
          //   (data.players || []).map((p: any) => ({ uid: p.uid, name: p.name ?? p.uid }))
          // )
          monopolyStoreState.setCurrentStage(data.currentStage)
          if (data.vacationCash != null) {
            monopolyStoreState.setVacationCash(data.vacationCash)
          }
          if (typeof data.mortgage === 'boolean') {
            monopolyStoreState.setMortgageEnabled(data.mortgage)
          }
          if (typeof data.auction === 'boolean') {
            monopolyStoreState.setAuctionEnabled(data.auction)
          }
          if (typeof data.evenBuild === 'boolean') {
            monopolyStoreState.setEvenBuildEnabled(data.evenBuild)
          }
          if (typeof data.holidayCash === 'boolean') {
            monopolyStoreState.setVacationCashEnabled(data.holidayCash)
          }
          monopolyStoreState.setAuctionStatus({
            isActive: data.auctionStatus.isActive,
            currentBidPlayer: data.auctionStatus.currentBidPlayer,
            currentBid: data.auctionStatus.currentBid,
            bidPosition: data.auctionStatus.bidPosition,  
            status: data.auctionStatus.status,
          })
          monopolyStoreState.setJailAggregateArray(data.jailAggregate || [])
          if (data.monopolyTheme) {
            monopolyStoreState.setTheme(data.monopolyTheme)
          }
          monopolyStoreState.setDoubleAggregate(data.doubleAggregate)
          // Restore dice pair so displayed dice match game state after refresh
          const dp = data.dicePair
          monopolyStoreState.setDiceValue([dp?.dice1 ?? 0, dp?.dice2 ?? 0])
        }

        if (data.otherPlayers) {
          unoStoreState.setOtherPlayers(data.otherPlayers)
        }

        if (data.clockWise != null) {
          unoStoreState.setClockWise(data.clockWise)
        }

        if (data.lastPlayedPlayer) {
          unoStoreState.setLastPlayedPlayer(data.lastPlayedPlayer)
        }

        // SETTING LUDO DATA
        if (data.gameType == 'ludo') {
          ludoStoreState.setLudoPlayers(data.ludoPlayers || [])
          if (data.ludoTokens) {
            ludoStoreState.setPositions(data.ludoTokens)
          }
          if (data.ludoTheme) {
            ludoStoreState.setTheme(data.ludoTheme)
          }
        }
      } catch (err: any) {
        console.error('Game check failed:', err.response?.data || err.message || err)
        navigate('/')
      } finally {
        setIsChecking(false)
      }
    }

    checkGameStart()
  }, [gameid, gamename, navigate])

  // Auto-mark as read if chat is open when new messages arrive
  useEffect(() => {
    if (isChatOpen) {
      setLastReadCount(chatMessagesLength)
    }
  }, [chatMessagesLength, isChatOpen])

  // Reset read count if messages are cleared
  useEffect(() => {
    if (chatMessagesLength < lastReadCount) {
      setLastReadCount(chatMessagesLength)
    }
  }, [chatMessagesLength, lastReadCount])

  // Update read count when chat is opened - MUST be before early return
  const handleChatOpenChange = useCallback((open: boolean) => {
    setIsChatOpen(open)
    if (open) {
      setLastReadCount(useGameStore.getState().chatMessages.length)
    }
  }, [])

  // Memoized unread count calculation - MUST be before early return
  const unreadCount = useMemo(() => {
    const messages = useGameStore.getState().chatMessages
    return messages.slice(lastReadCount).filter((m) => m.uid !== userId).length
  }, [lastReadCount, userId, chatMessagesLength])

  // Check if path includes 'crazy-8s' (Uno) - MUST be before early return
  const isUnoGame = useMemo(() => location.pathname.includes('crazy-8s'), [location.pathname])

  /** Keep game view pinned to top: chat scrollIntoView (fixed), browser restoration, and Uno/mobile inner scrollers. */
  useLayoutEffect(() => {
    if (isChecking) return
    const resetScrollRoots = () => {
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
      const root = document.getElementById('root')
      if (root instanceof HTMLElement) root.scrollTop = 0
      document.querySelectorAll('.uno-game, .game-board-scroll-inner').forEach((el) => {
        if (el instanceof HTMLElement) el.scrollTop = 0
      })
    }
    resetScrollRoots()
    let innerRaf = 0
    const outerRaf = requestAnimationFrame(() => {
      innerRaf = requestAnimationFrame(resetScrollRoots)
    })
    return () => {
      cancelAnimationFrame(outerRaf)
      cancelAnimationFrame(innerRaf)
    }
  }, [isChecking, gameid])

  // Early return AFTER all hooks
  if (isChecking) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <LoadingScreen />
      </div>
    )
  }

  /**
   * Mobile Tycoon/Ludo: scroll ONLY inside this inner column — not the <section>.
   * Scrolling the section while `.game-board-*` layers use `position:fixed` caused
   * Chrome/Safari to glitch (tiles/side panels disappearing) during compositing.
   */
  const mobileTycoonLudoScrollShell = !isDesktop && !isUnoGame

  const mainBoardArea = (
    <div
      className={`game-board relative flex flex-col w-full ${
        isUnoGame
          ? 'w-full shrink-0 justify-start items-center'
          : isDesktop
            ? 'min-h-0 min-w-0 h-full flex-1 lg:w-3/5 justify-start items-center gap-y-0 pt-0'
            : `shrink-0 justify-center items-center gap-y-4 mt-4 ${
                gamename === 'ludo' ? 'min-h-0' : 'max-w-md mx-auto aspect-square min-h-[340px] p-2'
              }`
      }`}
    >
      {isDesktop && (
        <div className="pointer-events-none absolute left-2 top-2 z-30 lg:left-3 lg:top-3">
          <div className="pointer-events-auto">
            <BugReportDialog
              triggerClassName={
                isUnoGame
                  ? 'h-9 w-9 rounded-lg border-violet-500/35 bg-card/95 shadow-md backdrop-blur-sm hover:border-violet-400/60 hover:bg-violet-500/10'
                  : 'h-9 w-9 rounded-lg border-amber-500/35 bg-card/95 shadow-md backdrop-blur-sm hover:border-amber-500/65 hover:bg-amber-500/10'
              }
            />
          </div>
        </div>
      )}
      {gamename === 'tycoon' && <Monopoly />}
      {gamename === 'ludo' && <Ludo />}
      {gamename === 'crazy-8s' && <UnoBoard />}
    </div>
  )

  return (
    <section
      className={`w-full flex min-h-0 game-board-bg ${
        isUnoGame
          ? 'uno-game h-[100dvh] max-h-[100dvh] flex-1 min-h-0 flex-col'
          : mobileTycoonLudoScrollShell
            ? 'game-board-scroll-mobile h-[100dvh] flex-col overflow-hidden'
            : 'h-[100dvh] max-h-[100dvh] flex-col overflow-hidden'
      }`}
    >
      <BackgroundElements />
      <DisconnectOverlay gameId={gameid} />

      {mobileTycoonLudoScrollShell ? (
        <div className="game-board-scroll-inner relative z-[2] flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
          {/* Mobile Top Section - Game Info Only */}
          <div className="w-full shrink-0 p-3 mb-2 flex flex-col gap-3">
            <div className="bg-card/60 backdrop-blur-md rounded-xl border border-border/50 shadow-sm overflow-hidden">
              <GameInfo />
            </div>
            {gamename === 'tycoon' && <GameLogDebug />}
          </div>
          {mainBoardArea}
          <div className="w-full shrink-0 p-3 pt-8 flex flex-col gap-3 pb-24 hidden-scrollbar">
            <div className="origin-top-left flex flex-row items-start gap-2">
              <div className="shrink-0 pt-1">
                <BugReportDialog
                  triggerClassName="h-9 w-9 rounded-lg border-amber-500/35 bg-card/90 shadow-md hover:border-amber-500/60 hover:bg-amber-500/10"
                />
              </div>
              <div className="min-w-0 flex-1">
                <PlayerInfo />
              </div>
            </div>
            {gamename === 'tycoon' && !isSpectator && (
              <>
                <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                  <MonopolyTrade />
                </div>
                <PropertyList />
              </>
            )}
          </div>
        </div>
      ) : (
        <div
          className={cn(
            'relative z-[2] flex min-w-0 flex-row items-stretch',
            /* Uno: no flex-1 — content defines height; outer .uno-game section scrolls (viewport-fixed height). */
            isUnoGame ? 'w-full shrink-0' : 'min-h-0 flex-1 overflow-hidden',
          )}
        >
          {isDesktop && !isUnoGame && (
        <div className="user-info md:flex h-full min-h-0 flex flex-col w-1/5 min-w-[260px] p-3 gap-3 z-20 overflow-hidden">
            {/* Game Info Section */}
            <div className="shrink-0 bg-card/60 backdrop-blur-md rounded-xl border border-border/50 shadow-lg shadow-black/20 overflow-hidden">
              <GameInfo />
            </div>
            
            {/* Trades Section - hidden for spectators */}
            {gamename === 'tycoon' && !isSpectator && (
              <div className="shrink-0 bg-card/60 backdrop-blur-md rounded-xl border border-border/50 shadow-lg shadow-black/20 overflow-hidden">
                <MonopolyTrade />
              </div>
            )}

            {/* Events — bot mode only; compact (~3 rows) + scroll, does not eat sidebar height */}
            {gamename === 'tycoon' && isBotMode && (
              <div className="flex w-full shrink-0 flex-col overflow-hidden rounded-xl border border-border/50 bg-card/60 shadow-lg shadow-black/20 backdrop-blur-md">
                <div className="flex shrink-0 items-center gap-2 border-b border-border/50 bg-muted/50 px-3 py-2.5">
                  <div className="shrink-0 rounded-lg border border-violet-500/20 bg-violet-500/10 p-1.5">
                    <ScrollText className="h-3.5 w-3.5 text-violet-500" />
                  </div>
                  <span className="min-w-0 text-xs font-bold uppercase tracking-wider text-foreground">Events</span>
                </div>
                <div className="min-h-0 overflow-hidden">
                  <GameLogDebug embedded peekRows={3} />
                </div>
              </div>
            )}
            
            {/* Chat Section - hidden for spectators and bot mode */}
            {!isSpectator && !isBotMode && (
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border/50 bg-card/60 shadow-lg shadow-black/20 backdrop-blur-md">
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border/50 bg-muted/50 px-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="shrink-0 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-1.5">
                      <MessageCircle className="h-3.5 w-3.5 text-emerald-500" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider text-foreground">Chat</span>
                    <ChatSettingsPopover />
                  </div>
                </div>
                <div className="min-h-0 h-full flex-1">
                  <Chat ref={chatRef} />
                </div>
              </div>
            )}
        </div>
          )}
          {mainBoardArea}
          {isDesktop && !isUnoGame && (
        <div className="hidden h-full min-h-0 w-1/5 overflow-y-auto p-3 z-10 bg-transparent lg:block">
          <div className="min-w-0 space-y-3">
            <PlayerInfo />

            {gamename === 'ludo' && (
              <div className="flex justify-center">
                <LudoDiceControls />
              </div>
            )}

            {gamename === 'tycoon' && !isSpectator && (
              <div>
                <PropertyList />
              </div>
            )}
            {gamename === 'tycoon' && !isBotMode && (
              <div>
                <GameLogDebug />
              </div>
            )}
          </div>
        </div>
          )}
        </div>
      )}

      {/* [TEST] Money-per-roll panel - disabled */}
      {/* {gamename === 'tycoon' && import.meta.env.DEV && <MonopolyMoneyTestPanel />} */}

      {(gamename === 'ludo' || gamename === 'tycoon') && <WinModal />}

      <KickedModal />

      {/* Mobile Chat - full-screen overlay, same controls as desktop */}
      {!isDesktop && !isSpectator && !isBotMode && (
        <MobileChatFullScreen
          open={isChatOpen}
          onOpenChange={handleChatOpenChange}
          chatRef={chatRef}
          unreadCount={unreadCount}
        />
      )}

      {/* Crazy 8s: mobile FAB (no sidebar); desktop bug sits in mainBoardArea top-left like other games */}
      {isUnoGame && !isDesktop && (
        <div
          className={cn(
            'pointer-events-auto fixed z-[40] touch-manipulation',
            'right-[max(0.75rem,env(safe-area-inset-right))] top-[max(0.75rem,env(safe-area-inset-top))]',
          )}
        >
          <BugReportDialog
            triggerClassName={cn(
              'h-12 w-12 rounded-full border-2 border-violet-500/45 bg-card/95 shadow-xl backdrop-blur-md hover:border-violet-400/80 hover:bg-violet-500/15 [&_svg]:h-5 [&_svg]:w-5',
            )}
          />
        </div>
      )}
    </section>
  )
}

export default memo(Game);
