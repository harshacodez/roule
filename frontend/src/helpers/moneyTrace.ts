/**
 * Dev-only CSV trace for money/property transactions in Monopoly.
 * Only active when VITE_MONEY_TRACE_CSV=1 (and typically in development).
 * Use to compare with backend gameId.csv when debugging sync discrepancies.
 * Do not enable in production.
 */

const SOURCE = 'frontend'

export interface MoneyTracePlayerState {
  uid: string
  balance: number
  owns: number[]
}

export interface MoneyTraceParams {
  amount?: number
  fromUid?: string
  toUid?: string
  propertyIndex?: number
  propertyName?: string
  details?: string
}

interface TraceRow {
  timestamp: string
  source: string
  reason: string
  gameId: string
  players: MoneyTracePlayerState[]
  amount: string
  fromUid: string
  toUid: string
  propertyIndex: string
  propertyName: string
  details: string
}

let gameId = ''
let playerOrder: string[] = []
/** uid -> display name for readable CSV */
let uidToName: Map<string, string> = new Map()
const rows: TraceRow[] = []

function isEnabled(): boolean {
  if (import.meta.env.PROD) return false
  return import.meta.env.VITE_MONEY_TRACE_CSV === '1'
}

function escapeCsv(val: string): string {
  if (val == null) return ''
  const s = String(val)
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

/**
 * Call when entering a Monopoly game. Sets game id, player order, and names for CSV.
 * @param id - game id
 * @param players - array of { uid, name? }; name is used for readable CSV (defaults to first 8 chars of uid)
 */
export function moneyTraceInitGame(
  id: string,
  players: Array<{ uid: string; name?: string } | string>
): void {
  if (!isEnabled()) return
  gameId = id
  const list = players.map((p) => (typeof p === 'string' ? { uid: p, name: p.slice(0, 8) } : p))
  playerOrder = list.map((p) => p.uid)
  uidToName = new Map(list.map((p) => [p.uid, p.name ?? p.uid.slice(0, 8)]))
  rows.length = 0
}

/**
 * Log one transaction. getState() should return current balances and owns for all players
 * (in the same order as playerOrder). Call after applying the update in the UI.
 */
export function moneyTraceLog(
  reason: string,
  getState: () => MoneyTracePlayerState[],
  params?: MoneyTraceParams
): void {
  if (!isEnabled() || !gameId) return
  const players = getState()
  const timestamp = new Date().toISOString()
  rows.push({
    timestamp,
    source: SOURCE,
    reason,
    gameId,
    players,
    amount: params?.amount != null ? String(params.amount) : '',
    fromUid: params?.fromUid ?? '',
    toUid: params?.toUid ?? '',
    propertyIndex: params?.propertyIndex != null ? String(params.propertyIndex) : '',
    propertyName: params?.propertyName ?? '',
    details: params?.details ?? '',
  })
}

/**
 * Build CSV with player names and readable column order for humans.
 * Columns: timestamp, reason, game_id, then per player (name, balance, owns), then amount, from, to, property, details, summary.
 */
export function moneyTraceGetCsv(): string {
  if (rows.length === 0) return ''
  const header = [
    'timestamp',
    'reason',
    'game_id',
    ...playerOrder.flatMap((_, i) => [
      `player_${i}_name`,
      `player_${i}_balance`,
      `player_${i}_owns`,
    ]),
    'amount',
    'from',
    'to',
    'property',
    'details',
    'summary',
  ]
  const lines: string[] = [header.map(escapeCsv).join(',')]
  const playerMap = (row: TraceRow): Map<string, MoneyTracePlayerState> => {
    const m = new Map<string, MoneyTracePlayerState>()
    for (const p of row.players) m.set(p.uid, p)
    return m
  }
  const name = (uid: string): string => (uid ? uidToName.get(uid) ?? uid.slice(0, 8) : '')
  for (const row of rows) {
    const map = playerMap(row)
    const playerCells: string[] = []
    for (const uid of playerOrder) {
      const p = map.get(uid)
      const displayName = name(uid)
      if (p) {
        playerCells.push(
          escapeCsv(displayName),
          escapeCsv(String(p.balance)),
          escapeCsv((p.owns ?? []).join('|'))
        )
      } else {
        playerCells.push(escapeCsv(displayName), '', '')
      }
    }
    const fromName = name(row.fromUid) || row.fromUid
    const toName = name(row.toUid) || row.toUid
    const propertyCell = [row.propertyName, row.propertyIndex].filter(Boolean).join(' #') || ''
    const balances = playerOrder
      .map((uid) => `${name(uid)} ${(map.get(uid)?.balance ?? '')}`.trim())
      .filter(Boolean)
      .join(', ')
    let summary = row.reason
    const amt = row.amount ? String(Math.abs(Number(row.amount))) : ''
    if (row.reason === 'BUY_PROPERTY' && fromName && amt && (row.propertyName || propertyCell)) {
      summary = `${fromName} bought ${row.propertyName || propertyCell} for $${amt}. Balances: ${balances}`
    } else if (row.reason === 'MULTI_PLAYER_MONEY_UPDATE') {
      summary = `Balances: ${balances}`
    } else if (row.amount && (fromName || toName)) {
      summary = `${row.reason}: ${fromName || '?'} → ${toName || '?'} $${row.amount}. ${balances}`
    } else if (balances) {
      summary = `${row.reason}. Balances: ${balances}`
    }
    const rest = [
      row.timestamp,
      row.reason,
      row.gameId,
      ...playerCells,
      row.amount,
      fromName,
      toName,
      propertyCell,
      row.details,
      summary,
    ]
    lines.push(rest.map(escapeCsv).join(','))
  }
  return lines.join('\n')
}

/**
 * Trigger download of frontend trace as {gameId}_frontend.csv.
 */
export function moneyTraceDownload(): void {
  if (!isEnabled()) return
  const csv = moneyTraceGetCsv()
  if (!csv) return
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${gameId || 'game'}_frontend.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export function moneyTraceEnabled(): boolean {
  return isEnabled()
}
