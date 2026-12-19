import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import useGameStore from '@/stores/gameStore'
import { useUserStore } from '@/stores/userStore'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Hourglass } from 'lucide-react'
import HugeiconsWorkoutKicking from '@/assets/Kick'

type UnoColorKey = 'red' | 'blue' | 'green' | 'yellow'

function getPlayerColorIndex(uid: string, players: { uid: string }[]): UnoColorKey {
  const i = players.findIndex((p) => p.uid === uid)
  const keys: UnoColorKey[] = ['red', 'blue', 'green', 'yellow']
  return keys[Math.abs(i) % keys.length]
}

function CountdownPill({ kickTimerEnd }: { kickTimerEnd: number | null }) {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!kickTimerEnd) {
      setSeconds(0)
      return
    }
    const tick = () => {
      const rem = Math.max(0, Math.ceil((kickTimerEnd - Date.now()) / 1000))
      setSeconds(rem)
    }
    tick()
    const id = setInterval(tick, 500)
    return () => clearInterval(id)
  }, [kickTimerEnd])

  if (!kickTimerEnd || seconds <= 0) return null

  const progress = (seconds / 120) * 100
  const isUrgent = seconds <= 30
  const isCritical = seconds <= 10

  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-xl border-2 px-3 py-2 backdrop-blur-sm',
        isCritical && 'border-red-500/60 bg-red-500/15',
        isUrgent && !isCritical && 'border-amber-500/50 bg-amber-500/10',
        !isUrgent && 'border-emerald-500/40 bg-emerald-500/10'
      )}
    >
      <Hourglass
        className={cn(
          'h-5 w-5 shrink-0',
          isCritical && 'text-red-400',
          isUrgent && !isCritical && 'text-amber-400',
          !isUrgent && 'text-emerald-400'
        )}
      />
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          Vote expires in
        </div>
        <div className="flex items-baseline gap-1">
          <span
            className={cn(
              'text-xl font-bold tabular-nums',
              isCritical && 'text-red-400',
              isUrgent && !isCritical && 'text-amber-400',
              !isUrgent && 'text-emerald-400'
            )}
          >
            {seconds}
          </span>
          <span className="text-xs text-muted-foreground">sec</span>
        </div>
      </div>
      <div className="h-8 w-1.5 overflow-hidden rounded-full bg-black/20">
        <div
          className={cn(
            'h-full transition-all duration-300',
            isCritical && 'bg-red-500',
            isUrgent && !isCritical && 'bg-amber-500',
            !isUrgent && 'bg-emerald-500'
          )}
          style={{ height: `${progress}%` }}
        />
      </div>
    </div>
  )
}

function CooldownDisplay({ kickCooldownEnd }: { kickCooldownEnd: number | null }) {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!kickCooldownEnd) {
      setSeconds(0)
      return
    }
    const tick = () => {
      const rem = Math.max(0, Math.ceil((kickCooldownEnd - Date.now()) / 1000))
      setSeconds(rem)
      if (rem <= 0) {
        useGameStore.getState().clearKickCooldown()
      }
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [kickCooldownEnd])

  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60

  return (
    <div className="rounded-xl border-2 border-slate-600/50 bg-slate-800/40 px-4 py-5 text-center space-y-3">
      <div className="flex justify-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-700/50 border border-slate-600/50">
          <Hourglass className="h-6 w-6 text-slate-400" />
        </div>
      </div>
      <div>
        <p className="text-sm font-medium text-slate-300">Vote on cooldown</p>
        <p className="text-xs text-slate-500 mt-1">
          A previous vote failed. You can vote again in:
        </p>
      </div>
      <div className="text-2xl font-bold tabular-nums text-slate-300">
        {minutes}:{secs.toString().padStart(2, '0')}
      </div>
    </div>
  )
}

function UnoKickPanelContent({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const players = useGameStore((s) => s.players)
  const currentPlayerUid = useGameStore((s) => s.currentPlayerUid)
  const kickVotes = useGameStore((s) => s.kickVotes)
  const kickTimerEnd = useGameStore((s) => s.kickTimerEnd)
  const kickCooldownEnd = useGameStore((s) => s.kickCooldownEnd)
  const userId = useUserStore((s) => s.user?.id)

  const currentTurnPlayer = useMemo(
    () => (currentPlayerUid ? players.find((p) => p.uid === currentPlayerUid) : null),
    [players, currentPlayerUid]
  )
  const currentUserPlayer = useMemo(
    () => (userId ? players.find((p) => p.uid === userId) : null),
    [players, userId]
  )

  const totalVoters = useMemo(
    () =>
      players.filter(
        (p) =>
          p.isOnline !== false &&
          !p.isBankrupt &&
          !p.isKicked &&
          !p.isBot &&
          p.uid !== currentPlayerUid
      ).length,
    [players, currentPlayerUid]
  )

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

  const isOnCooldown = kickCooldownEnd ? Date.now() < kickCooldownEnd : false

  const canVote =
    currentTurnPlayer &&
    userId !== currentPlayerUid &&
    !currentTurnPlayer.isKicked &&
    !currentUserPlayer?.isKicked &&
    !isOnCooldown &&
    realPlayerCount > 2

  const currentVotes = currentTurnPlayer ? (kickVotes[currentTurnPlayer.uid] ?? 0) : 0
  const voteProgress = totalVoters > 0 ? (currentVotes / totalVoters) * 100 : 0
  const targetColor = currentTurnPlayer
    ? getPlayerColorIndex(currentTurnPlayer.uid, players)
    : 'red'

  const handleVote = useCallback(() => {
    if (!canVote || !currentTurnPlayer) return
    import('@/socketHandlers/kickHandler').then(({ voteKickSender }) => {
      voteKickSender()
      toast.success(`Vote to remove ${currentTurnPlayer.name ?? 'player'} submitted`)
      onOpenChange(false)
    })
  }, [canVote, currentTurnPlayer, onOpenChange])

  const isMyTurn = currentPlayerUid === userId

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={true}
        className={cn(
          'max-w-[min(400px,92vw)] overflow-hidden border-0 p-0',
          'bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950',
          'shadow-2xl shadow-black/50',
          'ring-2 ring-slate-700/50'
        )}
      >
        {/* UNO color accent strips */}
        <div className="absolute left-0 top-0 h-1 w-full flex">
          <div className="h-full flex-1 bg-red-500" />
          <div className="h-full flex-1 bg-blue-500" />
          <div className="h-full flex-1 bg-emerald-500" />
          <div className="h-full flex-1 bg-amber-400" />
        </div>

        <DialogHeader className="relative pt-6 pb-2 px-5 text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/20 border border-orange-500/40">
              <HugeiconsWorkoutKicking className="h-5 w-5 text-orange-400" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-white tracking-tight">
                Remove player
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-400 mt-0.5">
                Vote to remove the current turn player if they’re inactive or breaking the rules.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="px-5 pb-5 space-y-4">
          {!currentTurnPlayer ? (
            <div className="rounded-xl border border-slate-700/50 bg-slate-800/30 px-4 py-5 text-center text-sm text-slate-400">
              No active turn. Wait for the game to continue.
            </div>
          ) : currentTurnPlayer.isKicked ? (
            <div className="rounded-xl border border-slate-700/50 bg-slate-800/30 px-4 py-5 text-center text-sm text-slate-400">
              This player has already been removed.
            </div>
          ) : realPlayerCount <= 2 ? (
            <div className="rounded-xl border border-slate-700/50 bg-slate-800/30 px-4 py-5 text-center text-sm text-slate-400">
              Vote to remove is not available when only two players remain.
            </div>
          ) : isOnCooldown ? (
            <CooldownDisplay kickCooldownEnd={kickCooldownEnd} />
          ) : isMyTurn ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-5 text-center">
              <p className="text-sm font-medium text-amber-200">
                It’s your turn. You can’t vote to remove yourself.
              </p>
              <p className="text-xs text-amber-200/70 mt-1">
                When it’s someone else’s turn, you can open this panel to vote.
              </p>
            </div>
          ) : (
            <>
              {/* Target player card */}
              <div
                className={cn(
                  'relative overflow-hidden rounded-2xl border-2 p-4 shadow-lg',
                  'bg-gradient-to-br from-slate-800 to-slate-800/80',
                  targetColor === 'red' && 'border-red-500/40',
                  targetColor === 'blue' && 'border-blue-500/40',
                  targetColor === 'green' && 'border-emerald-500/40',
                  targetColor === 'yellow' && 'border-amber-500/40'
                )}
              >
                <div
                  className={cn(
                    'absolute inset-0 opacity-20',
                    targetColor === 'red' && 'bg-red-500',
                    targetColor === 'blue' && 'bg-blue-500',
                    targetColor === 'green' && 'bg-emerald-500',
                    targetColor === 'yellow' && 'bg-amber-400'
                  )}
                />
                <div className="relative flex items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div
                      className={cn(
                        'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white',
                        targetColor === 'red' && 'bg-red-500',
                        targetColor === 'blue' && 'bg-blue-500',
                        targetColor === 'green' && 'bg-emerald-500',
                        targetColor === 'yellow' && 'bg-amber-500'
                      )}
                    >
                      {(currentTurnPlayer.name ?? '?').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">
                        {currentTurnPlayer.name ?? 'Player'}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400">
                        Current turn
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold tabular-nums text-white">
                      {currentVotes}
                      <span className="text-slate-500">/{totalVoters}</span>
                    </div>
                    <p className="text-[10px] text-slate-400">votes</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-black/30">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      targetColor === 'red' && 'bg-red-500',
                      targetColor === 'blue' && 'bg-blue-500',
                      targetColor === 'green' && 'bg-emerald-500',
                      targetColor === 'yellow' && 'bg-amber-500'
                    )}
                    style={{ width: `${Math.min(100, voteProgress)}%` }}
                  />
                </div>
              </div>

              {/* Countdown when vote in progress */}
              {currentVotes > 0 && (
                <CountdownPill kickTimerEnd={kickTimerEnd} />
              )}

              {/* Vote CTA */}
              <Button
                onClick={handleVote}
                className={cn(
                  'w-full rounded-xl py-6 text-base font-bold transition-all',
                  'bg-gradient-to-r from-orange-500 to-orange-600',
                  'hover:from-orange-400 hover:to-orange-500 hover:shadow-lg hover:shadow-orange-500/25',
                  'active:scale-[0.98]',
                  'border-0 text-white'
                )}
              >
                <HugeiconsWorkoutKicking className="mr-2 h-5 w-5" />
                Vote to remove {currentTurnPlayer.name ?? 'player'}
              </Button>
            </>
          )}

          {/* Players roster */}
          <div className="rounded-xl border border-slate-700/50 bg-slate-800/20 px-3 py-2">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 px-1 pb-2">
              In this game
            </p>
            <div className="flex flex-wrap gap-1.5">
              {players
                .filter((p) => !p.isKicked)
                .map((p) => {
                  const isTarget = p.uid === currentPlayerUid
                  const isMe = p.uid === userId
                  const color = getPlayerColorIndex(p.uid, players)
                  return (
                    <span
                      key={p.uid}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs',
                        isTarget && 'ring-1 ring-amber-500/50 bg-amber-500/10',
                        isMe && 'bg-slate-600/30',
                        !isTarget && !isMe && 'bg-slate-700/30 text-slate-300'
                      )}
                    >
                      <span
                        className={cn(
                          'h-2 w-2 rounded-full',
                          color === 'red' && 'bg-red-500',
                          color === 'blue' && 'bg-blue-500',
                          color === 'green' && 'bg-emerald-500',
                          color === 'yellow' && 'bg-amber-500'
                        )}
                      />
                      <span className="truncate max-w-[80px]">
                        {p.name ?? 'Player'}
                        {isMe && ' (you)'}
                        {isTarget && ' · turn'}
                      </span>
                    </span>
                  )
                })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function UnoKickPanelImpl({
  externalOpen,
  onExternalOpenChange,
}: {
  externalOpen?: boolean
  onExternalOpenChange?: (open: boolean) => void
}) {
  const [internalOpen, setInternalOpen] = useState(false)
  const open = externalOpen ?? internalOpen
  const setOpen = onExternalOpenChange ?? setInternalOpen

  return (
    <>
      {externalOpen === undefined && (
        <div className="absolute right-3 top-3 z-20 sm:right-4 sm:top-4">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={cn(
              'flex items-center justify-center rounded-full p-2.5 sm:p-3',
              'bg-gradient-to-br from-slate-800 to-slate-900',
              'border-2 border-orange-500/50 shadow-lg shadow-orange-500/10',
              'hover:border-orange-400 hover:shadow-orange-500/20 hover:scale-105',
              'active:scale-95 transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:ring-offset-slate-900'
            )}
            aria-label="Vote to remove player"
            title="Vote to remove player"
          >
            <HugeiconsWorkoutKicking className="h-5 w-5 sm:h-6 sm:w-6 text-orange-400" />
          </button>
        </div>
      )}
      <UnoKickPanelContent open={open} onOpenChange={setOpen} />
    </>
  )
}

const UnoKickPanel = memo(UnoKickPanelImpl)
UnoKickPanel.displayName = 'UnoKickPanel'

export default UnoKickPanel
