import { PositionUpdate } from '@/gameHandlers/ludoHandler'
import useGameStore from '@/stores/gameStore'
import { THEME_COLORS, useLudoStore } from '@/stores/ludoStore'
import { useUserStore } from '@/stores/userStore'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import GamePiece from '../GamePiece'
import LudoCenter from './board-components/ludo/LudoCenter'
import LudoHome from './board-components/ludo/LudoHome'
import LudoPath from './board-components/ludo/LudoPath'
import LudoDiceControls from './board-components/ludo/LudoDiceControls'
import { ColorPosnToRealPosn, fetchPositionCoordinates, getStartCoordinates } from './ludoMapper'
import { Eye } from 'lucide-react'
import KickTimer from './board-components/monopoly/KickTimer'

const POSITION_TO_COLOR: Record<'tl' | 'tr' | 'bl' | 'br', string> = {
  tl: 'blue',
  tr: 'yellow',
  bl: 'red',
  br: 'green',
}

const POSITIONS = ['tl', 'tr', 'bl', 'br'] as const
const TOKEN_IDS = [
  'blue-1',
  'blue-2',
  'blue-3',
  'blue-4',
  'yellow-1',
  'yellow-2',
  'yellow-3',
  'yellow-4',
  'green-1',
  'green-2',
  'green-3',
  'green-4',
  'red-1',
  'red-2',
  'red-3',
  'red-4',
] as const

const quantizeCoord = (value: number) => Math.round(value)

const getBoardSize = (isMobile: boolean) => {
  if (typeof window === 'undefined') return 300
  const minSize = 300
  if (isMobile) return Math.max(minSize, window.innerWidth)
  const widthCap = Math.floor(window.innerWidth * 0.62)
  const heightCap = Math.floor(window.innerHeight * 0.72)
  return Math.max(minSize, Math.min(widthCap, heightCap))
}

// ═══════════════════════════════════════════════════════════════════
// EXTRACTED MEMOIZED SUB-COMPONENTS
// Each sub-component is isolated so it only re-renders when its
// specific props change, not when the entire board state updates.
// ═══════════════════════════════════════════════════════════════════

/**
 * DiscoHighlight — extracted from inline IIFE to prevent
 * re-creating the entire highlight tree on every parent render.
 */
const DiscoHighlight = React.memo(function DiscoHighlight({
  size,
  themeColors,
}: {
  size: number
  themeColors: string[]
}) {
  const dotSize = size * 0.22
  const innerR = size * 0.12
  const midR = size * 0.27
  const outerR = size * 0.4

  const placeDot = (angle: number, radius: number, color: string, delay: number) => (
    <div
      className="disco-highlight__spot"
      key={`${angle}-${radius}`}
      style={{
        width: dotSize,
        height: dotSize,
        backgroundColor: color,
        opacity: 0.5,
        boxShadow: `0 0 ${dotSize * 1.2}px ${dotSize * 0.4}px ${color}`,
        left: `calc(50% + ${Math.cos(angle) * radius}px - ${dotSize / 2}px)`,
        top: `calc(50% + ${Math.sin(angle) * radius}px - ${dotSize / 2}px)`,
        animationDelay: `${delay}s`,
      }}
    />
  )

  return (
    <div
      className="disco-highlight"
      style={{
        width: size,
        height: size,
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: -1,
      }}
    >
      <div
        className="disco-highlight__center-glow"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.4) 0%, rgba(255,200,100,0.15) 40%, transparent 70%)',
        }}
      />
      <div className="disco-highlight__orbit" style={{ animationDuration: '2.5s' }}>
        {themeColors.map((c, i) => placeDot((i * Math.PI) / 2, innerR, c, i * 0.3))}
      </div>
      <div className="disco-highlight__orbit--reverse">
        {[0, 1, 2, 3, 4, 5].map((i) =>
          placeDot((i * Math.PI) / 3, midR, themeColors[i % 4], i * 0.25)
        )}
      </div>
      <div className="disco-highlight__orbit--slow">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
          placeDot((i * Math.PI) / 4, outerR, themeColors[i % 4], i * 0.15)
        )}
      </div>
    </div>
  )
})

/**
 * LudoToken — isolated per-token component.
 * Only re-renders when THIS token's data changes, not when
 * other tokens move. This is the biggest perf win.
 */
const LudoToken = React.memo(function LudoToken({
  tokenId,
  size,
  x,
  y,
  zIndex,
  shouldHighlight,
  themeColor,
  themeColors,
  isClickable,
  tokenRef,
  piece = 'pawn',
}: {
  tokenId: string
  tokenColor: string
  size: number
  x: number
  y: number
  zIndex: number
  shouldHighlight: boolean
  themeColor: string
  themeColors: string[]
  isClickable: boolean
  tokenRef: (el: HTMLDivElement | null) => void
  piece?: string
}) {
  const handleClick = useCallback(() => {
    if (isClickable) PositionUpdate(tokenId)
  }, [tokenId, isClickable])

  const spotSize = size * 1.8

  return (
    <div
      ref={tokenRef}
      className="ludo-token"
      style={{
        position: 'absolute',
        left: `${x}px`,
        top: `${y}px`,
        transform: 'translate(-50%, -50%)',
        transition:
          'left 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        willChange: 'left, top',
        zIndex: shouldHighlight ? 20 : zIndex,
        pointerEvents: isClickable ? 'auto' : 'none',
        cursor: isClickable ? 'pointer' : 'default',
      }}
      onClick={handleClick}
    >
      <div
        style={{
          transition:
            'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.3s ease',
          transform: shouldHighlight ? 'scale(1.35) translateY(-6px)' : 'scale(1) translateY(0)',
          filter: shouldHighlight ? 'drop-shadow(0 4px 6px rgba(0,0,0,0.4))' : 'none',
        }}
      >
        <GamePiece piece={piece as any} color={themeColor} size={size} />
      </div>
      {shouldHighlight && (
        <DiscoHighlight size={spotSize} themeColors={themeColors} />
      )}
    </div>
  )
}, (prev, next) => {
  const EPSILON = 0.1
  return (
    prev.tokenId === next.tokenId &&
    prev.size === next.size &&
    Math.abs(prev.x - next.x) < EPSILON &&
    Math.abs(prev.y - next.y) < EPSILON &&
    prev.zIndex === next.zIndex &&
    prev.shouldHighlight === next.shouldHighlight &&
    prev.themeColor === next.themeColor &&
    prev.isClickable === next.isClickable &&
    prev.piece === next.piece &&
    prev.tokenRef === next.tokenRef &&
    prev.themeColors[0] === next.themeColors[0] &&
    prev.themeColors[1] === next.themeColors[1] &&
    prev.themeColors[2] === next.themeColors[2] &&
    prev.themeColors[3] === next.themeColors[3]
  )
})

/**
 * PlayerLabel — extracted so label rendering doesn't
 * force re-render of the entire board.
 */
const PlayerLabel = React.memo(function PlayerLabel({
  position,
  color,
  playerName,
}: {
  position: 'tl' | 'tr' | 'bl' | 'br'
  color: string
  playerName: string
}) {
  const labelStyles: Record<'tl' | 'tr' | 'bl' | 'br', string> = {
    tl: 'top-[2%] left-[2%]',
    tr: 'top-[2%] right-[2%] text-right',
    bl: 'bottom-[2%] left-[2%]',
    br: 'bottom-[2%] right-[2%] text-right',
  }

  const colorStyles: Record<string, string> = {
    blue: 'text-blue-300 bg-blue-950/90 border-blue-600',
    yellow: 'text-yellow-300 bg-yellow-950/90 border-yellow-500',
    red: 'text-red-300 bg-red-950/90 border-red-600',
    green: 'text-teal-300 bg-teal-950/90 border-teal-600',
  }

  return (
    <div
      className={`absolute ${labelStyles[position]} ${colorStyles[color]} px-2 py-1 rounded-md border text-xs font-bold tracking-wide shadow-lg backdrop-blur-sm z-[100]`}
    >
      <span className="truncate block max-w-[80px] sm:max-w-[120px]">{playerName}</span>
    </div>
  )
})

/**
 * SpectatorBadge — static UI, fully isolated.
 */
const SpectatorBadge = React.memo(function SpectatorBadge({ maxWidth }: { maxWidth: number }) {
  return (
    <div className="w-full flex justify-center" style={{ maxWidth: `${maxWidth}px` }}>
      <div className="relative w-full mx-2 sm:mx-0">
        <div className="flex items-center justify-center gap-3 px-5 py-3 rounded-2xl bg-gradient-to-r from-violet-500/10 via-purple-500/15 to-fuchsia-500/10 border border-violet-500/25 shadow-lg shadow-violet-500/5 backdrop-blur-md">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-gradient-to-br from-violet-400 to-purple-500 shadow-sm shadow-violet-500/50" />
          </span>
          <span className="text-sm font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent tracking-wide">
            Spectating
          </span>
          <Eye size={15} className="text-violet-400/80 shrink-0" />
        </div>
        <div className="absolute inset-x-4 -bottom-1 h-3 bg-violet-500/10 blur-xl rounded-full" />
      </div>
    </div>
  )
})

const LudoTokenSlot = React.memo(function LudoTokenSlot({
  tokenId,
  minBoardSize,
  isMobile,
  currentPlayerUid,
  currentPlayerColor,
  userId,
  isSpectator,
  colorToToken,
  themeColors,
  selectedTokenId,
  activateTokenSelection,
  dieValue,
  tokenRef,
}: {
  tokenId: string
  minBoardSize: number
  isMobile: boolean
  currentPlayerUid: string | null
  currentPlayerColor?: string
  userId: string | undefined
  isSpectator: boolean
  colorToToken: Record<string, string>
  themeColors: string[]
  selectedTokenId: string | null
  activateTokenSelection: boolean
  dieValue: number
  tokenRef: (el: HTMLDivElement | null) => void
}) {
  const tokenPosition = useLudoStore((s) => s.positions.find((p) => p.tokenId === tokenId)?.position ?? -1)
  const tokenX = useLudoStore((s) =>
    quantizeCoord(s.positions.find((p) => p.tokenId === tokenId)?.coordinates?.[0] ?? 0)
  )
  const tokenY = useLudoStore((s) =>
    quantizeCoord(s.positions.find((p) => p.tokenId === tokenId)?.coordinates?.[1] ?? 0)
  )

  const tokenColor = tokenId.split('-')[0]
  const isSelected = selectedTokenId === tokenId
  const isCurrentPlayerToken = currentPlayerColor === tokenColor

  const shouldHighlight =
    activateTokenSelection &&
    currentPlayerUid === userId &&
    !isSpectator &&
    currentPlayerColor === tokenColor &&
    ((tokenPosition === -1 && dieValue === 6) ||
      (tokenPosition >= 0 && tokenPosition < 56 && tokenPosition + dieValue <= 56))

  const isClickable = !isSpectator && currentPlayerUid === userId && shouldHighlight
  const zIndex = isSelected ? 10 : isCurrentPlayerToken ? 5 : 1
  const tokenSizeMultiplier = isMobile ? 0.84 : 0.7
  const pieceId = colorToToken[tokenColor] || 'pawn'
  const zdogHeavy = pieceId === 'star' || pieceId === 'bee'
  const baseTokenSize = (minBoardSize / 15) * tokenSizeMultiplier
  const tokenSize = zdogHeavy ? baseTokenSize * 1.38 : baseTokenSize
  return (
    <LudoToken
      tokenId={tokenId}
      tokenColor={tokenColor}
      size={tokenSize}
      x={tokenX}
      y={tokenY}
      zIndex={zIndex}
      shouldHighlight={shouldHighlight}
      isClickable={isClickable}
      themeColor={
        themeColors[
          tokenColor === 'red' ? 0 : tokenColor === 'blue' ? 1 : tokenColor === 'green' ? 2 : 3
        ]
      }
      themeColors={themeColors}
      tokenRef={tokenRef}
      piece={pieceId}
    />
  )
})

const LudoPiecesLayer = React.memo(function LudoPiecesLayer({
  minBoardSize,
  isMobile,
  currentPlayerUid,
  currentPlayerColor,
  userId,
  isSpectator,
  colorToToken,
  themeColors,
  selectedTokenId,
  activateTokenSelection,
  dieValue,
}: {
  minBoardSize: number
  isMobile: boolean
  currentPlayerUid: string | null
  currentPlayerColor?: string
  userId: string | undefined
  isSpectator: boolean
  colorToToken: Record<string, string>
  themeColors: string[]
  selectedTokenId: string | null
  activateTokenSelection: boolean
  dieValue: number
}) {
  const tokenRefs = useRef<Map<string, HTMLDivElement | null>>(new Map())
  const tokenRefCallbacks = useRef<Map<string, (el: HTMLDivElement | null) => void>>(new Map())

  const getTokenRefSetter = useCallback((tokenId: string) => {
    const existing = tokenRefCallbacks.current.get(tokenId)
    if (existing) return existing

    const cb = (el: HTMLDivElement | null) => {
      tokenRefs.current.set(tokenId, el)
    }
    tokenRefCallbacks.current.set(tokenId, cb)
    return cb
  }, [])

  return (
    <div className="pieces-layer absolute inset-0 pointer-events-none" style={{ zIndex: 50 }}>
      {TOKEN_IDS.map((tokenId) => (
        <LudoTokenSlot
          key={`piece-wrapper-${tokenId}`}
          tokenId={tokenId}
          minBoardSize={minBoardSize}
          isMobile={isMobile}
          currentPlayerUid={currentPlayerUid}
          currentPlayerColor={currentPlayerColor}
          userId={userId}
          isSpectator={isSpectator}
          colorToToken={colorToToken}
          themeColors={themeColors}
          selectedTokenId={selectedTokenId}
          activateTokenSelection={activateTokenSelection}
          dieValue={dieValue}
          tokenRef={getTokenRefSetter(tokenId)}
        />
      ))}
    </div>
  )
})
;(LudoPiecesLayer as any).whyDidYouRender = false

// ═══════════════════════════════════════════════════════════════════
// MAIN BOARD
// ═══════════════════════════════════════════════════════════════════

interface LudoBoardProps {
  /** When true, player names are not shown on the home corners (e.g. in /tester). */
  hidePlayerNames?: boolean
}

const LudoBoard: React.FC<LudoBoardProps> = ({ hidePlayerNames = false }) => {
  const gameContainerRef = useRef<HTMLDivElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)

  // ─── GRANULAR STORE SELECTORS ──────────────────────────────────
  // Instead of `const ludoStore = useLudoStore()` which subscribes
  // to EVERY store field and triggers re-render on ANY change,
  // we pick only the fields we actually need in render.
  // ────────────────────────────────────────────────────────────────
  // Used to trigger coordinate re-placement only when the logical token
  // positions change (not when coordinates are written back to the store).
  const logicalPositionsKey = useLudoStore((s) => s.positions.map((p) => p.position).join(','))
  const activateTokenSelection = useLudoStore((s) => s.activateTokenSelection)
  const selectedTokenId = useLudoStore((s) => s.selectedTokenId)
  const dieValue = useLudoStore((s) => s.dieValue)
  const ludoPlayers = useLudoStore((s) => s.ludoPlayers)
  const theme = useLudoStore((s) => s.theme)
  const setHighlightedTiles = useLudoStore((s) => s.setHighlightedTiles)
  const setTileDimensions = useLudoStore((s) => s.setTileDimensions)
  const setHomeCoordinates = useLudoStore((s) => s.setHomeCoordinates)
  const getHomeCoordinates = useLudoStore((s) => s.getHomeCoordinates)
  const calculateTokenOffsets = useLudoStore((s) => s.calculateTokenOffsets)
  const setPositions = useLudoStore((s) => s.setPositions)

  const isMobile = useMediaQuery({ maxWidth: 1023 })
  const [boardSize, setBoardSize] = useState(() => getBoardSize(isMobile))
  const [stableCurrentPlayerColor, setStableCurrentPlayerColor] = useState<string | undefined>(undefined)
  const diceRollerRef = useRef<HTMLDivElement>(null)

  // Separate selectors for gameStore too
  const currentPlayerUid = useGameStore((s) => s.currentPlayerUid)
  const gamePlayers = useGameStore((s) => s.players)
  const kickTimerEnd = useGameStore((s) => s.kickTimerEnd)
  const userId = useUserStore((s) => s.user?.id)

  const isSpectator = useMemo(() => {
    if (!userId || gamePlayers.length === 0) return false
    return !gamePlayers.some((p) => p.uid === userId)
  }, [userId, gamePlayers])

  // Drive the active-home UI via a derived value so `LudoHome` can stay memoized and
  // only rerender the corners whose boolean changes.
  const currentPlayerColor = useMemo(() => {
    const player = ludoPlayers.find((p) => p.playerId === currentPlayerUid)
    return player?.color
  }, [ludoPlayers, currentPlayerUid])

  // Avoid one-frame home highlight flicker when store updates arrive out of phase.
  useEffect(() => {
    if (!currentPlayerColor) return
    setStableCurrentPlayerColor((prev) =>
      prev === currentPlayerColor ? prev : currentPlayerColor
    )
  }, [currentPlayerColor])

  // ─── PLAYER NAME LOOKUP (memoized map) ─────────────────────────
  // Build a color→name map once when players change,
  // instead of calling getState().players.find() per render.
  const colorToPlayerName = useMemo(() => {
    const map: Record<string, string> = {}
    for (const p of gamePlayers) {
      if (p.color) map[p.color] = p.name
    }
    return map
  }, [gamePlayers])

  const colorToToken = useMemo(() => {
    const map: Record<string, string> = {}
    for (const p of gamePlayers) {
      if (p.color) map[p.color] = p.token || 'pawn'
    }
    return map
  }, [gamePlayers])

  // ─── TILE HIGHLIGHTING ─────────────────────────────────────────
  useEffect(() => {
    if (activateTokenSelection && currentPlayerUid === userId && !isSpectator) {
      const highlighted = new Set<number>()

      const currentPlayer = ludoPlayers.find(
        (player) => player.playerId === currentPlayerUid
      )

      if (currentPlayer) {
        const currentPlayerColor = currentPlayer.color
        const { positions: positionsNow } = useLudoStore.getState()
        const playerTokens = positionsNow.filter(
          (token) => token.tokenId.split('-')[0] === currentPlayerColor
        )

        for (const token of playerTokens) {
          let canMove = false

          if (token.position === -1) {
            canMove = dieValue === 6
          } else if (token.position >= 0 && token.position < 56) {
            canMove = token.position + dieValue <= 56
          }

          if (canMove && token.position >= 0) {
            const currentBoardTile = ColorPosnToRealPosn(currentPlayerColor, token.position)
            if (typeof currentBoardTile === 'number' && currentBoardTile <= 71) {
              highlighted.add(currentBoardTile)
            }
          }
        }
      }

      setHighlightedTiles(highlighted)
    } else {
      setHighlightedTiles(new Set<number>())
    }
  }, [
    activateTokenSelection,
    dieValue,
    currentPlayerUid,
    userId,
    isSpectator,
    logicalPositionsKey,
    ludoPlayers,
    setHighlightedTiles,
  ])

  // ─── POSITION UPDATER ──────────────────────────────────────────
  // FIX: Previously had a useEffect with NO deps array that ran
  // positionUpdater on EVERY SINGLE RENDER — massive perf killer.
  // Now it only runs when positions actually change.
  const positionUpdater = useCallback(() => {
    const boardRect = boardRef.current?.getBoundingClientRect()
    if (!boardRect) return

    const { positions: positionsSnapshotNow } = useLudoStore.getState()
    const positionsSnapshot = [...positionsSnapshotNow]
    const nextPositions = positionsSnapshot.map((t) => t)
    let didChange = false

    for (let i = 0; i < positionsSnapshot.length; i++) {
      const posn = positionsSnapshot[i]
      const tokenId = posn.tokenId
      const color = tokenId.split('-')[0]

      if (posn.position !== -1 && posn.position < 0) {
        continue
      }

      let gridCoordinates: [number, number] | undefined

      if (posn.position === -1) {
        gridCoordinates = getStartCoordinates(tokenId, boardRect)
      } else if (posn.position === 56) {
        const homeCoords = getHomeCoordinates(color)
        if (!homeCoords || homeCoords[0] === undefined || homeCoords[1] === undefined) {
          continue
        }
        gridCoordinates = homeCoords
      } else {
        const boardPosition = ColorPosnToRealPosn(color, posn.position)
        gridCoordinates =
          typeof boardPosition === 'number'
            ? fetchPositionCoordinates(boardPosition, boardRect)
            : getStartCoordinates(tokenId, boardRect)
      }

      if (!gridCoordinates) continue

      let finalCoordinates = gridCoordinates

      if (posn.position !== -1) {
        const boardPosition = ColorPosnToRealPosn(color, posn.position)

        if (typeof boardPosition === 'number' || posn.position === 56) {
          const offsets = calculateTokenOffsets(
            posn.position === 56 ? 56 : (boardPosition as number),
            tokenId,
            positionsSnapshot,
            color
          )

          finalCoordinates = [
            gridCoordinates[0] + offsets[0],
            gridCoordinates[1] + offsets[1],
          ] as [number, number]
        }
      }

      // Only update if coordinates actually changed
      if (
        !posn.coordinates ||
        posn.coordinates[0] !== finalCoordinates[0] ||
        posn.coordinates[1] !== finalCoordinates[1]
      ) {
        nextPositions[i] = {
          ...posn,
          // Keep logical position intact; only coordinate derived data changes.
          coordinates: finalCoordinates,
        }
        didChange = true
      }
    }
    if (didChange) setPositions(nextPositions)
  }, [getHomeCoordinates, calculateTokenOffsets, setPositions])

  // Run positionUpdater when positions or theme change (theme change = new layout, so re-place tokens)
  useEffect(() => {
    positionUpdater()
  }, [positionUpdater, theme, logicalPositionsKey])

  // ─── BOARD SIZE (single state update path) ─────────────────────
  useEffect(() => {
    const updateBoardSize = () => {
      const next = getBoardSize(isMobile)
      setBoardSize((prev) => (prev === next ? prev : next))
    }

    updateBoardSize()
    window.addEventListener('resize', updateBoardSize)
    return () => {
      window.removeEventListener('resize', updateBoardSize)
    }
  }, [isMobile])

  const minBoardSize = boardSize

  // ─── BOARD MEASUREMENTS (tile dims, home coords) ──────────────
  useEffect(() => {
    const boardRect = boardRef.current?.getBoundingClientRect()
    if (!boardRect) return

    const firstTile = document.querySelector('.ludo-tile-0')
    if (firstTile) {
      const tileRect = firstTile.getBoundingClientRect()
      const tileDimensions: [number, number] = [tileRect.width, tileRect.height]
      setTileDimensions(tileDimensions)
    }

    for (const color of ['blue', 'yellow', 'red', 'green'] as const) {
      const ludohome = document.querySelector(`.ludo-home-${color}`)
      const ludohomeRect = ludohome?.getBoundingClientRect()
      if (ludohomeRect) {
        const widthDivider =
          color === 'blue' ? 4 : color === 'yellow' ? 2 : color === 'red' ? 2 : 1.33
        const heightDivider =
          color === 'blue' ? 2 : color === 'yellow' ? 4 : color === 'red' ? 1.33 : 2
        const homeCoordinates = [
          ludohomeRect.left - boardRect.left + ludohomeRect.width / widthDivider,
          ludohomeRect.top - boardRect.top + ludohomeRect.height / heightDivider,
        ] as [number, number]

        setHomeCoordinates(color, homeCoordinates)
      }
    }
  }, [minBoardSize, theme, setTileDimensions, setHomeCoordinates])

  // Pre-compute theme colors array once (for disco highlight); depend on theme so colors update when theme changes
  const themeColorsArray = useMemo(
    () => {
      const themePalette = THEME_COLORS[theme] || THEME_COLORS.default
      return [themePalette.red, themePalette.blue, themePalette.green, themePalette.yellow]
    },
    [theme]
  )

  // ═══════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════
  return (
    <div
      ref={gameContainerRef}
      className="ludo-board-container w-full flex flex-col items-center justify-center gap-4 py-4 px-0 sm:p-3 sm:h-full mt-4 sm:mt-6 lg:mt-0"
    >
      {isSpectator && <SpectatorBadge maxWidth={minBoardSize} />}

      <div
        ref={boardRef}
        className="ludo-board relative aspect-square bg-gray-900/60 overflow-visible"
        style={{
          width: `${minBoardSize}px`,
          height: `${minBoardSize}px`,
        }}
      >
        <div className="h-full w-full relative mx-auto overflow-visible">
          {POSITIONS.map((position) => (
            <LudoHome
              key={position}
              position={position}
              theme={theme}
              isActiveHome={stableCurrentPlayerColor === POSITION_TO_COLOR[position]}
            />
          ))}
          <LudoCenter theme={theme} />
          <LudoPath theme={theme} />

          {/* Player Labels (hidden in tester via hidePlayerNames) */}
          {!hidePlayerNames &&
            POSITIONS.map((pos) => {
              const color = POSITION_TO_COLOR[pos]
              const playerName = colorToPlayerName[color]
              if (!playerName) return null

              return (
                <PlayerLabel
                  key={`player-label-${pos}`}
                  position={pos}
                  color={color}
                  playerName={playerName}
                />
              )
            })}
        </div>

        <LudoPiecesLayer
          minBoardSize={minBoardSize}
          isMobile={isMobile}
          currentPlayerUid={currentPlayerUid}
          currentPlayerColor={stableCurrentPlayerColor}
          userId={userId}
          isSpectator={isSpectator}
          colorToToken={colorToToken}
          themeColors={themeColorsArray}
          selectedTokenId={selectedTokenId}
          activateTokenSelection={activateTokenSelection}
          dieValue={dieValue}
        />
      </div>

      {/* Kick Timer Display - Mobile Only */}
      {isMobile && kickTimerEnd && (
        <div className="z-50 pointer-events-none w-full flex justify-center py-2">
          <KickTimer />
        </div>
      )}

      {/* Dice Roller - Mobile only; desktop version is rendered in the sidebar below PlayerInfo */}
      {isMobile && (
        <div className="flex justify-center items-center" ref={diceRollerRef}>
          <LudoDiceControls />
        </div>
      )}
    </div>
  )
}

export default React.memo(LudoBoard)
