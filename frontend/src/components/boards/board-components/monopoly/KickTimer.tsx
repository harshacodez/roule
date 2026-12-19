import { memo, useEffect, useState } from 'react'
import useGameStore from '@/stores/gameStore'
import { useShallow } from 'zustand/react/shallow'
import { cn } from '@/lib/utils'
import { Timer } from 'lucide-react'
import { message } from '@/proto/generated'
import { SocketSender } from '@/helpers/sockets'
import { game } from '@/proto/generated'
import { logStore } from '@/stores/logStore'

/**
 * KickTimer - Automatic kick mechanism for wasting time
 * 
 * When the first player votes to kick the current turn player, a 120-second timer starts.
 * This timer serves as an automatic enforcement mechanism to prevent game stalling when:
 * - A player goes offline and there's no clear majority to kick them
 * - Players are inactive and not responding
 * - Players are deliberately wasting time
 * 
 * If the timer expires before:
 * - The player is kicked (majority reached), OR
 * - The turn ends normally
 * Then the current player is AUTOMATICALLY KICKED from the game and their turn is ended.
 * 
 * The existing kick mechanism (majority vote = immediate kick) remains fully functional.
 */
const KickTimer = memo(() => {
  const { kickTimerEnd, currentPlayerUid, currentGame, players } = useGameStore(
    useShallow((state) => ({
      kickTimerEnd: state.kickTimerEnd,
      currentPlayerUid: state.currentPlayerUid,
      currentGame: state.currentGame,
      players: state.players,
    })),
  )
  const [timeRemaining, setTimeRemaining] = useState<number>(0)
  const [hasExpired, setHasExpired] = useState(false)

  // Check if current player was already kicked
  const currentPlayer = players.find(p => p.uid === currentPlayerUid)
  const isPlayerKicked = currentPlayer?.isKicked === true

  useEffect(() => {
    if (!kickTimerEnd || isPlayerKicked) {
      setTimeRemaining(0)
      setHasExpired(false)
      return
    }

    const updateTimer = () => {
      const now = Date.now()
      const remaining = Math.max(0, kickTimerEnd - now)
      setTimeRemaining(remaining)

      // Use <= 0 rather than === 0 so we don't miss the expiry due to interval throttling.
      if (remaining <= 0 && !hasExpired) {
        setHasExpired(true)
        // Auto-kick player and end turn when timer expires (for wasting time)
        handleTimerExpiry()
      }
    }

    updateTimer()
    // Update at 250ms to significantly reduce React commits while keeping the progress bar smooth.
    const interval = setInterval(updateTimer, 250)

    return () => clearInterval(interval)
  }, [kickTimerEnd, hasExpired, isPlayerKicked])

  const handleTimerExpiry = () => {
    // Double-check the player wasn't kicked before taking action
    const currentState = useGameStore.getState()
    const player = currentState.players.find(p => p.uid === currentPlayerUid)
    
    if (player?.isKicked || !currentPlayerUid) {
      // Player was already kicked by majority vote
      currentState.clearKickTimer()
      return
    }

    // Log the auto-kick event
    logStore.addLog({
      type: 'KICK',
      playerId: currentPlayerUid,
      playerName: player?.name || 'Unknown',
      message: 'was automatically kicked for taking too long (120s timer expired)',
    })

    // Timer expired: Kick the player for wasting time
    const kickMsg = message.Message.create({
      kick: {
        kicked: currentPlayerUid,
      }
    })
    SocketSender(kickMsg)

    // Also end their turn (only for Monopoly)
    if (currentGame === 'monopoly') {
      const monopolyMsg = game.Monopoly.create({
        actionType: 'END_TURN',
      })
      const turnMsg = message.Message.create({
        monopoly: monopolyMsg,
      })
      SocketSender(turnMsg)
    }

    // Update local state
    currentState.setPlayerKicked(currentPlayerUid)
    currentState.clearKickTimer()
  }

  if (!kickTimerEnd || timeRemaining === 0) {
    return null
  }

  const seconds = Math.ceil(timeRemaining / 1000)
  const progress = (timeRemaining / 120000) * 100 // 120000ms = 120 seconds
  const isUrgent = seconds <= 30
  const isCritical = seconds <= 10

  return (
    <div className="w-full max-w-[200px] pointer-events-auto">
      <div
        className={cn(
          'relative overflow-hidden rounded-xl border-2 backdrop-blur-md transition-all duration-300',
          'shadow-lg',
          isCritical && 'animate-pulse border-red-500 bg-red-500/20',
          isUrgent && !isCritical && 'border-orange-500 bg-orange-500/10',
          !isUrgent && 'border-yellow-500/50 bg-yellow-500/5'
        )}
      >
        {/* Progress bar background */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
        
        {/* Animated progress bar */}
        <div
          className={cn(
            'absolute inset-0 transition-all duration-100 ease-linear',
            isCritical && 'bg-gradient-to-r from-red-600/40 via-red-500/30 to-red-400/40',
            isUrgent && !isCritical && 'bg-gradient-to-r from-orange-600/30 via-orange-500/20 to-orange-400/30',
            !isUrgent && 'bg-gradient-to-r from-yellow-600/20 via-yellow-500/15 to-yellow-400/20'
          )}
          style={{
            width: `${progress}%`,
            transformOrigin: 'left',
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex items-center gap-2 px-3 py-2">
          {/* Icon */}
          <div
            className={cn(
              'flex items-center justify-center rounded-lg p-1.5 shrink-0',
              isCritical && 'bg-red-500/30',
              isUrgent && !isCritical && 'bg-orange-500/30',
              !isUrgent && 'bg-yellow-500/20'
            )}
          >
            <Timer
              className={cn(
                'w-4 h-4',
                isCritical && 'text-red-400',
                isUrgent && !isCritical && 'text-orange-400',
                !isUrgent && 'text-yellow-400'
              )}
            />
          </div>

          {/* Timer text */}
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-[9px] font-medium text-muted-foreground uppercase tracking-wider">
              Kick Vote Timer
            </span>
            <div className="flex items-baseline gap-1">
              <span
                className={cn(
                  'text-lg font-bold tabular-nums tracking-tight',
                  isCritical && 'text-red-400',
                  isUrgent && !isCritical && 'text-orange-400',
                  !isUrgent && 'text-yellow-400'
                )}
              >
                {seconds}
              </span>
              <span
                className={cn(
                  'text-xs font-medium',
                  isCritical && 'text-red-400/70',
                  isUrgent && !isCritical && 'text-orange-400/70',
                  !isUrgent && 'text-yellow-400/70'
                )}
              >
                sec
              </span>
            </div>
          </div>

          {/* Pulse indicator for critical state */}
          {isCritical && (
            <div className="absolute -right-1 -top-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </div>
          )}
        </div>

        {/* Bottom glow effect */}
        <div
          className={cn(
            'absolute bottom-0 left-0 right-0 h-px',
            isCritical && 'bg-gradient-to-r from-transparent via-red-400 to-transparent',
            isUrgent && !isCritical && 'bg-gradient-to-r from-transparent via-orange-400 to-transparent',
            !isUrgent && 'bg-gradient-to-r from-transparent via-yellow-400 to-transparent'
          )}
        />
      </div>

      {/* Warning message for critical time */}
      {isCritical && (
        <div className="mt-1 text-center">
          <span className="text-[9px] font-medium text-red-400 animate-pulse">
            Turn ending soon!
          </span>
        </div>
      )}
    </div>
  )
})

KickTimer.displayName = 'KickTimer'

export default KickTimer
