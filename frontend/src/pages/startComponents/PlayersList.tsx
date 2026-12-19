import GamePiece from '@/components/GamePiece'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Bot, Check, Crown, UserMinus, UserPlus, WifiOff } from 'lucide-react'
import UnoCard, { type UnoCardProps } from '@/components/boards/board-components/uno/unoCard'
import type { ThemeName } from '@/components/boards/board-components/uno/themes'
import CardConverter from '@/components/boards/boardhelpers/cardId'
import type { User } from 'firebase/auth'
import { memo } from 'react'

interface Player {
  uid: string
  name: string
  color: string
  isBot?: boolean
  status?: string
  ready?: boolean
  token?: string
  /** Uno deck/theme id chosen by this player (Uno only) */
  deck?: string
}

interface PlayersListProps {
  players: Player[]
  host: string | null
  user: User | null
  isHost: boolean
  handleKickPlayer: (uid: string) => void
  maxH?: string
  /** Optional game slug so we can render Uno-specific avatars (+4 card) */
  gameSlug?: string
  /** Bot mode: only host + bots; show different empty state */
  isBotMode?: boolean
}

function isSamePlayers(prevPlayers: Player[], nextPlayers: Player[]) {
  if (prevPlayers === nextPlayers) return true
  if (prevPlayers.length !== nextPlayers.length) return false

  for (let i = 0; i < prevPlayers.length; i += 1) {
    const prev = prevPlayers[i]
    const next = nextPlayers[i]

    if (
      prev.uid !== next.uid ||
      prev.name !== next.name ||
      prev.color !== next.color ||
      prev.isBot !== next.isBot ||
      prev.status !== next.status ||
      prev.ready !== next.ready ||
      prev.token !== next.token ||
      prev.deck !== next.deck
    ) {
      return false
    }
  }

  return true
}

const PLUS_FOUR_BASE: UnoCardProps = {
  ...CardConverter('s131'),
  id: 'lobby-plus4',
}

function UnoAvatarCard({ deck, accentColor }: { deck?: string; accentColor: string }) {
  const theme = (deck || 'classic') as ThemeName

  return (
    <div className="relative w-12 h-12 flex items-center justify-center">
      {/* Soft multicolor glow */}
      <div
        className="absolute inset-0 rounded-xl blur-lg opacity-70 group-hover:opacity-90 transition-opacity duration-300"
        style={{
          background:
            'conic-gradient(from 180deg, rgba(239,68,68,0.6), rgba(59,130,246,0.6), rgba(34,197,94,0.6), rgba(234,179,8,0.7), rgba(239,68,68,0.8))',
        }}
      />
      {/* Card container */}
      <div
        className="relative w-11 h-11 rounded-xl border border-white/15 bg-black/60 shadow-[0_0_18px_rgba(0,0,0,0.85)] overflow-visible flex items-center justify-center"
        style={{
          boxShadow: `0 0 20px ${accentColor}55`,
        }}
      >
        <div className="absolute -inset-[25%] bg-gradient-to-br from-white/8 via-transparent to-white/0 pointer-events-none" />
        <div
          className="relative w-[115%]"
          style={{
            aspectRatio: '0.7',
          }}
        >
          <UnoCard
            {...PLUS_FOUR_BASE}
            id={`lobby-plus4-${deck || 'classic'}`}
            isDraggable={false}
            cardWidth={64}
            theme={theme}
            backgroundStyle="wavy"
            className="w-full h-full shadow-xl rotate-[-12deg] hover:rotate-[-8deg] transition-transform duration-300"
          />
        </div>
      </div>
    </div>
  )
}

function PlayersList({
  players,
  host,
  user,
  isHost,
  handleKickPlayer,
  maxH = '320px',
  gameSlug,
  isBotMode = false,
}: PlayersListProps) {
  const isUnoLobby = (gameSlug ?? '').toLowerCase().includes('uno') || (gameSlug ?? '').toLowerCase().includes('crazy-8s')

  const PlayerItem = ({ p, i }: { p: Player; i: number }) => (
    <div
      key={p.uid}
      className="group relative flex items-center gap-3.5 p-3 pr-3.5 rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm hover:bg-card/90 hover:border-primary/40 transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 overflow-hidden"
      style={{
        animationDelay: `${i * 60}ms`,
      }}
    >
      {/* Colored accent bar on the left */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl transition-all duration-300 group-hover:w-1.5"
        style={{ background: p.color }}
      />

      {/* Token showcase – no clipping */}
      <div className="relative shrink-0 ml-1">
        {/* Ambient glow behind the token */}
        <div
          className="absolute inset-0 rounded-xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity duration-300 scale-125"
          style={{ background: p.color }}
        />
        {/* Token container */}
        <div
          className="relative w-12 h-12 flex items-center justify-center rounded-xl border border-border/40 bg-background/80 group-hover:border-primary/30 transition-all duration-300 group-hover:scale-105"
          style={{
            boxShadow: `0 2px 12px ${p.color}22`,
          }}
        >
          {isUnoLobby ? (
            <UnoAvatarCard deck={p.deck} accentColor={p.color} />
          ) : (
            <GamePiece color={p.color} piece={(p.token || 'pawn') as any} size={32} />
          )}
        </div>

        {/* Host crown badge */}
        {p.uid === host && (
          <div className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 shadow-lg shadow-yellow-500/40 ring-2 ring-background">
            <Crown className="w-2.5 h-2.5 text-yellow-950" />
          </div>
        )}
        {/* Bot badge */}
        {p.isBot && (
          <div className="absolute -top-1.5 -left-1.5 p-1 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 shadow-lg shadow-cyan-500/40 ring-2 ring-background">
            <Bot className="w-2.5 h-2.5 text-white" />
          </div>
        )}
      </div>

      {/* Player info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm truncate tracking-tight">{p.name}</span>
          {p.uid === user?.uid && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-semibold border-primary/40 text-primary">
              You
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
          {p.status === 'connected' || !p.status ? (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50 animate-pulse" />
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">Online</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3 h-3 text-destructive" />
              <span>{p.status}</span>
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {p.ready && (
          <Badge
            className="gap-1 text-xs bg-emerald-500/15 text-emerald-600 border-emerald-500/30 font-semibold"
            variant="default"
          >
            <Check className="w-3 h-3" /> Ready
          </Badge>
        )}
        {isHost && p.uid !== user?.uid && (
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 min-w-[72px] gap-1.5 rounded-xl border-2 border-destructive/50 bg-destructive/10 px-3 text-destructive hover:bg-destructive/20 hover:text-destructive hover:border-destructive focus-visible:ring-destructive/50 font-bold text-xs uppercase tracking-wide transition-all shadow-md hover:shadow-destructive/20 active:scale-[0.97]"
                  onClick={() => handleKickPlayer(p.uid)}
                >
                  <UserMinus className="w-4 h-4 shrink-0" />
                  <span>Kick!</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left" className="font-medium">
                Remove {p.name}{p.isBot ? ' (bot)' : ''} from the lobby
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
    </div>
  )

  return (
    <ScrollArea className="h-auto" style={{ maxHeight: maxH }}>
      <div className="space-y-2 pr-2">
        {!players.length ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="relative mb-4">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
              <div className="relative p-4 rounded-full bg-muted/80 ring-1 ring-border">
                {isBotMode ? <Bot className="w-7 h-7 text-muted-foreground" /> : <UserPlus className="w-7 h-7 text-muted-foreground" />}
              </div>
            </div>
            <p className="font-semibold mb-1">{isBotMode ? 'You vs bots' : 'Waiting for real players…'}</p>
            <p className="text-sm text-muted-foreground">
              {isBotMode ? 'Add up to 3 bots below, then start the game.' : 'Share the invite — you need 2+ non-bot players to start.'}
            </p>
          </div>
        ) : (
          players.map((p, i) => <PlayerItem key={p.uid} p={p} i={i} />)
        )}
      </div>
    </ScrollArea>
  )
}

export default memo(PlayersList, (prev, next) => {
  if (prev.host !== next.host) return false
  if (prev.user?.uid !== next.user?.uid) return false
  if (prev.isHost !== next.isHost) return false
  if (prev.maxH !== next.maxH) return false
  if (prev.gameSlug !== next.gameSlug) return false
  if (prev.isBotMode !== next.isBotMode) return false
  if (prev.handleKickPlayer !== next.handleKickPlayer) return false
  return isSamePlayers(prev.players, next.players)
})
