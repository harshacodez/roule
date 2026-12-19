import { Dices } from 'lucide-react'
import Dice from './DiceComponent'
import { BOARD_ZDOG_DICE_ROLLING_TIME_MS } from './dice/constants'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import useGameStore from '@/stores/gameStore'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { useUserStore } from '@/stores/userStore'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef } from 'react'
import { animate, Presence } from '@/lib/motion'
import { useIsMobile } from '@/hooks/useIsMobile'

// Define the props for the component
interface DiceRollerProps {
  onRoll: () => void
  onRollEnd: (value: number) => void
  dice: [number, number]
}

export interface DiceRollerRef {
  setCheatValue: (value: [number, number]) => void
  roll: () => void
}

function RollButtonWrap({
  onRoll,
  isRolling,
  isSocketReady,
  diceAwaitingServer,
}: {
  onRoll: () => void
  isRolling: boolean
  isSocketReady: boolean
  diceAwaitingServer: boolean
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const iconRef = useRef<HTMLSpanElement>(null)

  const handleClick = useCallback(() => {
    onRoll()
  }, [onRoll])
  useEffect(() => {
    if (wrapRef.current) animate(wrapRef.current, { opacity: 1, transform: 'translateY(0) scale(1)' }, { duration: 0.35, easing: [0.2, 1, 0.22, 1] })
  }, [])
  useEffect(() => {
    if (!iconRef.current) return
    let control: { stop: () => void } | undefined
    if (isRolling && isSocketReady) {
      control = animate(iconRef.current, { transform: ['rotate(0deg)', 'rotate(-15deg)', 'rotate(15deg)', 'rotate(-10deg)', 'rotate(10deg)', 'rotate(0deg)'] }, { duration: 0.6, repeat: Infinity, delay: 0.3 })
    } else {
      animate(iconRef.current, { transform: 'rotate(0deg)' }, { duration: 0.3 })
    }
    return () => { control?.stop?.() }
  }, [isRolling, isSocketReady])

  const label = !isSocketReady
    ? 'Connecting…'
    : diceAwaitingServer && !isRolling
      ? 'Waiting…'
      : isRolling
        ? 'Rolling…'
        : 'Roll Dice'

  const disabled = isRolling || !isSocketReady || diceAwaitingServer

  return (
    <div ref={wrapRef} style={{ opacity: 0, transform: 'translateY(8px) scale(0.98)', willChange: 'transform, opacity' }}>
      <Button
        onClick={handleClick}
        disabled={disabled}
        className={cn(
          'cursor-pointer font-bold duration-300 rounded-md flex items-center justify-center gap-2 shadow-sm hover:shadow-md',
          isSocketReady && !isRolling && !diceAwaitingServer && 'hover:scale-105 hover:font-extrabold',
          (!isSocketReady || diceAwaitingServer) && 'opacity-90',
        )}
        aria-busy={isRolling || diceAwaitingServer}
      >
        <span className="tabular-nums">{label}</span>
        <span ref={iconRef} className="scale-125 inline-block" style={{ willChange: 'transform' }}>
          <Dices className="w-8 h-8" />
        </span>
      </Button>
    </div>
  )
}

const DiceRoller = forwardRef<DiceRollerRef, DiceRollerProps>(({ onRoll, onRollEnd, dice }, ref) => {
  const firstDie = useRef<any>(null)
  const secondDie = useRef<any>(null)

  // ✅ PERF FIX: Granular selectors instead of full-store subscriptions
  const isRolling = useMonopolyStore(s => s.isRolling)
  const setIsRolling = useMonopolyStore(s => s.setIsRolling)
  const currentStage = useMonopolyStore(s => s.currentStage)
  const doubleAggregate = useMonopolyStore(s => s.doubleAggregate)
  const diceAwaitingServer = useMonopolyStore((s) => s.diceAwaitingServer)

  const userId = useUserStore((s) => s.user?.id || s.user?.uid || '')
  const currentPlayerUid = useGameStore(s => s.currentPlayerUid)
  const diceTexture = useGameStore(s => s.dice)
  const connectionStatus = useGameStore(s => s.connectionStatus)

  const rolls = useRef(0)
  const isSyncRoll = useRef(false)
  const isMobile = useIsMobile()

  const handleRollEnd = useCallback((value: number) => {
    rolls.current += 1
    if (rolls.current < 2) return

    setIsRolling(false)
    rolls.current = 0

    if (isSyncRoll.current) {
      isSyncRoll.current = false
      return
    }

    if (onRollEnd) {
      onRollEnd(value)
    }
  }, [onRollEnd, setIsRolling])

  const handleRoll = useCallback(() => {
    if (isRolling) return
    if (!useGameStore.getState().currentPlayerUid) return
    setIsRolling(true)
    onRoll()
  }, [isRolling, onRoll, setIsRolling])

  // Expose setCheatValue and roll methods to parent components (e.g. bot)
  useImperativeHandle(
    ref,
    () => ({
      setCheatValue: (value: [number, number]) => {
        if (firstDie.current && secondDie.current) {
          isSyncRoll.current = true
          setIsRolling(true)
          firstDie.current.rollDice(value[0])
          secondDie.current.rollDice(value[1])
        }
      },
      roll: () => {
        void handleRoll()
      },
    }),
    [handleRoll, setIsRolling],
  )

  useEffect(() => {
    if (dice && dice[0] > 0 && firstDie.current && secondDie.current) {
      firstDie.current.rollDice(dice[0])
      secondDie.current.rollDice(dice[1])
    }
  }, [dice])

  // If the server never answers, don't leave the player soft-locked forever.
  useEffect(() => {
    if (!diceAwaitingServer) return
    const t = window.setTimeout(() => {
      useMonopolyStore.getState().setDiceAwaitingServer(false)
    }, 15000)
    return () => window.clearTimeout(t)
  }, [diceAwaitingServer])

  // Show Roll Dice only at start of turn (BEGIN) or when player has an extra roll from doubles.
  // Hide after rolling (ROLLED) or after buying (BOUGHT) so we don't give an extra chance.
  const showRollButton =
    userId === currentPlayerUid &&
    (currentStage === 'BEGIN' || currentStage === '' || doubleAggregate > 0)
  const isSocketReady = connectionStatus === 'connected'

  // ✅ PERF FIX: Memoize dice size to prevent object recreation
  const diceSize = isMobile ? 112 : 156
  /** Subtle scene tilt (radians) — Zdog illustration only; roll logic unchanged */
  const tiltX = -0.28
  const tiltY = 0.44
  const diceStyle = useMemo(() => ({ pointerEvents: 'none' as const }), [])
  const emptyTriggers = useMemo(() => [] as string[], [])

  const firstDefault = dice[0] >= 1 && dice[0] <= 6 ? dice[0] : 6
  const secondDefault = dice[1] >= 1 && dice[1] <= 6 ? dice[1] : 6

  /** Pull die squares together — tilted 3D leaves lots of empty margin inside each fixed box */
  const dieOverlap = Math.round(diceSize * 0.32)

  return (
    <div className="flex flex-col items-center justify-center pointer-events-auto gap-0">
      <div
        className="monopoly-dice-cluster relative flex w-auto max-w-full flex-col items-center justify-center px-0 py-0"
        aria-busy={isRolling}
        style={{
          perspective: '1200px',
        }}
      >
        <div className="flex shrink-0 items-center justify-center gap-0">
          <div className="relative flex shrink-0 justify-center">
            <Dice
              ref={firstDie}
              size={diceSize}
              rollingTime={BOARD_ZDOG_DICE_ROLLING_TIME_MS}
              defaultValue={firstDefault}
              onRoll={handleRollEnd}
              style={diceStyle}
              triggers={emptyTriggers}
              texture={diceTexture as 'wood' | 'hearts' | 'forest' | 'cyberpunk' | 'lava'}
              viewRotateX={tiltX}
              viewRotateY={tiltY}
              chromeless
              frontEmphasisLighting
            />
          </div>
          <div
            className="relative flex shrink-0 justify-center"
            style={{ marginLeft: -dieOverlap }}
          >
            <Dice
              ref={secondDie}
              size={diceSize}
              rollingTime={BOARD_ZDOG_DICE_ROLLING_TIME_MS}
              defaultValue={secondDefault}
              onRoll={handleRollEnd}
              style={diceStyle}
              triggers={emptyTriggers}
              texture={diceTexture as 'wood' | 'hearts' | 'forest' | 'cyberpunk' | 'lava'}
              viewRotateX={tiltX}
              viewRotateY={tiltY}
              chromeless
              frontEmphasisLighting
            />
          </div>
        </div>
      </div>
      {showRollButton && (
        <div className="-mt-5 flex flex-col gap-y-0 justify-center items-center sm:-mt-6">
          <Presence visible={true}>
            <RollButtonWrap
              onRoll={handleRoll}
              isRolling={isRolling}
              isSocketReady={isSocketReady}
              diceAwaitingServer={diceAwaitingServer}
            />
          </Presence>
          {!isSocketReady && (
            <span className="text-xs text-muted-foreground">Connecting…</span>
          )}
        </div>
      )}
    </div>
  )
})

DiceRoller.displayName = 'DiceRoller'

export default DiceRoller
