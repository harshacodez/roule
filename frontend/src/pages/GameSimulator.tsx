import { useEffect, useState, useMemo } from 'react'
import { apiGet, apiPost } from '@/lib/api'
import {
  Loader2,
  RefreshCw,
  Gamepad2,
  Dice1,
  Layers,
  Sparkles,
  Code2,
  DollarSign,
  MapPin,
  Users,
  Plus,
  Trash2,
} from 'lucide-react'

import { BACKEND_URL } from '@/constants'
import { useAuthContext } from '@/firebase/AuthProvider'
import { getBuyableProperties } from '@/data/monopolyThemes'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'

type GameType = 'monopoly' | 'ludo' | 'uno'

interface PlayerSummary {
  uid: string
  name: string
  money?: number
  position?: number
  owns?: number[]
  isBot?: boolean
}

interface GameInfoResponse {
  gameId: string
  gameType: GameType
  didStart: boolean
  didEnd: boolean
  host: string
  currentPlayer?: string
  players: PlayerSummary[]
  monopolyBoardTheme?: string
  positionStatus?: { position?: number; level?: number }[]
  mortgage?: boolean
  ludoTokens?: { tokenId: string; position?: number }[]
  unoPlayers?: { playerId: string; hand: string[] }[]
  diceValue?: number
  currentStage?: string
  topCard?: string
  currentColor?: string
  plusAggregate?: number
}

// Form state that we send as the patch
interface PositionStatusEntry {
  position: number
  level: number // -1 mortgaged, 0 base, 1-4 houses, 5 hotel
}
interface PlayerPatch {
  uid: string
  position?: number
  money?: number
  owns?: number[]
}

interface LudoTokenPatch {
  tokenId: string
  position: number
}

interface UnoPlayerPatch {
  playerId: string
  hand: string[]
}

const LUDO_TOKEN_IDS = [
  'red-1', 'red-2', 'red-3', 'red-4',
  'blue-1', 'blue-2', 'blue-3', 'blue-4',
  'green-1', 'green-2', 'green-3', 'green-4',
  'yellow-1', 'yellow-2', 'yellow-3', 'yellow-4',
]

const LUDO_COLORS = ['red', 'blue', 'green', 'yellow'] as const

function getTokenIdsByColor(): Record<string, string[]> {
  const byColor: Record<string, string[]> = {}
  for (const id of LUDO_TOKEN_IDS) {
    const color = id.split('-')[0]
    if (!byColor[color]) byColor[color] = []
    byColor[color].push(id)
  }
  return byColor
}

const LUDO_TOKEN_IDS_BY_COLOR = getTokenIdsByColor()

// Quick position presets: -1 home, 0 start, 56 finished
const LUDO_PRESETS = [
  { value: -1, label: 'Home (-1)' },
  { value: 0, label: 'Start (0)' },
  { value: 56, label: 'Finished (56)' },
]

const DEBUG_ENABLED = import.meta.env.VITE_ENV !== 'production'

function emptyPlayerPatch(uid: string): PlayerPatch {
  return { uid }
}

function getLevelAtPosition(positionStatus: PositionStatusEntry[], position: number): number {
  const e = positionStatus.find((s) => s.position === position)
  return e?.level ?? 0
}

function setLevelAtPosition(
  positionStatus: PositionStatusEntry[],
  position: number,
  level: number,
): PositionStatusEntry[] {
  const next = positionStatus.filter((s) => s.position !== position)
  next.push({ position, level })
  return next.sort((a, b) => a.position - b.position)
}

const LEVEL_LABELS: { value: number; label: string }[] = [
  { value: -1, label: 'Mtg' },
  { value: 0, label: 'Base' },
  { value: 1, label: '1H' },
  { value: 2, label: '2H' },
  { value: 3, label: '3H' },
  { value: 4, label: '4H' },
  { value: 5, label: 'Hotel' },
]

function buildPatchFromForm(
  gameType: GameType,
  currentPlayer: string,
  didStart: boolean | null,
  didEnd: boolean | null,
  playerPatches: PlayerPatch[],
  ludoDiceValue: number | null,
  ludoStage: string,
  ludoTokens: LudoTokenPatch[],
  unoTopCard: string,
  unoColor: string,
  unoPlusAggregate: number | null,
  unoHands: UnoPlayerPatch[],
  monopolyPositionStatus: PositionStatusEntry[],
  monopolyMortgage: boolean | null,
): Record<string, unknown> {
  const out: Record<string, unknown> = {
    currentPlayer: currentPlayer || undefined,
    didStart: didStart ?? undefined,
    didEnd: didEnd ?? undefined,
    players: playerPatches
      .map((p) => {
        const o: Record<string, unknown> = { uid: p.uid }
        if (p.position !== undefined) (o as Record<string, unknown>).position = Number(p.position)
        if (p.money !== undefined) (o as Record<string, unknown>).money = Number(p.money)
        if (p.owns && p.owns.length) o.owns = p.owns
        return o
      })
      .filter((p) => Object.keys(p).length > 1),
  }

  if (gameType === 'ludo' && (ludoDiceValue != null || ludoStage || ludoTokens.length)) {
    out.ludo = {
      ...(ludoDiceValue != null ? { diceValue: ludoDiceValue } : {}),
      ...(ludoStage ? { currentStage: ludoStage } : {}),
      ...(ludoTokens.length ? { tokens: ludoTokens } : {}),
    }
  }

  if (gameType === 'uno' && (unoTopCard || unoColor || unoPlusAggregate != null || unoHands.length)) {
    out.uno = {
      ...(unoTopCard ? { topCard: unoTopCard } : {}),
      ...(unoColor ? { currentColor: unoColor } : {}),
      ...(unoPlusAggregate != null ? { plusAggregate: unoPlusAggregate } : {}),
      ...(unoHands.length ? { unoPlayers: unoHands } : {}),
    }
  }

  if (gameType === 'monopoly') {
    out.monopoly = {
      positionStatus: monopolyPositionStatus.map((ps) => ({ position: ps.position, level: ps.level })),
      ...(monopolyMortgage != null ? { mortgage: monopolyMortgage } : {}),
    }
  }

  return out
}

export default function GameSimulator() {
  const { user } = useAuthContext()
  const [gameId, setGameId] = useState('')
  const [debugToken, setDebugToken] = useState('')
  const [loading, setLoading] = useState(false)
  const [gameInfo, setGameInfo] = useState<GameInfoResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('overview')

  // Form state — initialized from loaded game
  const [currentPlayer, setCurrentPlayer] = useState('')
  const [didStart, setDidStart] = useState<boolean | null>(null)
  const [didEnd, setDidEnd] = useState<boolean | null>(null)
  const [playerPatches, setPlayerPatches] = useState<PlayerPatch[]>([])
  const [ludoDiceValue, setLudoDiceValue] = useState<number | null>(null)
  const [ludoStage, setLudoStage] = useState('')
  const [ludoTokens, setLudoTokens] = useState<LudoTokenPatch[]>([])
  const [editingLudoPosition, setEditingLudoPosition] = useState<Record<string, string>>({})
  const [unoTopCard, setUnoTopCard] = useState('')
  const [unoColor, setUnoColor] = useState('')
  const [unoPlusAggregate, setUnoPlusAggregate] = useState<number | null>(null)
  const [unoHands, setUnoHands] = useState<UnoPlayerPatch[]>([])
  const [showRawJson, setShowRawJson] = useState(false)
  const [rawJsonOverride, setRawJsonOverride] = useState('')
  const [monopolyPositionStatus, setMonopolyPositionStatus] = useState<PositionStatusEntry[]>([])
  const [monopolyMortgage, setMonopolyMortgage] = useState<boolean | null>(null)

  const gameType = gameInfo?.gameType ?? 'monopoly'
  const monopolyTheme = gameInfo?.monopolyBoardTheme ?? 'default'
  const buyableProperties = gameType === 'monopoly' ? getBuyableProperties(monopolyTheme) : []

  useEffect(() => {
    if (!DEBUG_ENABLED) setError('Game simulator is disabled in production builds.')
  }, [])

  const loadGame = async () => {
    if (!gameId) return
    setLoading(true)
    setError(null)
    setSuccess(null)
    try {
      const data = await apiGet<GameInfoResponse>(`${BACKEND_URL}/gameInfo/${gameId}`)
      setGameInfo(data)
      setActiveTab('overview')

      setCurrentPlayer(data.currentPlayer ?? data.players[0]?.uid ?? '')
      setDidStart(data.didStart ?? null)
      setDidEnd(data.didEnd ?? null)
      setPlayerPatches(
        data.players.map((p) => ({
          uid: p.uid,
          position: p.position,
          money: p.money,
          owns: p.owns ?? [],
        })),
      )
      setLudoDiceValue(data.diceValue ?? null)
      setLudoStage(data.currentStage ?? '')
      const tokens: LudoTokenPatch[] = (data.ludoTokens ?? []).map((t) => ({
        tokenId: t.tokenId,
        position: typeof t.position === 'number' ? t.position : -1,
      }))
      if (!tokens.length) {
        LUDO_TOKEN_IDS.forEach((id) => tokens.push({ tokenId: id, position: -1 }))
      }
      setLudoTokens(tokens)
      setEditingLudoPosition({})
      setUnoTopCard(data.topCard ?? '')
      setUnoColor(data.currentColor ?? '')
      setUnoPlusAggregate(data.plusAggregate ?? null)
      setUnoHands(
        (data.unoPlayers ?? []).map((u) => ({
          playerId: u.playerId,
          hand: Array.isArray(u.hand) ? u.hand : [],
        })),
      )
      const ps = (data as GameInfoResponse).positionStatus ?? []
      setMonopolyPositionStatus(
        ps.map((s) => ({
          position: typeof s.position === 'number' ? s.position : 0,
          level: typeof s.level === 'number' ? s.level : 0,
        })),
      )
      setMonopolyMortgage(
        typeof (data as GameInfoResponse).mortgage === 'boolean' ? (data as GameInfoResponse).mortgage! : null,
      )
      setRawJsonOverride('')
      setSuccess('Game loaded. Edit below and click Apply.')
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Failed to load game'
      setError(msg)
      setGameInfo(null)
    } finally {
      setLoading(false)
    }
  }

  const patchPayload = useMemo(() => {
    if (showRawJson && rawJsonOverride.trim()) {
      try {
        return JSON.parse(rawJsonOverride) as Record<string, unknown>
      } catch {
        return null
      }
    }
    return buildPatchFromForm(
      gameType,
      currentPlayer,
      didStart,
      didEnd,
      playerPatches,
      ludoDiceValue,
      ludoStage,
      ludoTokens,
      unoTopCard,
      unoColor,
      unoPlusAggregate,
      unoHands,
      monopolyPositionStatus,
      monopolyMortgage,
    )
  }, [
    showRawJson,
    rawJsonOverride,
    gameType,
    currentPlayer,
    didStart,
    didEnd,
    playerPatches,
    ludoDiceValue,
    ludoStage,
    ludoTokens,
    unoTopCard,
    unoColor,
    unoPlusAggregate,
    unoHands,
    monopolyPositionStatus,
    monopolyMortgage,
  ])

  const applyPatch = async () => {
    if (!gameId || !debugToken) {
      setError(gameId ? 'Enter the debug token.' : 'Enter a game ID and load the game.')
      return
    }
    const body = patchPayload
    if (!body || (showRawJson && !rawJsonOverride.trim())) {
      setError(showRawJson ? 'Enter valid JSON in Raw mode.' : 'No changes to apply.')
      return
    }
    setLoading(true)
    setError(null)
    setSuccess(null)
    try {
      const idToken = user ? await user.getIdToken() : null
      const updated = await apiPost<GameInfoResponse & { players?: PlayerSummary[] }>(
        `${BACKEND_URL}/debug/game/${gameId}/state`,
        body,
        {
          headers: {
            'Content-Type': 'application/json',
            ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
            'X-Debug-Token': debugToken,
          },
        },
      )
      setSuccess('Patch applied. Reload game to see updated state.')
      if (updated?.gameId && updated?.players) {
        setGameInfo({
          gameId: updated.gameId,
          gameType: (updated.gameType || gameType) as GameType,
          didStart: !!updated.didStart,
          didEnd: !!updated.didEnd,
          host: updated.host ?? gameInfo?.host ?? '',
          currentPlayer: updated.currentPlayer,
          players: updated.players,
          monopolyBoardTheme: updated.monopolyBoardTheme ?? gameInfo?.monopolyBoardTheme ?? 'default',
        })
        const ps = (updated as GameInfoResponse).positionStatus ?? []
        if (ps.length > 0 || gameType === 'monopoly') {
          setMonopolyPositionStatus(
            ps.map((s: { position?: number; level?: number }) => ({
              position: typeof s.position === 'number' ? s.position : 0,
              level: typeof s.level === 'number' ? s.level : 0,
            })),
          )
        }
        if (typeof (updated as GameInfoResponse).mortgage === 'boolean') {
          setMonopolyMortgage((updated as GameInfoResponse).mortgage!)
        }
      }
    } catch (err: any) {
      const status = err?.response?.status
      const data = err?.response?.data
      const msg =
        typeof data?.error === 'string'
          ? data.error
          : typeof data?.message === 'string'
            ? data.message
            : err?.message || 'Failed to apply patch'
      const detail = status != null ? ` [HTTP ${status}]` : ''
      const hint =
        status === 401 || status === 403
          ? ' Check debug token and that ENABLE_DEBUG_TOOLS=true, DEBUG_ADMIN_TOKEN is set.'
          : ''
      setError(`${msg}${detail}.${hint}`)
    } finally {
      setLoading(false)
    }
  }

  const updatePlayerPatch = (index: number, field: keyof PlayerPatch, value: number | number[] | undefined) => {
    setPlayerPatches((prev) => {
      const next = [...prev]
      if (!next[index]) return prev
      next[index] = { ...next[index] }
      if (value === undefined) {
        delete (next[index] as unknown as Record<string, unknown>)[field]
      } else {
        ;(next[index] as unknown as Record<string, unknown>)[field] = value
      }
      return next
    })
  }

  const updateLudoToken = (tokenId: string, position: number) => {
    setLudoTokens((prev) => {
      const i = prev.findIndex((t) => t.tokenId === tokenId)
      if (i >= 0) {
        const n = [...prev]
        n[i] = { ...n[i], position }
        return n
      }
      return [...prev, { tokenId, position }]
    })
  }

  const setLudoTokensPosition = (tokenIds: string[], position: number) => {
    setLudoTokens((prev) => {
      const byId = new Map(prev.map((t) => [t.tokenId, t]))
      for (const id of tokenIds) {
        byId.set(id, { tokenId: id, position })
      }
      return Array.from(byId.values())
    })
    setEditingLudoPosition((prev) => {
      const next = { ...prev }
      tokenIds.forEach((id) => delete next[id])
      return next
    })
  }

  const commitLudoPosition = (tokenId: string, raw: string) => {
    setEditingLudoPosition((prev) => {
      const next = { ...prev }
      delete next[tokenId]
      return next
    })
    const trimmed = raw.trim()
    if (trimmed === '') {
      updateLudoToken(tokenId, -1)
      return
    }
    const n = parseInt(trimmed, 10)
    updateLudoToken(tokenId, Number.isNaN(n) ? -1 : Math.max(-1, Math.min(56, n)))
  }

  const updateUnoHand = (playerId: string, hand: string[]) => {
    setUnoHands((prev) => {
      const i = prev.findIndex((u) => u.playerId === playerId)
      const next = i >= 0 ? [...prev] : [...prev, { playerId, hand: [] }]
      const j = i >= 0 ? i : next.length - 1
      next[j] = { ...next[j], playerId, hand }
      return next
    })
  }

  const clearPlayerProperties = (playerIndex: number) => {
    const patch = playerPatches[playerIndex]
    const owned = patch?.owns ?? []
    updatePlayerPatch(playerIndex, 'owns', [])
    setMonopolyPositionStatus((prev) => prev.filter((ps) => !owned.includes(ps.position)))
  }

  const setPropertyLevel = (position: number, level: number) => {
    setMonopolyPositionStatus((prev) => setLevelAtPosition(prev, position, level))
  }

  if (!DEBUG_ENABLED) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <Card className="max-w-md border-red-900/50 bg-black/60">
          <CardHeader>
            <CardTitle className="text-red-400">Game Simulator Disabled</CardTitle>
            <CardDescription>
              Enable by setting <code>VITE_ENV</code> to something other than production.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-6">
        {/* Header bar */}
        <div className="mb-6 flex flex-wrap items-end gap-4 rounded-2xl border border-slate-700/60 bg-slate-900/60 px-4 py-4 shadow-xl backdrop-blur-sm">
          <div className="flex flex-1 flex-wrap items-end gap-3">
            <div className="min-w-[140px]">
              <Label className="text-slate-400">Game ID</Label>
              <div className="mt-1 flex gap-2">
                <Input
                  value={gameId}
                  onChange={(e) => setGameId(e.target.value)}
                  placeholder="e.g. tiIEFTiuW"
                  className="h-9 bg-slate-800/80 font-mono text-sm"
                />
                <Button
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  variant="outline"
                  onClick={loadGame}
                  disabled={!gameId.trim() || loading}
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
            <div className="min-w-[160px]">
              <Label className="text-slate-400">Debug Token</Label>
              <Input
                value={debugToken}
                onChange={(e) => setDebugToken(e.target.value)}
                placeholder="DEBUG_ADMIN_TOKEN"
                type="password"
                className="mt-1 h-9 bg-slate-800/80 font-mono text-sm"
              />
            </div>
          </div>
          <Button
            size="lg"
            onClick={applyPatch}
            disabled={loading || !gameInfo || !debugToken}
            className="bg-emerald-600 hover:bg-emerald-500"
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Apply patch
          </Button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {success}
          </div>
        )}

        {!gameInfo ? (
          <Card className="border-slate-700/60 bg-slate-900/40">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Gamepad2 className="mb-4 h-14 w-14 text-slate-500" />
              <p className="text-center text-slate-400">
                Enter a game ID above and click the refresh button to load the game.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Snapshot strip */}
            <div className="flex flex-wrap gap-3">
              <div className="rounded-xl border border-slate-700/60 bg-slate-800/50 px-4 py-2">
                <span className="text-[10px] uppercase text-slate-500">Game</span>
                <p className="font-mono text-sm font-medium text-slate-200">{gameInfo.gameId}</p>
              </div>
              <div className="rounded-xl border border-slate-700/60 bg-slate-800/50 px-4 py-2">
                <span className="text-[10px] uppercase text-slate-500">Type</span>
                <p className="text-sm font-medium capitalize text-slate-200">{gameInfo.gameType}</p>
              </div>
              <div className="rounded-xl border border-slate-700/60 bg-slate-800/50 px-4 py-2">
                <span className="text-[10px] uppercase text-slate-500">Turn</span>
                <p className="truncate font-mono text-sm text-emerald-400" title={currentPlayer}>
                  {gameInfo.players.find((p) => p.uid === currentPlayer)?.name ?? currentPlayer}
                </p>
              </div>
              <div className="rounded-xl border border-slate-700/60 bg-slate-800/50 px-4 py-2">
                <span className="text-[10px] uppercase text-slate-500">Players</span>
                <p className="text-sm text-slate-200">{gameInfo.players.length}</p>
              </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList className="h-11 w-full justify-start gap-1 rounded-xl border border-slate-700/60 bg-slate-800/50 p-1">
                <TabsTrigger value="overview" className="gap-1.5 data-[state=active]:bg-slate-700">
                  <Users className="h-4 w-4" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="monopoly" className="gap-1.5 data-[state=active]:bg-slate-700">
                  <DollarSign className="h-4 w-4" />
                  Monopoly
                </TabsTrigger>
                <TabsTrigger value="ludo" className="gap-1.5 data-[state=active]:bg-slate-700">
                  <Dice1 className="h-4 w-4" />
                  Ludo
                </TabsTrigger>
                <TabsTrigger value="uno" className="gap-1.5 data-[state=active]:bg-slate-700">
                  <Layers className="h-4 w-4" />
                  Uno
                </TabsTrigger>
                <TabsTrigger value="raw" className="gap-1.5 data-[state=active]:bg-slate-700">
                  <Code2 className="h-4 w-4" />
                  Raw JSON
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <Card className="border-slate-700/60 bg-slate-900/40">
                  <CardHeader>
                    <CardTitle className="text-base">Game & turn</CardTitle>
                    <CardDescription>Who is playing and whether the game has started or ended.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-2">
                        <Label>Current player (turn)</Label>
                        <Select value={currentPlayer} onValueChange={setCurrentPlayer}>
                          <SelectTrigger className="bg-slate-800/80">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {gameInfo.players.map((p) => (
                              <SelectItem key={p.uid} value={p.uid}>
                                {p.name || p.uid}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-center gap-4">
                        <label className="flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={didStart ?? false}
                            onChange={(e) => setDidStart(e.target.checked)}
                          />
                          <span className="text-sm">Game started</span>
                        </label>
                        <label className="flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={didEnd ?? false}
                            onChange={(e) => setDidEnd(e.target.checked)}
                          />
                          <span className="text-sm">Game ended</span>
                        </label>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-slate-700/60 bg-slate-900/40">
                  <CardHeader>
                    <CardTitle className="text-base">Players</CardTitle>
                    <CardDescription>Position, money, and properties (Monopoly).</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {gameInfo.players.map((p, i) => {
                        const patch = playerPatches[i] ?? emptyPlayerPatch(p.uid)
                        return (
                          <div
                            key={p.uid}
                            className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-4"
                          >
                            <div className="mb-3 flex items-center justify-between">
                              <span className="font-medium text-slate-200">{p.name || 'Unnamed'}</span>
                              {p.isBot && (
                                <span className="rounded-full bg-slate-700 px-2 py-0.5 text-[10px] uppercase text-slate-300">
                                  Bot
                                </span>
                              )}
                            </div>
                            <div className="grid gap-3 sm:grid-cols-3">
                              <div>
                                <Label className="text-slate-500">Position</Label>
                                <Input
                                  type="number"
                                  min={0}
                                  max={39}
                                  value={patch.position ?? ''}
                                  onChange={(e) =>
                                    updatePlayerPatch(
                                      i,
                                      'position',
                                      e.target.value === '' ? undefined : parseInt(e.target.value, 10),
                                    )
                                  }
                                  className="mt-1 bg-slate-800/80"
                                />
                              </div>
                              <div>
                                <Label className="text-slate-500">Money</Label>
                                <Input
                                  type="number"
                                  value={patch.money ?? ''}
                                  onChange={(e) =>
                                    updatePlayerPatch(
                                      i,
                                      'money',
                                      e.target.value === '' ? undefined : parseInt(e.target.value, 10),
                                    )
                                  }
                                  className="mt-1 bg-slate-800/80"
                                />
                              </div>
                              <div>
                                <Label className="text-slate-500">Owns</Label>
                                {gameType === 'monopoly' && buyableProperties.length > 0 ? (
                                  <div className="mt-1 space-y-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-7 gap-1 text-xs text-red-300 hover:bg-red-500/20 hover:text-red-200"
                                        onClick={() => clearPlayerProperties(i)}
                                        disabled={!(patch.owns ?? []).length}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                        Clear all
                                      </Button>
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                      {(patch.owns ?? []).map((pos) => {
                                        const prop = buyableProperties.find((p) => p.position === pos)
                                        const level = getLevelAtPosition(monopolyPositionStatus, pos)
                                        return (
                                          <span
                                            key={pos}
                                            className="inline-flex flex-wrap items-center gap-1 rounded bg-slate-700 px-2 py-1 text-xs text-slate-200"
                                          >
                                            <span>{prop ? prop.name : pos}</span>
                                            <Select
                                              value={String(level)}
                                              onValueChange={(v) => setPropertyLevel(pos, parseInt(v, 10))}
                                            >
                                              <SelectTrigger className="h-6 w-16 border-0 bg-slate-800 text-xs">
                                                <SelectValue />
                                              </SelectTrigger>
                                              <SelectContent>
                                                {LEVEL_LABELS.map((l) => (
                                                  <SelectItem key={l.value} value={String(l.value)}>
                                                    {l.label}
                                                  </SelectItem>
                                                ))}
                                              </SelectContent>
                                            </Select>
                                            <button
                                              type="button"
                                              className="hover:text-red-400"
                                              onClick={() => {
                                                updatePlayerPatch(i, 'owns', (patch.owns ?? []).filter((x) => x !== pos))
                                                setMonopolyPositionStatus((prev) => prev.filter((ps) => ps.position !== pos))
                                              }}
                                            >
                                              ×
                                            </button>
                                          </span>
                                        )
                                      })}
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                      {buyableProperties
                                        .filter((p) => !(patch.owns ?? []).includes(p.position))
                                        .map((p) => (
                                          <button
                                            key={p.position}
                                            type="button"
                                            className="inline-flex items-center gap-1 rounded border border-slate-600 bg-slate-800/80 px-2 py-1 text-xs text-slate-300 hover:border-emerald-500 hover:bg-slate-700"
                                            onClick={() =>
                                              updatePlayerPatch(i, 'owns', [...(patch.owns ?? []), p.position])
                                            }
                                            title={`${p.name} — $${p.price}`}
                                          >
                                            <Plus className="h-3 w-3" />
                                            {p.name}
                                          </button>
                                        ))}
                                    </div>
                                  </div>
                                ) : (
                                  <Input
                                    value={(patch.owns ?? []).join(',')}
                                    onChange={(e) => {
                                      const raw = e.target.value.replace(/\s/g, '')
                                      const owns = raw ? raw.split(',').map((n) => parseInt(n, 10)).filter((n) => !Number.isNaN(n)) : []
                                      updatePlayerPatch(i, 'owns', owns)
                                    }}
                                    placeholder="1,3,5"
                                    className="mt-1 bg-slate-800/80 font-mono"
                                  />
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="monopoly" className="space-y-4">
                <Card className="border-slate-700/60 bg-slate-900/40">
                  <CardHeader>
                    <CardTitle className="text-base">Monopoly state</CardTitle>
                    <CardDescription>Same player fields as Overview; mortgage rule and property levels (build/sell/mortgage).</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Label>Current player</Label>
                      <Select value={currentPlayer} onValueChange={setCurrentPlayer}>
                        <SelectTrigger className="bg-slate-800/80">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {gameInfo.players.map((p) => (
                            <SelectItem key={p.uid} value={p.uid}>
                              {p.name || p.uid}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <label className="mt-4 flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={monopolyMortgage ?? false}
                        onChange={(e) => setMonopolyMortgage(e.target.checked)}
                      />
                      <span className="text-sm text-slate-300">Mortgage enabled</span>
                    </label>
                    <div className="mt-4 space-y-3">
                      {gameInfo.players.map((p, i) => {
                        const patch = playerPatches[i] ?? emptyPlayerPatch(p.uid)
                        return (
                          <div key={p.uid} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-700/50 bg-slate-800/40 p-3">
                            <span className="w-24 truncate font-medium text-slate-200">{p.name}</span>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-slate-500" />
                              <Input
                                type="number"
                                min={0}
                                max={39}
                                className="h-8 w-16 bg-slate-800/80 text-center"
                                value={patch.position ?? ''}
                                onChange={(e) =>
                                  updatePlayerPatch(
                                    i,
                                    'position',
                                    e.target.value === '' ? undefined : parseInt(e.target.value, 10),
                                  )
                                }
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <DollarSign className="h-4 w-4 text-slate-500" />
                              <Input
                                type="number"
                                className="h-8 w-24 bg-slate-800/80"
                                value={patch.money ?? ''}
                                onChange={(e) =>
                                  updatePlayerPatch(
                                    i,
                                    'money',
                                    e.target.value === '' ? undefined : parseInt(e.target.value, 10),
                                  )
                                }
                              />
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-slate-500 text-xs">Owns</span>
                              {buyableProperties.length > 0 ? (
                                <>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-6 gap-0.5 text-[10px] text-red-300 hover:bg-red-500/20"
                                    onClick={() => clearPlayerProperties(i)}
                                    disabled={!(patch.owns ?? []).length}
                                  >
                                    <Trash2 className="h-3 w-3" />
                                    Clear all
                                  </Button>
                                  <div className="flex flex-wrap gap-1">
                                    {(patch.owns ?? []).map((pos) => {
                                      const prop = buyableProperties.find((p) => p.position === pos)
                                      const level = getLevelAtPosition(monopolyPositionStatus, pos)
                                      return (
                                        <span
                                          key={pos}
                                          className="inline-flex items-center gap-0.5 rounded bg-slate-700 px-1.5 py-0.5 text-[10px] text-slate-200"
                                        >
                                          {prop ? prop.name : pos}
                                          <Select
                                            value={String(level)}
                                            onValueChange={(v) => setPropertyLevel(pos, parseInt(v, 10))}
                                          >
                                            <SelectTrigger className="h-5 w-12 border-0 bg-slate-800 text-[10px]">
                                              <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                              {LEVEL_LABELS.map((l) => (
                                                <SelectItem key={l.value} value={String(l.value)}>
                                                  {l.label}
                                                </SelectItem>
                                              ))}
                                            </SelectContent>
                                          </Select>
                                          <button
                                            type="button"
                                            className="hover:text-red-400"
                                            onClick={() => {
                                              updatePlayerPatch(i, 'owns', (patch.owns ?? []).filter((x) => x !== pos))
                                              setMonopolyPositionStatus((prev) => prev.filter((ps) => ps.position !== pos))
                                            }}
                                          >
                                            ×
                                          </button>
                                        </span>
                                      )
                                    })}
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {buyableProperties
                                      .filter((p) => !(patch.owns ?? []).includes(p.position))
                                      .map((p) => (
                                        <button
                                          key={p.position}
                                          type="button"
                                          className="inline-flex items-center gap-0.5 rounded border border-slate-600 bg-slate-800/80 px-1.5 py-0.5 text-[10px] text-slate-300 hover:border-emerald-500"
                                          onClick={() =>
                                            updatePlayerPatch(i, 'owns', [...(patch.owns ?? []), p.position])
                                          }
                                          title={`${p.name} — $${p.price}`}
                                        >
                                          <Plus className="h-3 w-3" />
                                          {p.name}
                                        </button>
                                      ))}
                                  </div>
                                </>
                              ) : (
                                <Input
                                  placeholder="Owns: 1,3,5"
                                  className="h-8 w-36 font-mono text-xs"
                                  value={(patch.owns ?? []).join(',')}
                                  onChange={(e) => {
                                    const raw = e.target.value.replace(/\s/g, '')
                                    const owns = raw ? raw.split(',').map((n) => parseInt(n, 10)).filter((n) => !Number.isNaN(n)) : []
                                    updatePlayerPatch(i, 'owns', owns)
                                  }}
                                />
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="ludo" className="space-y-4">
                <Card className="border-slate-700/60 bg-slate-900/40">
                  <CardHeader>
                    <CardTitle className="text-base">Ludo state</CardTitle>
                    <CardDescription>Dice value, stage, and token positions (-1 = home, 0–56 = track).</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label>Current player</Label>
                        <Select value={currentPlayer} onValueChange={setCurrentPlayer}>
                          <SelectTrigger className="mt-1 bg-slate-800/80">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {gameInfo.players.map((p) => (
                              <SelectItem key={p.uid} value={p.uid}>
                                {p.name || p.uid}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Dice value (1–6)</Label>
                        <Input
                          type="number"
                          min={1}
                          max={6}
                          value={ludoDiceValue ?? ''}
                          onChange={(e) =>
                            setLudoDiceValue(e.target.value === '' ? null : parseInt(e.target.value, 10))
                          }
                          className="mt-1 bg-slate-800/80"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Current stage (e.g. ROLL, MOVE)</Label>
                      <Input
                        value={ludoStage}
                        onChange={(e) => setLudoStage(e.target.value)}
                        placeholder="ROLL"
                        className="mt-1 bg-slate-800/80"
                      />
                    </div>
                    <div>
                      <Label className="mb-2 block">Token positions</Label>
                      <p className="mb-3 text-xs text-slate-500">
                        -1 = home (not out), 0–55 = track, 56 = finished. Use presets to set many at once.
                      </p>
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className="text-slate-500 text-xs">Set all:</span>
                        {LUDO_PRESETS.map(({ value, label }) => (
                          <Button
                            key={value}
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() =>
                              setLudoTokensPosition(LUDO_TOKEN_IDS, value)
                            }
                          >
                            {label}
                          </Button>
                        ))}
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {LUDO_COLORS.map((color) => {
                          const ids = LUDO_TOKEN_IDS_BY_COLOR[color] ?? []
                          return (
                            <div
                              key={color}
                              className="rounded-lg border border-slate-700/60 bg-slate-800/50 p-3"
                            >
                              <div className="mb-2 flex items-center justify-between">
                                <span
                                  className={cn(
                                    'text-xs font-medium capitalize',
                                    color === 'red' && 'text-red-400',
                                    color === 'blue' && 'text-blue-400',
                                    color === 'green' && 'text-emerald-400',
                                    color === 'yellow' && 'text-amber-400',
                                  )}
                                >
                                  {color}
                                </span>
                                <div className="flex gap-1">
                                  {LUDO_PRESETS.map(({ value }) => (
                                    <button
                                      key={value}
                                      type="button"
                                      className="rounded bg-slate-700/80 px-1.5 py-0.5 text-[10px] text-slate-300 hover:bg-slate-600"
                                      title={`Set all ${color} to ${value}`}
                                      onClick={() =>
                                        setLudoTokensPosition(ids, value)
                                      }
                                    >
                                      {value}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div className="grid grid-cols-4 gap-1">
                                {ids.map((tokenId) => {
                                  const t = ludoTokens.find(
                                    (x) => x.tokenId === tokenId,
                                  )
                                  const pos = t?.position ?? -1
                                  const displayValue =
                                    editingLudoPosition[tokenId] !== undefined
                                      ? editingLudoPosition[tokenId]
                                      : String(pos)
                                  return (
                                    <div
                                      key={tokenId}
                                      className="flex flex-col gap-0.5"
                                    >
                                      <span className="text-[10px] text-slate-500">
                                        {tokenId.split('-')[1]}
                                      </span>
                                      <Input
                                        type="number"
                                        min={-1}
                                        max={56}
                                        value={displayValue}
                                        onChange={(e) =>
                                          setEditingLudoPosition((prev) => ({
                                            ...prev,
                                            [tokenId]: e.target.value,
                                          }))
                                        }
                                        onBlur={(e) =>
                                          commitLudoPosition(
                                            tokenId,
                                            e.target.value,
                                          )
                                        }
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter')
                                            e.currentTarget.blur()
                                        }}
                                        className="h-8 bg-slate-800/80 text-center text-xs"
                                      />
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="uno" className="space-y-4">
                <Card className="border-slate-700/60 bg-slate-900/40">
                  <CardHeader>
                    <CardTitle className="text-base">Uno state</CardTitle>
                    <CardDescription>Top card, current color, +2/+4 stack, and each player&apos;s hand (e.g. R5, G+2, WILD).</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label>Current player</Label>
                        <Select value={currentPlayer} onValueChange={setCurrentPlayer}>
                          <SelectTrigger className="mt-1 bg-slate-800/80">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {gameInfo.players.map((p) => (
                              <SelectItem key={p.uid} value={p.uid}>
                                {p.name || p.uid}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Top card</Label>
                        <Input
                          value={unoTopCard}
                          onChange={(e) => setUnoTopCard(e.target.value)}
                          placeholder="R5"
                          className="mt-1 bg-slate-800/80 font-mono"
                        />
                      </div>
                      <div>
                        <Label>Current color</Label>
                        <Select value={unoColor} onValueChange={setUnoColor}>
                          <SelectTrigger className="mt-1 bg-slate-800/80">
                            <SelectValue placeholder="Select color" />
                          </SelectTrigger>
                          <SelectContent>
                            {['red', 'green', 'blue', 'yellow'].map((c) => (
                              <SelectItem key={c} value={c}>
                                {c}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>+2 / +4 aggregate</Label>
                        <Input
                          type="number"
                          min={0}
                          value={unoPlusAggregate ?? ''}
                          onChange={(e) =>
                            setUnoPlusAggregate(e.target.value === '' ? null : parseInt(e.target.value, 10))
                          }
                          className="mt-1 bg-slate-800/80"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="mb-2 block">Hands (comma-separated cards, e.g. R5,G+2,WILD)</Label>
                      <div className="space-y-3">
                        {gameInfo.players.map((p) => {
                          const handEntry = unoHands.find((u) => u.playerId === p.uid)
                          const hand = handEntry?.hand ?? []
                          const handStr = hand.join(',')
                          return (
                            <div key={p.uid} className="flex flex-wrap items-center gap-2">
                              <span className="w-24 truncate text-sm text-slate-300">{p.name}</span>
                              <Input
                                value={handStr}
                                onChange={(e) => {
                                  const parts = e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                                  updateUnoHand(p.uid, parts)
                                }}
                                placeholder="R5, G+2, WILD"
                                className="flex-1 font-mono text-sm"
                              />
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="raw" className="space-y-4">
                <Card className="border-slate-700/60 bg-slate-900/40">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-base">Raw JSON</CardTitle>
                        <CardDescription>
                          Edit the payload directly or use the form tabs and copy from here.
                        </CardDescription>
                      </div>
                      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-400">
                        <input
                          type="checkbox"
                          checked={showRawJson}
                          onChange={(e) => {
                            setShowRawJson(e.target.checked)
                            if (e.target.checked && !rawJsonOverride) {
                              setRawJsonOverride(JSON.stringify(patchPayload, null, 2))
                            }
                          }}
                        />
                        Use raw JSON for Apply
                      </label>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <textarea
                      value={showRawJson ? rawJsonOverride : JSON.stringify(patchPayload, null, 2)}
                      onChange={(e) => setRawJsonOverride(e.target.value)}
                      readOnly={!showRawJson}
                      className={cn(
                        'h-72 w-full resize-none rounded-lg border bg-slate-950/80 p-3 font-mono text-xs text-slate-200',
                        !showRawJson && 'cursor-default border-slate-700/60',
                      )}
                      spellCheck={false}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  )
}
