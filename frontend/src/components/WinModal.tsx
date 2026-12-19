import React, { useEffect, useMemo, useRef } from 'react'
import { animate, Presence } from '@/lib/motion'
import useGameStore from '@/stores/gameStore'
import { useUserStore } from '@/stores/userStore'
import { Button } from './ui/button'
import { Trophy, Medal } from 'lucide-react'
import { EndGameRequest, UnoContinePlayingRequest } from '@/gameHandlers/unoHandler'
import { LudoEndGameRequest, LudoContinuePlayingRequest } from '@/gameHandlers/ludoHandler'
import { MonopolyEndGameRequest } from '@/gameHandlers/monopolyHandlers'

const WinModal = React.memo(function WinModal() {
  // Subscribe only to the fields that affect this component.
  // This makes WinModal "surgical" and prevents unrelated gameStore updates
  // (like currentPlayer changes during dice press) from causing re-renders.
  const showWinModal = useGameStore((s) => s.showWinModal)
  const setShowWinModal = useGameStore((s) => s.setShowWinModal)
  const winners = useGameStore((s) => s.winners)
  const currentGame = useGameStore((s) => s.currentGame)
  const winPromptWinnerCount = useGameStore((s) => s.winPromptWinnerCount)
  const user = useUserStore((state) => state.user)
  const backdropRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const iconRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  const path = typeof window !== 'undefined' ? window.location.pathname : ''
  const inferredGame =
    currentGame ||
    (path.includes('/game/ludo/') ? 'ludo'
      : path.includes('/game/tycoon/') ? 'tycoon'
      : path.includes('/game/crazy-8s/') ? 'crazy-8s'
      : currentGame)

  const endGameRequest = useMemo(() => {
    return inferredGame === 'ludo'
      ? LudoEndGameRequest
      : inferredGame === 'tycoon' || inferredGame === 'monopoly'
        ? MonopolyEndGameRequest
        : EndGameRequest
  }, [inferredGame])

  const continuePlayingRequest = useMemo(() => {
    return inferredGame === 'ludo'
      ? LudoContinuePlayingRequest
      : inferredGame === 'crazy-8s' || inferredGame === 'uno'
        ? UnoContinePlayingRequest
        : null
  }, [inferredGame])

  const { isWinner, mainWinner, isHostPrompt } = useMemo(() => {
    const mainWinnerLocal = winners[0]
    const isWinnerLocal = winners.length > 0 && mainWinnerLocal?.uid === user?.id
    return {
      isWinner: isWinnerLocal,
      mainWinner: mainWinnerLocal,
      isHostPrompt: winPromptWinnerCount > 0 && (!isWinnerLocal || winPromptWinnerCount > 1),
    }
  }, [winners, user?.id, winPromptWinnerCount])

  useEffect(() => {
    if (!showWinModal) return
    backdropRef.current && animate(backdropRef.current, { opacity: 1 }, { duration: 0.25 })
    if (cardRef.current) {
      animate(cardRef.current, { opacity: 1, transform: 'scale(1) translateY(0)' }, { duration: 0.4, easing: [0.2, 1, 0.22, 1] })
    }
    if (iconRef.current) {
      animate(iconRef.current, { opacity: 1, transform: 'rotate(0deg) scale(1)' }, { delay: 0.2, duration: 0.4, easing: [0.2, 1, 0.22, 1] })
    }
    if (titleRef.current) {
      animate(titleRef.current, { opacity: 1, transform: 'translateY(0)' }, { delay: 0.3, duration: 0.25 })
    }
    if (bodyRef.current) {
      animate(bodyRef.current, { opacity: 1 }, { delay: 0.4, duration: 0.25 })
    }
  }, [showWinModal])

  return (
    <Presence visible={showWinModal} exitDuration={0.25}>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4" style={{ opacity: 0 }}>
        <div
          ref={backdropRef}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
          style={{ opacity: 0 }}
          aria-hidden
        />
        <div
          ref={cardRef}
          className="relative w-full max-w-lg bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-500/50 rounded-2xl shadow-[0_0_50px_rgba(245,158,11,0.3)] overflow-hidden"
          style={{ opacity: 0, transform: 'scale(0.5) translateY(50px)', willChange: 'transform, opacity' }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent opacity-50" />
          <div className="relative p-8 flex flex-col items-center text-center z-10">
            <div
              ref={iconRef}
              className={`mb-6 p-4 rounded-full shadow-lg`}
              style={{
                opacity: 0,
                transform: 'rotate(-180deg) scale(0)',
                willChange: 'transform, opacity',
                background: isHostPrompt
                  ? 'linear-gradient(to bottom right, rgb(59 130 246), rgb(79 70 229))'
                  : isWinner
                    ? 'linear-gradient(to bottom right, rgb(251 191 36), rgb(234 88 12))'
                    : 'linear-gradient(to bottom right, rgb(71 85 105), rgb(30 41 59))',
                boxShadow: isHostPrompt ? '0 0 30px rgba(59, 130, 246, 0.3)' : isWinner ? '0 0 30px rgba(245, 158, 11, 0.3)' : '0 0 30px rgba(100, 116, 139, 0.3)',
              }}
            >
              {isHostPrompt ? <Medal className="w-12 h-12 text-white" /> : isWinner ? <Trophy className="w-12 h-12 text-white" /> : <Medal className="w-12 h-12 text-white" />}
            </div>
            <h2
              ref={titleRef}
              className={`text-3xl sm:text-4xl font-black text-transparent bg-clip-text mb-2 drop-shadow-sm`}
              style={{
                opacity: 0,
                transform: 'translateY(20px)',
                willChange: 'transform, opacity',
                backgroundImage: isHostPrompt
                  ? 'linear-gradient(to right, rgb(147 197 253), rgb(199 210 254), rgb(147 197 253))'
                  : isWinner
                    ? 'linear-gradient(to right, rgb(253 224 71), rgb(254 240 138), rgb(253 224 71))'
                    : 'linear-gradient(to right, rgb(203 213 225), rgb(255 255 255), rgb(203 213 225))',
              }}
            >
              {isHostPrompt
                ? (winPromptWinnerCount === 1 ? 'PLAYER FINISHED!' : 'PLAYERS FINISHING!')
                : isWinner ? 'VICTORY!' : 'GAME OVER'}
            </h2>
            <div ref={bodyRef} className="text-slate-300 text-lg mb-6 w-full" style={{ opacity: 0 }}>
              {isHostPrompt ? (
                winPromptWinnerCount === 1
                  ? <p>{mainWinner?.name || 'A player'} finished first!</p>
                  : <p>{winPromptWinnerCount} players have finished!</p>
              ) : isWinner ? (
                <p>You won the game!</p>
              ) : (
                <p>{mainWinner?.name || 'Someone'} won the game!</p>
              )}
              {winners.length > 0 && (
                <div className="mt-6 bg-slate-900/50 rounded-xl p-4 border border-slate-800">
                  <h3 className="text-sm uppercase tracking-wider text-slate-500 font-bold mb-3">Finished So Far</h3>
                  <div className="space-y-2">
                    {winners.map((player, index) => (
                      <div key={player.uid || index} className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50">
                        <div className="flex items-center gap-3">
                          <div className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${
                            index === 0 ? 'bg-amber-500 text-black' :
                            index === 1 ? 'bg-slate-400 text-black' :
                            index === 2 ? 'bg-orange-700 text-white' : 'bg-slate-700 text-slate-400'
                          }`}>
                            {index + 1}
                          </div>
                          <span className={`font-medium ${player.uid === user?.id ? 'text-amber-400' : 'text-slate-200'}`}>
                            {player.name} {player.uid === user?.id && '(You)'}
                          </span>
                        </div>
                        {index === 0 && <Trophy className="w-4 h-4 text-amber-500" />}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <span className="text-sm opacity-70 mt-6 block">
                {isHostPrompt
                  ? 'Do you want to keep going for the remaining positions?'
                  : (inferredGame === 'ludo' || inferredGame === 'crazy-8s' || inferredGame === 'uno')
                    ? 'Do you want to continue playing for other positions?'
                    : 'View the full results and stats.'}
              </span>
            </div>
            <div className="flex gap-4 w-full">
              <Button
                variant="outline"
                className="flex-1 border-slate-700 hover:bg-slate-800 text-slate-300"
                onClick={() => {
                  setShowWinModal(false)
                  endGameRequest()
                }}
              >
                {continuePlayingRequest ? 'End Game' : 'View Results'}
              </Button>
              {continuePlayingRequest && (
                <Button
                  className="flex-1 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold shadow-lg shadow-amber-500/20 border-none"
                  onClick={() => {
                    setShowWinModal(false)
                    continuePlayingRequest()
                  }}
                >
                  Continue Playing
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Presence>
  )
})

export default WinModal
