import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Loader2, LogOut, Play, UserPlus, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useEffect, useRef } from 'react'
import { animate, Presence } from '@/lib/motion'

interface LobbyActionsProps {
  hasJoined: boolean
  isHost: boolean
  socketConnected: boolean
  actionState: 'joining' | 'starting' | null
  playersLength: number
  canStartGame: boolean
  startDisabledReason: string
  handleJoin: () => void
  handleStart: () => void
  handleLeaveLobby: () => void
  lg?: boolean
  /** Mobile bot lobby: pin Join/Start to the right instead of full-width strip */
  alignEnd?: boolean
}

export default function LobbyActions({
  hasJoined,
  isHost,
  socketConnected,
  actionState,
  canStartGame,
  startDisabledReason,
  handleJoin,
  handleStart,
  handleLeaveLobby,
  lg = false,
  alignEnd = false,
}: LobbyActionsProps) {
  const wide = lg && !alignEnd
  return (
    <div
      className={cn(
        'flex items-center gap-3',
        wide && 'w-full',
        alignEnd && 'w-auto shrink-0 justify-end',
      )}
    >
      {hasJoined && !lg && (
        <Presence visible={true} exitDuration={0.2}>
          <LobbyBlock enter={{ opacity: 1, transform: 'scale(1) translateX(0)' }} initial={{ opacity: 0, transform: 'scale(0.8) translateX(-10px)' }} className="">
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <Button variant="outline" size="default" className="gap-2 transition-all active:scale-[0.98] text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={handleLeaveLobby} data-testid="leave-lobby-button">
                      <LogOut className="w-4 h-4" />
                    </Button>
                  </div>
                </TooltipTrigger>
                <TooltipContent>Leave the lobby</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </LobbyBlock>
        </Presence>
      )}

      <Presence visible={!hasJoined} exitDuration={0.2}>
        <LobbyBlock enter={{ opacity: 1, transform: 'translateY(0)' }} initial={{ opacity: 0, transform: 'translateY(15px)' }} className={wide ? 'flex-1' : ''}>
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="default" size={lg ? 'lg' : 'default'} className={cn('gap-2 transition-all active:scale-[0.98]', lg && 'h-12 text-base font-semibold', wide && 'w-full')} onClick={handleJoin} disabled={hasJoined || actionState === 'joining' || !socketConnected} data-testid="join-lobby-button">
                  {!socketConnected || actionState === 'joining' ? <Loader2 className="w-5 h-5 animate-spin" /> : <UserPlus className="w-5 h-5" />}
                  {!socketConnected ? 'Connecting...' : actionState === 'joining' ? 'Joining...' : 'Join Lobby'}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{!socketConnected ? 'Connecting to server...' : 'Join the game lobby'}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </LobbyBlock>
      </Presence>

      <Presence visible={hasJoined && isHost} exitDuration={0.2}>
        <LobbyBlock enter={{ opacity: 1, transform: 'translateY(0) scale(1)' }} initial={{ opacity: 0, transform: 'translateY(15px) scale(0.95)' }} className={wide ? 'flex-1' : ''}>
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className={wide ? 'flex-1' : ''}>
                  <Button
                    variant="default"
                    size={lg ? 'lg' : 'default'}
                    className={cn('gap-2 transition-all active:scale-[0.98] font-bold text-base shadow-[0_0_20px_rgba(var(--primary),0.3)] hover:shadow-[0_0_25px_rgba(var(--primary),0.5)]', lg && 'h-12 bg-primary hover:bg-primary/90 text-primary-foreground', wide && 'w-full', !canStartGame && 'opacity-60 cursor-not-allowed pointer-events-auto hover:bg-primary')}
                    onClick={() => { if (!canStartGame) { startDisabledReason && import('sonner').then(m => m.toast.error(startDisabledReason)); return }; handleStart() }}
                    disabled={actionState === 'starting'}
                  >
                    {actionState === 'starting' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 fill-current" />}
                    {actionState === 'starting' ? 'Starting...' : 'Start Game'}
                  </Button>
                </div>
              </TooltipTrigger>
              <TooltipContent>{startDisabledReason}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </LobbyBlock>
      </Presence>

      <Presence visible={hasJoined && !isHost} exitDuration={0.2}>
        <LobbyBlock enter={{ opacity: 1, transform: 'translateY(0)' }} initial={{ opacity: 0, transform: 'translateY(15px)' }} className={wide ? 'flex-1' : ''}>
          <Button variant="outline" size={lg ? 'lg' : 'default'} className={cn('gap-2 pointer-events-none opacity-80', lg && 'h-12 text-base border-primary/20 text-primary/80 bg-primary/5', wide && 'w-full')} disabled>
            <Clock className="w-5 h-5 animate-pulse" />
            Waiting for Host...
          </Button>
        </LobbyBlock>
      </Presence>
    </div>
  )
}

function LobbyBlock({
  children,
  className,
  enter,
  initial,
}: {
  children: React.ReactNode
  className: string
  enter: { opacity: number; transform: string }
  initial: { opacity: number; transform: string }
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, enter, { duration: 0.25 })
  }, [])
  return (
    <div ref={ref} className={className} style={{ opacity: initial.opacity, transform: initial.transform, willChange: 'transform, opacity' }}>
      {children}
    </div>
  )
}
