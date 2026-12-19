import { PositionArranger, getCardSubtype, loadCustomMonopolyTheme, BUILT_IN_MONOPOLY_THEME_IDS } from '@/data/monopolyThemes'
import { rollDice } from '@/games/monopolyLogic'
import useGameStore from '@/stores/gameStore'
import { useMonopolyStore } from '@/stores/monopolyStore'
import React, { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import CornerCard from './board-components/CornerCard'
import DiceRoller, { type DiceRollerRef } from './board-components/DiceRoller'
import MonopolyRow from './board-components/MonopolyRow'
import { useUserStore } from '@/stores/userStore'
import Auction from './board-components/monopoly/Auction'
import SpecialCard from './board-components/monopoly/SpecialCard'
import JailIndicator from './board-components/monopoly/components/JailIndicator'
import GamePiecesLayer from './board-components/monopoly/GamePiecesLayer'
import ActionControls from './board-components/monopoly/ActionControls'
import JailCornerCard from './board-components/monopoly/JailCornerCard'
import JailBarsOverlay from './board-components/monopoly/JailBarsOverlay'
import KickTimer from './board-components/monopoly/KickTimer'
import { getMonopolyTheme } from './board-components/monopoly/themes'
import SpaceBoardBackground from './board-components/monopoly/SpaceBoardBackground'
import { MonopolyBoardLayoutProvider } from './board-components/monopoly/MonopolyBoardSizeContext'
import { buildFlatMonopolyBoardLayoutContext } from './board-components/monopoly/monopolyCardLayout'
import type { MonopolyThemeConfig } from './board-components/monopoly/themes/types'

// Stable empty callback — prevents DiceRoller from re-rendering on every parent render
const noopCallback = () => {}

/** Lower opacity for continent themes — subtle background with nice filters. */
const CONTINENT_BACKGROUND_OPACITY = 0.38
/** Higher opacity for ancient and nature — more visible, immersive background. */
const ANCIENT_NATURE_BACKGROUND_OPACITY = 0.72
const BOARD_SIZE_QUANTUM_PX = 4
/** Must match default `--board-size` in index.css until ResizeObserver updates. */
const DEFAULT_BOARD_PX = 432

/** Theme background image config: centered on board, only a small amount of edges under the cards. No entry for default (no image) or space (uses SpaceBoardBackground). */
const THEME_BOARD_BACKGROUNDS: Record<
  string,
  { image: string; opacity: number; filter?: string; sizePercent?: number }
> = {
  european: {
    image: '/themes/monopoly/european_background.webp',
    opacity: CONTINENT_BACKGROUND_OPACITY,
    filter: 'sepia(0.12) saturate(1.1) brightness(0.92) contrast(1.04)',
    sizePercent: 70,
  },
  american: {
    image: '/themes/monopoly/american_background.webp',
    opacity: CONTINENT_BACKGROUND_OPACITY,
    filter: 'sepia(0.08) saturate(1.06) brightness(0.94) contrast(1.03)',
    sizePercent: 70,
  },
  african: {
    image: '/themes/monopoly/african_background.webp',
    opacity: CONTINENT_BACKGROUND_OPACITY,
    filter: 'sepia(0.2) saturate(1.15) brightness(0.9) contrast(1.05)',
    sizePercent: 70,
  },
  asian: {
    image: '/themes/monopoly/asian_background.webp',
    opacity: CONTINENT_BACKGROUND_OPACITY,
    filter: 'sepia(0.06) saturate(1.08) brightness(0.95) contrast(1.02)',
    sizePercent: 70,
  },
  ancient: {
    image: '/themes/monopoly/ancient_background.webp',
    opacity: ANCIENT_NATURE_BACKGROUND_OPACITY,
    filter: 'sepia(0.2) saturate(1.1) contrast(1.04)',
    sizePercent: 70,
  },
  nature: {
    image: '/themes/monopoly/nature/nature_background.webp',
    opacity: 0.88,
    filter: 'saturate(1.18) hue-rotate(-6deg) contrast(1.02)',
    sizePercent: 70,
  },
}

export interface MonopolyBoardProps {
  /** Theme id (e.g. 'default', 'space'). Falls back to store theme then 'default'. Jail corner is never themed. */
  theme?: string
  /** When true, hides dice roller, kick timer, and action controls (e.g. for theme testing page). */
  hideCenterControls?: boolean
}

const getQuantizedBoardSize = (width: number, height: number) => {
  const horizontalPadding = width >= 640 ? 16 : 0
  const raw = Math.min(width - horizontalPadding * 2, height)
  if (raw <= 0) return 0
  return Math.max(0, Math.round(raw / BOARD_SIZE_QUANTUM_PX) * BOARD_SIZE_QUANTUM_PX)
}

/** Normalized 0–1 in board space — invariant under resize so tokens need no store update on board scale. */
const COORD_NORM_PRECISION = 1e6
const quantizeBoardNorm = (
  [x, y]: [number, number],
  bw: number,
  bh: number,
): [number, number] => {
  if (bw <= 0 || bh <= 0) return [0, 0]
  return [
    Math.round((x / bw) * COORD_NORM_PRECISION) / COORD_NORM_PRECISION,
    Math.round((y / bh) * COORD_NORM_PRECISION) / COORD_NORM_PRECISION,
  ]
}

/**
 * Padding-box origin (viewport) + inner size used to normalize token coords and match CSS
 * `left`/`top` % on `position:absolute` children (same box as `clientWidth`/`clientHeight`).
 *
 * - **Borders**: origin is the inner border corner; size subtracts left/right and top/bottom border from the border box.
 * - **Padding on `.monopoly-board`**: included in `innerW`/`innerH` (same as browser % basis). Card layout lives inside that box.
 * - **Margins** on the board: do not affect this — they only offset the border box in the viewport; rects are already in viewport space.
 */
function getBoardTokenSpaceMetrics(board: HTMLElement): {
  originX: number
  originY: number
  innerW: number
  innerH: number
} {
  const br = board.getBoundingClientRect()
  const st = getComputedStyle(board)
  const bl = parseFloat(st.borderLeftWidth) || 0
  const bt = parseFloat(st.borderTopWidth) || 0
  const brR = parseFloat(st.borderRightWidth) || 0
  const brB = parseFloat(st.borderBottomWidth) || 0

  const originX = br.left + bl
  const originY = br.top + bt

  const fromRectW = Math.max(0, br.width - bl - brR)
  const fromRectH = Math.max(0, br.height - bt - brB)

  let innerW = board.clientWidth
  let innerH = board.clientHeight
  if (!Number.isFinite(innerW) || innerW <= 0) innerW = fromRectW
  if (!Number.isFinite(innerH) || innerH <= 0) innerH = fromRectH
  // Zoom / fractional DPR: prefer rect-derived if layout vs client* disagree.
  if (Math.abs(innerW - fromRectW) > 1.5) innerW = fromRectW
  if (Math.abs(innerH - fromRectH) > 1.5) innerH = fromRectH

  return { originX, originY, innerW, innerH }
}

/** Midpoint of token anchor in padding-box coordinates (origin = top-left of board padding box). */
function getBoardTokenAnchorInPaddingSpace(
  el: Element | null,
  originX: number,
  originY: number,
): [number, number] {
  if (!el) return [0, 0]
  const rect = el.getBoundingClientRect()
  return [
    rect.left - originX + rect.width / 2,
    rect.top - originY + rect.height / 2,
  ]
}

type CornerSlot = { name: string; imagePath: string; position: number }
type MonopolyCornerCardsBundle = { tl: CornerSlot; tr: CornerSlot; br: CornerSlot; bl: CornerSlot }

type ThemeBoardBg = (typeof THEME_BOARD_BACKGROUNDS)[string]

/**
 * Grid + corners + property rows only. Memoized so dice / turn / stage updates do not reconcile
 * GO or street cards (avoids backdrop-filter + layout reads fighting animated center hub).
 */
const MonopolyBoardStaticLayer = memo(function MonopolyBoardStaticLayer({
  themeId,
  themeConfig,
  cornerCards,
  vacationCash,
  vacationCashEnabled,
  themeBoardBackground,
  centerCellStyle,
}: {
  themeId: string
  themeConfig: MonopolyThemeConfig
  cornerCards: MonopolyCornerCardsBundle
  vacationCash: number
  vacationCashEnabled: boolean
  themeBoardBackground: ThemeBoardBg | null
  centerCellStyle?: React.CSSProperties
}) {
  return (
    <>
      {themeId === 'space' && (
        <div className="absolute inset-0 rounded-[inherit] z-0 pointer-events-none">
          <SpaceBoardBackground />
        </div>
      )}

      {themeBoardBackground && (
        <div
          className="absolute inset-0 rounded-[inherit] z-0 pointer-events-none"
          style={{
            backgroundImage: `url(${themeBoardBackground.image})`,
            backgroundSize: `${themeBoardBackground.sizePercent ?? 70}%`,
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            opacity: themeBoardBackground.opacity,
            filter: themeBoardBackground.filter,
          }}
        />
      )}

      <JailIndicator />
      <div className="grid-board absolute inset-0 grid grid-cols-[minmax(0,1fr)_minmax(0,7fr)_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_minmax(0,7fr)_minmax(0,1fr)] gap-0 overflow-visible z-10">
        <div className="corner-cell flex items-center justify-center overflow-visible z-20">
          <CornerCard dirn="tl" name={cornerCards.tl.name} imagePath={cornerCards.tl.imagePath} cornerStyle={themeConfig.corner} />
        </div>

        <div className="top-row-cell flex items-center justify-center overflow-visible z-20">
          <MonopolyRow dirn="top" themeConfig={themeConfig} themeId={themeId} />
        </div>

        <div className="corner-cell flex items-center justify-center overflow-visible z-20">
          <JailCornerCard jailStyle={themeConfig.jail} />
        </div>

        <div className="left-row-cell flex items-center justify-center overflow-visible z-20">
          <MonopolyRow dirn="left" themeConfig={themeConfig} themeId={themeId} />
        </div>

        {/* Empty cell — dice/actions rendered in sibling overlay so this layer stays memo-stable */}
        <div
          className="center-cell flex min-h-0 min-w-0 flex-col justify-center items-center gap-2 sm:gap-4 relative overflow-hidden pointer-events-none z-10"
          style={centerCellStyle}
          aria-hidden
        />

        <div className="right-row-cell flex items-center justify-center overflow-visible z-20">
          <MonopolyRow dirn="right" themeConfig={themeConfig} themeId={themeId} />
        </div>

        <div className="corner-cell flex items-center justify-center overflow-visible z-20">
          <CornerCard dirn="bl" name={cornerCards.bl.name} imagePath={cornerCards.bl.imagePath} cornerStyle={themeConfig.corner} />
        </div>

        <div className="bottom-row-cell flex items-center justify-center overflow-visible z-20">
          <MonopolyRow dirn="bottom" themeConfig={themeConfig} themeId={themeId} />
        </div>

        <div className="corner-cell flex items-center justify-center overflow-visible z-20">
          <CornerCard
            dirn="br"
            name={cornerCards.br.name}
            imagePath={cornerCards.br.imagePath}
            cornerStyle={themeConfig.corner}
            vacationCash={vacationCashEnabled ? vacationCash : undefined}
          />
        </div>
      </div>
    </>
  )
})

/** Subscribes to dice / turn; isolated from static board DOM to stop GO flicker on every roll. */
const MonopolyBoardCenterCluster = forwardRef<DiceRollerRef>(function MonopolyBoardCenterCluster(_, ref) {
  const innerRef = useRef<DiceRollerRef>(null)
  useImperativeHandle(
    ref,
    () => ({
      setCheatValue: (v: [number, number]) => innerRef.current?.setCheatValue(v),
      roll: () => innerRef.current?.roll(),
    }),
    [],
  )

  const diceOne = useMonopolyStore((s) => s.diceValue[0])
  const diceTwo = useMonopolyStore((s) => s.diceValue[1])
  const diceValue = useMemo<[number, number]>(() => [diceOne, diceTwo], [diceOne, diceTwo])
  const userId = useUserStore((s) => s.user.id)
  const currentPlayerUid = useGameStore((s) => s.currentPlayerUid)

  useEffect(() => {
    if (currentPlayerUid !== userId && diceValue[0] > 0 && diceValue[1] > 0) {
      innerRef.current?.setCheatValue(diceValue)
    }
  }, [diceValue, currentPlayerUid, userId])

  return (
    <div className="flex min-h-0 min-w-0 flex-col items-center justify-center gap-1 sm:gap-1.5 pointer-events-none">
      <div className="flex flex-col items-center gap-1 sm:gap-1.5 pointer-events-auto">
        <DiceRoller ref={innerRef} onRoll={rollDice} onRollEnd={noopCallback} dice={diceValue} />
        <KickTimer />
        <ActionControls />
      </div>
    </div>
  )
})
MonopolyBoardCenterCluster.displayName = 'MonopolyBoardCenterCluster'

const MonopolyBoard: React.FC<MonopolyBoardProps> = (props) => {
  const themeId = props.theme ?? useMonopolyStore((state) => state.theme) ?? 'default'
  const themeConfig = useMemo(() => getMonopolyTheme(themeId), [themeId])

  // Track whether a custom theme's card data has been fetched and cached.
  // Built-in themes are always ready immediately; custom themes need an async fetch first.
  const [customThemeReady, setCustomThemeReady] = useState(() => BUILT_IN_MONOPOLY_THEME_IDS.has(themeId))
  const boardVisible = BUILT_IN_MONOPOLY_THEME_IDS.has(themeId) || customThemeReady

  // Preload custom theme from backend so PositionArranger and card data resolve.
  // After the fetch completes we flip customThemeReady → true, which triggers the
  // arrangedCards useMemo to recompute with the now-populated cache.
  useEffect(() => {
    if (!themeId || BUILT_IN_MONOPOLY_THEME_IDS.has(themeId)) {
      setCustomThemeReady(true)
      return
    }
    setCustomThemeReady(false)
    loadCustomMonopolyTheme(themeId)
      .then(() => { setCustomThemeReady(true) })
      .catch(() => { setCustomThemeReady(true) })
  }, [themeId])

  // Clear card coordinates when theme changes so we never show tokens using another theme's layout.
  // Prevents tokens appearing at wrong positions or disappearing when custom theme DOM isn't ready yet.
  useEffect(() => {
    useMonopolyStore.getState().clearCardCoordinates()
  }, [themeId])

  // Dice / current-player live in MonopolyBoardCenterCluster so this shell does not re-render every roll.
  // ✅ PERF FIX: Primitive selectors instead of object selector.
  // Object selector creates new ref every time setSpecialCardDetails is called,
  // even with identical content. Primitives use strict equality.
  const specialTitle = useMonopolyStore((state) => state.specialCardDetails.title)
  const specialDesc = useMonopolyStore((state) => state.specialCardDetails.description)
  const vacationCash = useMonopolyStore((state) => state.vacationCash)
  const vacationCashEnabled = useMonopolyStore((state) => state.vacationCashEnabled)

  // Local state
  const [showSpecialCard, setShowSpecialCard] = useState(false)
  /** Updated only from ResizeObserver — stable across dice / turn store updates → no layout snap. */
  const [boardSizePx, setBoardSizePx] = useState(DEFAULT_BOARD_PX)

  const gameContainerRef = useRef<HTMLDivElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const lastCalculatedSizeRef = useRef<number>(0)
  const diceRollerRef = useRef<DiceRollerRef>(null)
  const resizeRafRef = useRef<number | null>(null)
  /** Debounce board pixel size after first paint — mobile URL bar / scrollbar toggles dvh & width and was resizing the board every scroll frame. */
  const boardResizeDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Get arranged cards using PositionArranger - index = position. customThemeReady is included
  // so this recomputes once the async custom theme fetch has populated the cache.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const arrangedCards = useMemo(() => PositionArranger(themeId), [themeId, customThemeReady])

  // Initialize the cards array in the store for online games (needed for ownership checks).
  // Re-runs whenever arrangedCards changes (including after a custom theme fetch completes).
  useEffect(() => {
    if (arrangedCards.length === 0) return
    const monopolyStore = useMonopolyStore.getState()
    // For custom themes: the first render produces default cards (cache miss). After the async
    // fetch customThemeReady flips and arrangedCards recomputes with the real data — we must
    // overwrite the store then, regardless of whether cards were already set.
    const isCustomTheme = !BUILT_IN_MONOPOLY_THEME_IDS.has(themeId)
    if (monopolyStore.cards.length === 0 || isCustomTheme) {
      monopolyStore.setCards(arrangedCards.map((card, idx) => ({
        position: idx,
        coordinates: [0, 0] as [number, number],
        cardName: card.name,
        cardType: card.icon === 'corner' ? 'corner' : card.icon === 'special' ? 'special' : 'city',
        price: card.price,
        icon: card.icon,
        country: card.icon,
        subtype: getCardSubtype(card),
      })))
    }
  }, [arrangedCards, themeId])

  // Find position indexes by card name - screen positions are FIXED by name
  // GO → always top-left, Jail → always top-right, Vacation → always bottom-right, Go to jail → always bottom-left
  const cornerPositions = useMemo(() => ({
    go: arrangedCards.findIndex(c => c?.name === 'GO'),
    jail: arrangedCards.findIndex(c => c?.name === 'Jail'),
    vacation: arrangedCards.findIndex(c => c?.name === 'Vacation'),
    goToJail: arrangedCards.findIndex(c => c?.name === 'Go to jail'),
  }), [arrangedCards])

  // Corner cards with fixed screen positions and dynamic position indexes
  const cornerCards = useMemo(() => ({
    tl: { name: 'GO', imagePath: '/start.webp', position: cornerPositions.go },
    tr: { name: 'Jail', imagePath: '/jail.webp', position: cornerPositions.jail },
    br: { name: 'Vacation', imagePath: '/vacation.webp', position: cornerPositions.vacation },
    bl: { name: 'Go to jail', imagePath: '/gotojail.webp', position: cornerPositions.goToJail },
  }), [cornerPositions])

  const calculateAllCardCoordinates = useCallback(() => {
    if (!boardRef.current) return

    const board = boardRef.current
    const { originX, originY, innerW, innerH } = getBoardTokenSpaceMetrics(board)
    if (innerW <= 0 || innerH <= 0) return

    const newCoordinates = new Map<number, [number, number]>()

    // Helper to add coordinate for query selector
    const addCoord = (selector: string, position: number) => {
        if (position === -1) return
        const el = board.querySelector(selector)
        const target = el?.querySelector('.monopoly-token-midpoint') ?? el
        if (target) {
          newCoordinates.set(
            position,
            quantizeBoardNorm(
              getBoardTokenAnchorInPaddingSpace(target, originX, originY),
              innerW,
              innerH,
            ),
          )
        }
    }

    addCoord('.corner-card-tl', cornerPositions.go)
    addCoord('.corner-card-tr', cornerPositions.jail)
    addCoord('.corner-card-br', cornerPositions.vacation)
    addCoord('.corner-card-bl', cornerPositions.goToJail)

    const processCards = (selector: string, startPos: number) => {
        if (startPos < 0) return
        const cards = board.querySelectorAll(selector)
        cards?.forEach((card, index) => {
             const position = startPos + index
             const target = card.querySelector('.monopoly-token-midpoint') ?? card
             newCoordinates.set(
               position,
               quantizeBoardNorm(
                 getBoardTokenAnchorInPaddingSpace(target, originX, originY),
                 innerW,
                 innerH,
               ),
             )
        })
    }

    // Theme-agnostic: row start positions come only from corner indices (same as MonopolyRow’s getStartPosition).
    // Works for any layout — same or different row lengths, built-in or custom themes.
    const topStart = cornerPositions.go >= 0 ? cornerPositions.go + 1 : -1
    const rightStart = cornerPositions.jail >= 0 ? cornerPositions.jail + 1 : -1
    const bottomStart = cornerPositions.vacation >= 0 ? cornerPositions.vacation + 1 : -1
    const leftStart = cornerPositions.goToJail >= 0 ? cornerPositions.goToJail + 1 : -1
    processCards('.card-top', topStart)
    processCards('.card-right', rightStart)
    processCards('.card-bottom', bottomStart)
    processCards('.card-left', leftStart)

    // Only update when we have a complete set for this theme’s board length (avoids partial map / disappearing tokens).
    const expectedCount = arrangedCards.length
    if (expectedCount > 0 && newCoordinates.size >= expectedCount) {
      const currentCoordinates = useMonopolyStore.getState().cardCoordinates
      let changed = false
      if (currentCoordinates.size !== newCoordinates.size) {
        changed = true
      } else {
        for (const [key, val] of newCoordinates.entries()) {
          const prev = currentCoordinates.get(key)
          if (
            !prev ||
            Math.abs(prev[0] - val[0]) > 1e-5 ||
            Math.abs(prev[1] - val[1]) > 1e-5
          ) {
            changed = true
            break
          }
        }
      }
      
      if (changed) {
        useMonopolyStore.setState({ cardCoordinates: newCoordinates })
      }
    }
  }, [cornerPositions, arrangedCards.length])

  // After the board’s pixel size commits, re-measure anchors so % token placement matches cells.
  useEffect(() => {
    let raf2: number | null = null
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        calculateAllCardCoordinates()
      })
    })
    return () => {
      cancelAnimationFrame(raf1)
      if (raf2 != null) cancelAnimationFrame(raf2)
    }
  }, [boardSizePx, themeId, calculateAllCardCoordinates])

  // Expose visual viewport / window size on `.monopoly-board` for token clamps (mobile URL bar, rotation).
  useEffect(() => {
    if (!boardVisible) return

    const syncViewportCss = () => {
      const node = boardRef.current
      if (!node) return
      const vv = window.visualViewport
      const vw = Math.max(0, vv?.width ?? window.innerWidth)
      const vh = Math.max(0, vv?.height ?? window.innerHeight)
      node.style.setProperty('--viewport-width', `${vw}px`)
      node.style.setProperty('--viewport-height', `${vh}px`)
      node.style.setProperty('--viewport-min', `${Math.min(vw, vh)}px`)
    }

    let rafInner: number | null = null
    const rafOuter = requestAnimationFrame(() => {
      rafInner = requestAnimationFrame(syncViewportCss)
    })

    const vv = window.visualViewport
    vv?.addEventListener('resize', syncViewportCss)
    vv?.addEventListener('scroll', syncViewportCss)
    window.addEventListener('resize', syncViewportCss)

    return () => {
      cancelAnimationFrame(rafOuter)
      if (rafInner != null) cancelAnimationFrame(rafInner)
      vv?.removeEventListener('resize', syncViewportCss)
      vv?.removeEventListener('scroll', syncViewportCss)
      window.removeEventListener('resize', syncViewportCss)
    }
  }, [boardVisible, boardSizePx, themeId])

  // Keep layout sizing in CSS variables so browser layout handles resize without
  // pushing width/height props through board children.
  useEffect(() => {
    const el = gameContainerRef.current
    if (!el) return

    const applyBoardSize = (nextMinBoardSize: number) => {
      lastCalculatedSizeRef.current = nextMinBoardSize
      setBoardSizePx(nextMinBoardSize)
      // Token midpoints are stored normalized (0–1); no cardCoordinates recalc on resize.
    }

    const scheduleUpdateSize = () => {
      if (resizeRafRef.current != null) return
      resizeRafRef.current = requestAnimationFrame(() => {
        resizeRafRef.current = null
        const w = el.offsetWidth
        const h = el.offsetHeight
        if (w <= 0 || h <= 0) return
        const nextMinBoardSize = getQuantizedBoardSize(w, h)
        if (nextMinBoardSize <= 0) return

        const prevSize = lastCalculatedSizeRef.current
        if (prevSize === nextMinBoardSize) return

        // First measurement: apply immediately so the board paints at the correct size.
        if (prevSize === 0) {
          applyBoardSize(nextMinBoardSize)
          return
        }

        // ≥2 quantum steps = real layout change (rotate, split view) — apply now.
        const deltaSteps = Math.abs(nextMinBoardSize - prevSize) / BOARD_SIZE_QUANTUM_PX
        if (deltaSteps >= 2) {
          if (boardResizeDebounceRef.current != null) {
            clearTimeout(boardResizeDebounceRef.current)
            boardResizeDebounceRef.current = null
          }
          applyBoardSize(nextMinBoardSize)
          return
        }

        // Single-step jitter: scrollbar / dvh toggles while scrolling — debounce so the board
        // does not resize every frame (looks like parts disappearing).
        if (boardResizeDebounceRef.current != null) {
          clearTimeout(boardResizeDebounceRef.current)
        }
        boardResizeDebounceRef.current = setTimeout(() => {
          boardResizeDebounceRef.current = null
          const w2 = el.offsetWidth
          const h2 = el.offsetHeight
          if (w2 <= 0 || h2 <= 0) return
          const settled = getQuantizedBoardSize(w2, h2)
          if (settled <= 0 || settled === lastCalculatedSizeRef.current) return
          applyBoardSize(settled)
        }, 180)
      })
    }

    scheduleUpdateSize()

    const ro = new ResizeObserver(() => {
      scheduleUpdateSize()
    })
    ro.observe(el)

    return () => {
      ro.disconnect()
      if (resizeRafRef.current != null) cancelAnimationFrame(resizeRafRef.current)
      resizeRafRef.current = null
      if (boardResizeDebounceRef.current != null) {
        clearTimeout(boardResizeDebounceRef.current)
        boardResizeDebounceRef.current = null
      }
    }
  }, [calculateAllCardCoordinates])

  // For custom themes: recalculate card coordinates after the async fetch completes.
  // DOM may not be ready on first paint, so retry until we have a full set (tokens otherwise disappear).
  useEffect(() => {
    if (!boardRef.current) return
    calculateAllCardCoordinates()
  }, [calculateAllCardCoordinates, arrangedCards.length, cornerPositions])

  useEffect(() => {
    if (!customThemeReady || BUILT_IN_MONOPOLY_THEME_IDS.has(themeId)) return
    lastCalculatedSizeRef.current = 0
    const expectedCount = arrangedCards.length
    if (expectedCount === 0) return

    let cancelled = false
    let attempt = 0
    let timeoutId: ReturnType<typeof setTimeout> | null = null
    const maxAttempts = 20
    const retryDelayMs = 80

    const tryCalculate = () => {
      if (cancelled) return
      calculateAllCardCoordinates()
      attempt += 1
      const currentSize = useMonopolyStore.getState().cardCoordinates.size
      if (currentSize >= expectedCount || attempt >= maxAttempts) return
      timeoutId = setTimeout(tryCalculate, retryDelayMs)
    }

    timeoutId = setTimeout(tryCalculate, 150)
    return () => {
      cancelled = true
      if (timeoutId != null) clearTimeout(timeoutId)
    }
  }, [customThemeReady, themeId, calculateAllCardCoordinates, arrangedCards.length])

  // Center-cell background: only when theme config provides one (e.g. custom gradient). Theme images use THEME_BOARD_BACKGROUNDS layer below.
  const centerCellStyle = useMemo((): React.CSSProperties | undefined => {
    if (themeConfig.board?.centerBackground) {
      return { background: themeConfig.board.centerBackground }
    }
    return undefined
  }, [themeConfig.board?.centerBackground])

  const themeBoardBackground = useMemo(() => {
    if (themeId === 'default' || themeId === 'space') return null
    return THEME_BOARD_BACKGROUNDS[themeId] ?? null
  }, [themeId])

  /**
   * Single memoized board surface style: size + theme chrome + --board-size.
   * `boardSizePx` only changes on resize, so dice/end-turn re-renders reuse this object
   * and React does not rewrite width/--board-size (fixes GO corner flicker).
   */
  const stripLayoutForTokens = useMemo(
    () => buildFlatMonopolyBoardLayoutContext(boardSizePx, themeId),
    [boardSizePx, themeId],
  )

  const boardSurfaceStyle = useMemo((): React.CSSProperties => {
    const b = themeConfig.board
    const cw = Math.min(
      stripLayoutForTokens.topCellWidth,
      stripLayoutForTokens.rightCellWidth,
      stripLayoutForTokens.bottomCellWidth,
      stripLayoutForTokens.leftCellWidth,
    )
    const ch = stripLayoutForTokens.topCellHeight
    return {
      width: boardSizePx,
      height: boardSizePx,
      // Custom property for calc() in CSS (card strips, tokens)
      ['--board-size' as string]: `${boardSizePx}px`,
      // Actual strip tile size (70% band / n) — not board/11; keeps tokens centered in-cell visually.
      ['--monopoly-cell-w' as string]: `${cw}px`,
      ['--monopoly-cell-h' as string]: `${ch}px`,
      borderRadius: b?.boardBorderRadius ?? 0,
      ...(b?.boardBorder ? { border: b.boardBorder } : {}),
      ...(b?.boardBoxShadow ? { boxShadow: b.boardBoxShadow } : {}),
    }
  }, [themeConfig.board, boardSizePx, stripLayoutForTokens])

  // GAME LOGIC AREA

  useEffect(() => {
    if (specialTitle !== "" || specialDesc !== "") {
      setShowSpecialCard(true);
      const timer = setTimeout(() => {
        setShowSpecialCard(false);
        // Clean up store after animation
        useMonopolyStore.getState().setSpecialCardDetails({
          title: "",
          description: "",
        });
      }, 3200);
      return () => clearTimeout(timer);
    } else {
      setShowSpecialCard(false);
    }
  }, [specialTitle, specialDesc]);

  // For custom themes: hold rendering until the theme data is fetched.
  // This prevents a flash of the default board layout on page refresh.
  // SpecialCard is always included so Surprise/Treasure popups are never lost
  // during the brief loading window (the dismiss timer runs regardless of mount state).
  if (!customThemeReady && !BUILT_IN_MONOPOLY_THEME_IDS.has(themeId)) {
    return (
      <div className="relative w-full h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-white/60">
          <svg className="animate-spin w-10 h-10 text-white/50" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
          <span className="text-sm font-medium tracking-wide">Loading board…</span>
        </div>
        <SpecialCard show={showSpecialCard} />
      </div>
    )
  }

  return (
    <div
      ref={gameContainerRef}
      className="monopoly-board-container relative flex h-full w-full items-start justify-center pt-0 sm:px-2"
      style={
        themeConfig.board?.containerBackground
          ? { background: themeConfig.board.containerBackground }
          : undefined
      }
    >
      <div
        ref={boardRef}
        className="monopoly-board relative aspect-square overflow-hidden"
        style={boardSurfaceStyle}
      >
        <MonopolyBoardLayoutProvider boardSizePx={boardSizePx} themeId={themeId}>
          <MonopolyBoardStaticLayer
            themeId={themeId}
            themeConfig={themeConfig}
            cornerCards={cornerCards}
            vacationCash={vacationCash}
            vacationCashEnabled={vacationCashEnabled}
            themeBoardBackground={themeBoardBackground}
            centerCellStyle={centerCellStyle}
          />

          {!props.hideCenterControls && (
            <div className="absolute inset-0 z-[15] flex items-center justify-center pointer-events-none">
              <MonopolyBoardCenterCluster ref={diceRollerRef} />
            </div>
          )}

          {/* Auction overlay */}
          <Auction />

          {/* Optimised Game Pieces Layer */}
          <GamePiecesLayer />

          {/* Jail bars overlay - renders on top of jailed tokens but below visiting tokens */}
          <JailBarsOverlay jailStyle={themeConfig.jail} />

          <SpecialCard show={showSpecialCard} />
        </MonopolyBoardLayoutProvider>
      </div>
    </div>
  )
}

export default React.memo(MonopolyBoard)
