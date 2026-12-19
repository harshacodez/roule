import { getCardDataByDirection } from '@/data/monopolyThemes'

/**
 * Must stay in sync with MonopolyRow: inner strip `width: 70%`, row band `h-[15%]`.
 * SmartTitle needs these pixel sizes (not global `--card-width` = board/11).
 */
export const MONOPOLY_STRIP_WIDTH_FRAC = 0.7
export const MONOPOLY_ROW_BAND_HEIGHT_FRAC = 0.15

const STRIP_DIRECTIONS = ['top', 'right', 'bottom', 'left'] as const
export type MonopolyStripDirection = (typeof STRIP_DIRECTIONS)[number]

/**
 * Strip tiles share one size when every side has the same number of properties (built-in themes).
 * If counts differ, `cellsByDirection` lists each side — sizes are shared by reference when two sides
 * have the same card count (one divide per distinct n, not four).
 */
export type MonopolyBoardStripLayout = Readonly<{
  uniformCell: Readonly<{ width: number; height: number }> | null
  cellsByDirection: Readonly<
    Record<MonopolyStripDirection, Readonly<{ width: number; height: number }>>
  > | null
}>

function freezeStripCell(
  stripW: number,
  bandH: number,
  n: number,
): Readonly<{ width: number; height: number }> {
  const k = Math.max(1, n)
  return Object.freeze({
    width: Math.round(stripW / k),
    height: bandH,
  })
}

/** One frozen cell per distinct property-count n (at most four). */
function cellsByDirectionFromCounts(
  stripW: number,
  bandH: number,
  nTop: number,
  nRight: number,
  nBottom: number,
  nLeft: number,
): Readonly<Record<MonopolyStripDirection, Readonly<{ width: number; height: number }>>> {
  const raw = [nTop, nRight, nBottom, nLeft]
  const uniqueN = [...new Set(raw.map((n) => Math.max(1, n)))]
  const byN = new Map<number, Readonly<{ width: number; height: number }>>()
  for (const n of uniqueN) {
    byN.set(n, freezeStripCell(stripW, bandH, n))
  }

  return Object.freeze({
    top: byN.get(Math.max(1, nTop))!,
    right: byN.get(Math.max(1, nRight))!,
    bottom: byN.get(Math.max(1, nBottom))!,
    left: byN.get(Math.max(1, nLeft))!,
  })
}

/**
 * Called once per board resize + theme.
 * - All sides same count → one divide, `uniformCell` only.
 * - Mixed counts → one divide per **distinct** row length (e.g. top=bottom=9, left=right=7 → 2 divides, shared refs).
 */
export function computeMonopolyBoardStripLayout(
  boardSizePx: number,
  themeId: string,
): MonopolyBoardStripLayout {
  const bandH = Math.round(Math.max(0, boardSizePx) * MONOPOLY_ROW_BAND_HEIGHT_FRAC)
  const stripW = Math.max(0, boardSizePx) * MONOPOLY_STRIP_WIDTH_FRAC

  const nTop = Math.max(1, (getCardDataByDirection('top', themeId) || []).length)
  const nRight = Math.max(1, (getCardDataByDirection('right', themeId) || []).length)
  const nBottom = Math.max(1, (getCardDataByDirection('bottom', themeId) || []).length)
  const nLeft = Math.max(1, (getCardDataByDirection('left', themeId) || []).length)

  if (nTop === nRight && nRight === nBottom && nBottom === nLeft) {
    return Object.freeze({
      uniformCell: freezeStripCell(stripW, bandH, nTop),
      cellsByDirection: null,
    })
  }

  return Object.freeze({
    uniformCell: null,
    cellsByDirection: cellsByDirectionFromCounts(stripW, bandH, nTop, nRight, nBottom, nLeft),
  })
}

/**
 * Flat primitives only — no nested `strip` object in context (stable `useMemo` identity).
 * When all sides share one cell size, the eight numbers are equal.
 */
export type MonopolyBoardLayoutContextValue = Readonly<{
  boardSizePx: number
  topCellWidth: number
  topCellHeight: number
  rightCellWidth: number
  rightCellHeight: number
  bottomCellWidth: number
  bottomCellHeight: number
  leftCellWidth: number
  leftCellHeight: number
}>

export function buildFlatMonopolyBoardLayoutContext(
  boardSizePx: number,
  themeId: string,
): MonopolyBoardLayoutContextValue {
  const strip = computeMonopolyBoardStripLayout(boardSizePx, themeId)
  if (strip.uniformCell) {
    const { width, height } = strip.uniformCell
    return Object.freeze({
      boardSizePx,
      topCellWidth: width,
      topCellHeight: height,
      rightCellWidth: width,
      rightCellHeight: height,
      bottomCellWidth: width,
      bottomCellHeight: height,
      leftCellWidth: width,
      leftCellHeight: height,
    })
  }
  const c = strip.cellsByDirection!
  return Object.freeze({
    boardSizePx,
    topCellWidth: c.top.width,
    topCellHeight: c.top.height,
    rightCellWidth: c.right.width,
    rightCellHeight: c.right.height,
    bottomCellWidth: c.bottom.width,
    bottomCellHeight: c.bottom.height,
    leftCellWidth: c.left.width,
    leftCellHeight: c.left.height,
  })
}

/** Primitive getters — no per-render object allocation for memo children. */
export function stripCellWidthForDirection(
  ctx: MonopolyBoardLayoutContextValue,
  dir: MonopolyStripDirection,
): number {
  switch (dir) {
    case 'top':
      return ctx.topCellWidth
    case 'right':
      return ctx.rightCellWidth
    case 'bottom':
      return ctx.bottomCellWidth
    case 'left':
      return ctx.leftCellWidth
    default:
      return ctx.topCellWidth
  }
}

export function stripCellHeightForDirection(
  ctx: MonopolyBoardLayoutContextValue,
  dir: MonopolyStripDirection,
): number {
  switch (dir) {
    case 'top':
      return ctx.topCellHeight
    case 'right':
      return ctx.rightCellHeight
    case 'bottom':
      return ctx.bottomCellHeight
    case 'left':
      return ctx.leftCellHeight
    default:
      return ctx.topCellHeight
  }
}
