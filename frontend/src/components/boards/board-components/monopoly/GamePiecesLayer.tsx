import { memo, useEffect, useMemo } from 'react'
import { useMonopolyStore } from '@/stores/monopolyStore'
import useGameStore from '@/stores/gameStore'
import GamePiece from '@/components/GamePiece'
import { GetJailPosition } from '@/data/monopolyThemes'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

const MOBILE_BOARD_CUTOFF = 520

const MONOPOLY_TOKEN_ANIMATION_PRESETS = {
  desktop: {
    perStepMs: 52,
    minMs: 320,
    maxMs: 1000,
    moveEasing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
    settleMs: 420,
    advanceDelayMs: 16,
    clearBufferMs: 32,
  },
  mobile: {
    perStepMs: 34,
    minMs: 200,
    maxMs: 640,
    moveEasing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    settleMs: 260,
    advanceDelayMs: 16,
    clearBufferMs: 20,
  },
} as const

const getMoveDurationMs = (pathLength: number, isMobile: boolean) => {
  const preset = isMobile
    ? MONOPOLY_TOKEN_ANIMATION_PRESETS.mobile
    : MONOPOLY_TOKEN_ANIMATION_PRESETS.desktop
  return Math.min(preset.maxMs, Math.max(preset.minMs, preset.perStepMs * pathLength))
}

/** Read once per effect run — no React state on resize. */
const getIsMobileBoardViewport = () =>
  typeof window !== 'undefined' &&
  window.matchMedia(`(max-width: ${MOBILE_BOARD_CUTOFF}px)`).matches

const outOfJailKeyframes = `
  @keyframes monopoly-token-out-of-jail {
    0% { transform: translate(-50%, -50%) scale(1); }
    50% { transform: translate(-50%, -50%) scale(1.15); }
    100% { transform: translate(-50%, -50%) scale(1); }
  }
`

const PLAYER_COLORS: Record<string, string> = {
  red: '#ef4444',
  blue: '#3b82f6',
  green: '#22c55e',
  yellow: '#eab308',
}

const OFFSET_PATTERNS: Record<number, [number, number][]> = {
  2: [[-0.7, 0], [0.7, 0]],
  3: [[0, -0.6], [-0.5, 0.4], [0.5, 0.4]],
  4: [[0, -0.55], [-0.55, 0], [0.55, 0], [0, 0.55]],
}

/** Stable empty list — avoids new [] references when no stack. */
const EMPTY_PLAYER_IDS: string[] = []

/** Stack spread scales with board; cap with `--viewport-min` when set (MonopolyBoard syncs from visualViewport). */
const STACK_OFFSET_CLAMP =
  'clamp(4px, calc(var(--board-size, 432px) * 0.018), min(16px, calc(var(--viewport-min, min(100vw, 100dvh)) * 0.045)))'

/**
 * Size vs **actual** strip cells (`--monopoly-cell-w/h` on `.monopoly-board`), not global `--card-width` (= board/11).
 * Also capped vs `--viewport-min` so tokens stay sane when the board is large on a small screen.
 */
const TOKEN_BOX_CSS =
  'clamp(12px, min(calc(var(--monopoly-cell-w, var(--card-width, 39px)) * 0.56), calc(var(--monopoly-cell-h, var(--card-height, 65px)) * 0.72)), min(40px, calc(var(--board-size, 432px) * 0.102), calc(var(--viewport-min, min(100vw, 100dvh)) * 0.095)))'

/** Zdog canvas tokens (star, bee) read small at the same box as SVG pawns — slightly larger cap. */
const TOKEN_BOX_CSS_ZDOG =
  'clamp(14px, min(calc(var(--monopoly-cell-w, var(--card-width, 39px)) * 0.72), calc(var(--monopoly-cell-h, var(--card-height, 65px)) * 0.88)), min(52px, calc(var(--board-size, 432px) * 0.122), calc(var(--viewport-min, min(100vw, 100dvh)) * 0.118)))'

const TOKEN_WRAPPER_STYLE: React.CSSProperties = {
  width: TOKEN_BOX_CSS,
  height: TOKEN_BOX_CSS,
  maxWidth: TOKEN_BOX_CSS,
  maxHeight: TOKEN_BOX_CSS,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
  flexShrink: 0,
  boxSizing: 'border-box',
}

const TOKEN_WRAPPER_STYLE_ZDOG: React.CSSProperties = {
  ...TOKEN_WRAPPER_STYLE,
  width: TOKEN_BOX_CSS_ZDOG,
  height: TOKEN_BOX_CSS_ZDOG,
  maxWidth: TOKEN_BOX_CSS_ZDOG,
  maxHeight: TOKEN_BOX_CSS_ZDOG,
}

/** ViewBox stroke detail; SVG fills TOKEN_BOX via pieceStyleFillsParent. */
const TOKEN_RENDER_SIZE = 34
const TOKEN_RENDER_SIZE_ZDOG = 52

const isZdogBoardPiece = (id: string) => id === 'star' || id === 'bee'

type MonopolySnapshot = ReturnType<typeof useMonopolyStore.getState>

function selectStackFingerprintAtPosition(state: MonopolySnapshot, positionForGrouping: number): string {
  const gamePlayers = useGameStore.getState().players
  const tm = state.tokenMovePath
  const ids: string[] = []
  for (const p of state.monopolyPlayers) {
    if (gamePlayers.find((gp) => gp.uid === p.playerId)?.isBankrupt) continue
    const grpPos = tm?.playerId === p.playerId && tm.path.length > 0 ? tm.path[0] : p.position
    if (grpPos === positionForGrouping) ids.push(p.playerId)
  }
  ids.sort()
  return ids.join('|')
}

const ConnectedGamePiece = memo(
  ({
    playerId,
    renderOnlyJailed,
    renderOnlyFree,
  }: {
    playerId: string
    renderOnlyJailed?: boolean
    renderOnlyFree?: boolean
  }) => {
    const hasPlayer = useMonopolyStore((state) =>
      state.monopolyPlayers.some((p) => p.playerId === playerId),
    )
    const playerPosition = useMonopolyStore(
      (state) => state.monopolyPlayers.find((p) => p.playerId === playerId)?.position ?? 0,
    )
    const isBankrupt = useGameStore((state) => state.players.find((p) => p.uid === playerId)?.isBankrupt)

    // Primitives only — avoid `players.find` object reference churn from WDYR / parent re-renders.
    const tokenColor = useGameStore((state) => {
      const c = state.players.find((p) => p.uid === playerId)?.color
      return c ? (PLAYER_COLORS[c] || c) : PLAYER_COLORS.red
    })
    const tokenName = useGameStore(
      (state) => state.players.find((p) => p.uid === playerId)?.name ?? 'Unknown',
    )
    const tokenIcon = useGameStore(
      (state) => state.players.find((p) => p.uid === playerId)?.token ?? 'pawn',
    )

    const tokenPathKeyForMe = useMonopolyStore((state) => {
      const tm = state.tokenMovePath
      if (!tm || tm.playerId !== playerId || tm.path.length === 0) return ''
      return `${tm.stepIndex}|${tm.path.join(',')}`
    })

    const tokenPathForMe = useMemo<number[]>(() => {
      if (!tokenPathKeyForMe) return []
      const [, rawPath = ''] = tokenPathKeyForMe.split('|')
      return rawPath
        .split(',')
        .filter(Boolean)
        .map((v) => Number(v))
        .filter((v) => Number.isFinite(v))
    }, [tokenPathKeyForMe])

    const stepIndexForMe = useMemo(() => {
      if (!tokenPathKeyForMe) return 0
      const [rawStep = '0'] = tokenPathKeyForMe.split('|')
      const step = Number(rawStep)
      return Number.isFinite(step) ? step : 0
    }, [tokenPathKeyForMe])

    const hasTokenPathForMe = tokenPathForMe.length > 0
    const displayPosition = hasTokenPathForMe
      ? tokenPathForMe[Math.min(stepIndexForMe, tokenPathForMe.length - 1)]
      : playerPosition

    const positionForGrouping = hasTokenPathForMe ? tokenPathForMe[0] : playerPosition

    // Normalized 0–1 board fractions — stable across resize (no store churn from px drift).
    const coordsKey = useMonopolyStore((state) => {
      const c = state.cardCoordinates.get(displayPosition)
      if (!c || c.length < 2) return ''
      return `${c[0]},${c[1]}`
    })

    const tokenXY = useMemo(() => {
      if (!coordsKey) return null
      const [xs, ys] = coordsKey.split(',')
      const nx = Number(xs)
      const ny = Number(ys)
      if (!Number.isFinite(nx) || !Number.isFinite(ny)) return null
      // Legacy pixel tuples (pre-normalized store) — hide until MonopolyBoard recomputes.
      if (nx > 1.5 || ny > 1.5) return null
      return { nx, ny }
    }, [coordsKey])

    const theme = useMonopolyStore((state) => state.theme) ?? 'default'
    const jailPosition = GetJailPosition(theme)
    const isAtJail = displayPosition === jailPosition
    const playerJailTurns = useMonopolyStore(
      (state) => state.jailAggregate?.find((j) => j.playerUid === playerId)?.aggregate ?? 0,
    )
    const isJailed = isAtJail && playerJailTurns > 0

    const stackFingerprint = useMonopolyStore((state) =>
      selectStackFingerprintAtPosition(state, positionForGrouping),
    )

    const { playerCount, playerIndex } = useMemo(() => {
      if (!stackFingerprint) return { playerCount: 0, playerIndex: -1 }
      const parts = stackFingerprint.split('|').filter(Boolean)
      return { playerCount: parts.length, playerIndex: parts.indexOf(playerId) }
    }, [stackFingerprint, playerId])

    const freedFromJailPlayerId = useMonopolyStore((state) => state.freedFromJailPlayerId)

    if (!hasPlayer || isBankrupt || !tokenXY) return null
    const { nx, ny } = tokenXY

    if (renderOnlyJailed && !isJailed) return null
    if (renderOnlyFree && isJailed) return null

    let transform: string
    // Position via % of board layer; transform only stack offsets + centering (resize-stable).
    if (playerCount >= 2 && playerIndex !== -1) {
      if (playerCount <= 4 && OFFSET_PATTERNS[playerCount]?.[playerIndex]) {
        const [mx, my] = OFFSET_PATTERNS[playerCount][playerIndex]
        transform = `translate3d(calc(${mx} * ${STACK_OFFSET_CLAMP}), calc(${my} * ${STACK_OFFSET_CLAMP}), 0) translate(-50%, -50%)`
      } else {
        const angleStep = (2 * Math.PI) / playerCount
        const angle = playerIndex * angleStep - Math.PI / 2
        const fx = Math.cos(angle) * 0.75
        const fy = Math.sin(angle) * 0.75
        transform = `translate3d(calc(${fx} * ${STACK_OFFSET_CLAMP}), calc(${fy} * ${STACK_OFFSET_CLAMP}), 0) translate(-50%, -50%)`
      }
    } else {
      transform = 'translate(-50%, -50%)'
    }

    const zdogHeavy = isZdogBoardPiece(tokenIcon)
    const pieceInner = (
      <div style={zdogHeavy ? TOKEN_WRAPPER_STYLE_ZDOG : TOKEN_WRAPPER_STYLE}>
        <GamePiece
          piece={tokenIcon as any}
          color={tokenColor}
          size={zdogHeavy ? TOKEN_RENDER_SIZE_ZDOG : TOKEN_RENDER_SIZE}
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    )

    if (isJailed) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div
              className="monopoly-token"
              style={{
                position: 'absolute',
                left: `${nx * 100}%`,
                top: `${ny * 100}%`,
                transform,
                transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                willChange: 'transform',
                pointerEvents: 'auto',
                cursor: 'pointer',
                filter: 'brightness(0.8) saturate(0.75)',
              }}
            >
              {pieceInner}
            </div>
          </TooltipTrigger>
          <TooltipContent side="top" className="z-[60]">
            <p>{tokenName}</p>
          </TooltipContent>
        </Tooltip>
      )
    }

    const isJustFreed = freedFromJailPlayerId === playerId
    const isMoving = tokenPathForMe.length > 1
    const isMobileViewport = getIsMobileBoardViewport()
    const animationPreset = isMobileViewport
      ? MONOPOLY_TOKEN_ANIMATION_PRESETS.mobile
      : MONOPOLY_TOKEN_ANIMATION_PRESETS.desktop
    const transitionMs = isMoving
      ? getMoveDurationMs(tokenPathForMe.length, isMobileViewport)
      : animationPreset.settleMs
    const transition = isJustFreed
      ? 'none'
      : `transform ${transitionMs}ms ${animationPreset.moveEasing}`

    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className="monopoly-token"
            style={{
              position: 'absolute',
              left: `${nx * 100}%`,
              top: `${ny * 100}%`,
              transform,
              transition,
              willChange: 'transform',
              pointerEvents: 'auto',
              cursor: 'pointer',
              ...(isJustFreed ? { animation: 'monopoly-token-out-of-jail 0.5s ease-out' } : {}),
            }}
          >
            {pieceInner}
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="z-[60]">
          <p>{tokenName}</p>
        </TooltipContent>
      </Tooltip>
    )
  },
)
ConnectedGamePiece.displayName = 'ConnectedGamePiece'

const GamePiecesLayer = memo(() => {
  const tokenMovePathMoveKey = useMonopolyStore((state) => {
    const tm = state.tokenMovePath
    if (!tm) return null
    return `${tm.playerId}:${tm.path.length}:${tm.path.join(',')}`
  })
  const advanceTokenToEnd = useMonopolyStore((state) => state.advanceTokenToEnd)
  const setTokenMovePath = useMonopolyStore((state) => state.setTokenMovePath)

  useEffect(() => {
    if (!tokenMovePathMoveKey) return
    const tm = useMonopolyStore.getState().tokenMovePath
    if (!tm || tm.path.length <= 1) return

    const isMobile = getIsMobileBoardViewport()
    const animationPreset = isMobile
      ? MONOPOLY_TOKEN_ANIMATION_PRESETS.mobile
      : MONOPOLY_TOKEN_ANIMATION_PRESETS.desktop
    const durationMs = getMoveDurationMs(tm.path.length, isMobile)
    const tAdvance = setTimeout(() => advanceTokenToEnd(), animationPreset.advanceDelayMs)
    const tClear = setTimeout(() => setTokenMovePath(null), durationMs + animationPreset.clearBufferMs)
    return () => {
      clearTimeout(tAdvance)
      clearTimeout(tClear)
    }
  }, [tokenMovePathMoveKey, advanceTokenToEnd, setTokenMovePath])

  const activePlayerIdsKey = useMonopolyStore((state) =>
    [...state.monopolyPlayers.map((p) => p.playerId)].sort().join('|'),
  )

  const ids = useMemo(
    () => (activePlayerIdsKey ? activePlayerIdsKey.split('|').filter(Boolean) : EMPTY_PLAYER_IDS),
    [activePlayerIdsKey],
  )

  if (ids.length === 0) {
    return <div className="pieces-layer absolute inset-0 pointer-events-none" style={{ zIndex: 50 }} />
  }

  return (
    <>
      <style>{outOfJailKeyframes}</style>
      <div className="pieces-layer-jailed absolute inset-0 pointer-events-none" style={{ zIndex: 52 }}>
        {ids.map((id) => (
          <ConnectedGamePiece key={`jailed-${id}`} playerId={id} renderOnlyJailed />
        ))}
      </div>
      <div className="pieces-layer-free absolute inset-0 pointer-events-none" style={{ zIndex: 58 }}>
        {ids.map((id) => (
          <ConnectedGamePiece key={`free-${id}`} playerId={id} renderOnlyFree />
        ))}
      </div>
    </>
  )
})

GamePiecesLayer.displayName = 'GamePiecesLayer'

export default GamePiecesLayer
