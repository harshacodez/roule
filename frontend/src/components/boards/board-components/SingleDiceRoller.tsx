import { Button } from '@/components/ui/button'
import { useIsMobile } from '@/hooks/useIsMobile'
import useGameStore from '@/stores/gameStore'
import { useLudoStore } from '@/stores/ludoStore'
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import Dice from './DiceComponent'
import { BOARD_ZDOG_DICE_ROLLING_TIME_MS } from './dice/constants'
import { cn } from '@/lib/utils'

interface SingleDiceRollerProps {
  onRollEnd?: (value: number) => void
  dice?: { value: number; roll: number } | number
  onRollClick: () => void
  disabled?: boolean
}

export interface SingleDiceRollerRef {
  rollButtonRef: React.RefObject<HTMLButtonElement | null>
  setCheatValue: (value: number) => void
  roll: () => void
}

const SingleDiceRoller = forwardRef<SingleDiceRollerRef, SingleDiceRollerProps>(
  ({ onRollEnd, dice, onRollClick, disabled = false }, ref) => {
    const die = useRef<any>(null)
    const { isRolling, setIsRolling } = useLudoStore()
    const rollButtonRef = useRef<HTMLButtonElement>(null)
    const gameStore = useGameStore()
    const isMobile = useIsMobile()
    // Monopoly uses ~112/156px per die; one Ludo die should read clearly but stay smaller than that pair.
    const diceSize = isMobile ? 100 : 122

    const isSyncRoll = useRef(false)

    useImperativeHandle(ref, () => ({
      rollButtonRef,
      setCheatValue: (value: number) => {
        if (die.current) {
          isSyncRoll.current = true
          setIsRolling(true)
          die.current.rollDice(value)
        }
      },
      roll: () => {
        if (isRolling || disabled) return
        setIsRolling(true)
        onRollClick()
      },
    }))

    const triggerRoll = () => {
      if (isRolling || disabled) return
      setIsRolling(true)
      onRollClick()
    }

    const handleButtonClick = () => {
      triggerRoll()
    }

    const handleDiceClick = () => {
      triggerRoll()
    }

    const handleRollAnimationEnd = (value: number) => {
      setIsRolling(false)
      if (isSyncRoll.current) {
        isSyncRoll.current = false
        return
      }
      if (onRollEnd) {
        onRollEnd(value)
      }
    }

    useEffect(() => {
      const diceValue = typeof dice === 'object' ? dice.value : dice

      if (diceValue && diceValue > 0 && isRolling) {
        let attempts = 0
        const maxAttempts = 5

        const tryRollDice = () => {
          if (die.current) {
            die.current.rollDice(diceValue)
            return true
          } else if (attempts < maxAttempts) {
            attempts++
            setTimeout(tryRollDice, 50)
            return false
          } else {
            console.error('Failed to trigger dice roll after max attempts')
            setIsRolling(false)
            return false
          }
        }

        tryRollDice()

        const safetyTimeout = setTimeout(() => {
          console.warn('Dice animation timeout - forcing reset')
          setIsRolling(false)
        }, BOARD_ZDOG_DICE_ROLLING_TIME_MS + 600)

        return () => clearTimeout(safetyTimeout)
      }
    }, [dice, isRolling])

    return (
      <div
        className={cn(
          'mx-auto flex w-full max-w-xs flex-col items-center justify-center rounded-2xl border border-border/50 bg-card/60 shadow-lg backdrop-blur-md',
          'px-4 py-3 sm:max-w-sm sm:px-5 sm:py-4 md:max-w-md md:px-6 md:py-5'
        )}
      >
        <div className="flex w-full items-center justify-between gap-3 md:flex-col">
          {/* Dice area (clickable) */}
          <div
            className={cn(
              'relative mb-0 flex flex-1 items-center justify-center',
              'py-2 sm:py-3 md:mb-3 md:py-5',
              disabled || isRolling ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'
            )}
            onClick={handleDiceClick}
            role="button"
            aria-disabled={isRolling || disabled}
          >
            <div className="pointer-events-none transition-transform duration-300">
              <Dice
                ref={die}
                triggers={[]}
                size={diceSize}
                rollingTime={BOARD_ZDOG_DICE_ROLLING_TIME_MS}
                onRoll={handleRollAnimationEnd}
                texture={gameStore.dice as 'wood' | 'hearts' | 'forest' | 'cyberpunk' | 'lava'}
                style={{ pointerEvents: 'none' }}
                cheatValue={typeof dice === 'object' ? dice.value : dice}
                defaultValue={typeof dice === 'object' ? dice.value : dice || 3}
              />
            </div>
          </div>

          {/* Roll button (sideways on mobile, below on desktop) */}
          <Button
            className={cn(
              'inline-flex h-11 items-center justify-center gap-2 rounded-md text-xs font-semibold tracking-[0.12em]',
              'bg-primary text-primary-foreground shadow-md transition-all duration-200 hover:bg-primary/90',
              'hover:-translate-y-0.5',
              'focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              'active:translate-y-0 active:scale-[0.99]',
              'disabled:cursor-not-allowed disabled:opacity-70',
              'px-4 min-w-[110px] md:w-full md:px-4 md:mt-1',
              'sm:h-12 sm:text-sm'
            )}
            onClick={handleButtonClick}
            disabled={isRolling || disabled}
            ref={rollButtonRef}
          >
            {isRolling ? 'ROLLING...' : 'ROLL DICE'}
          </Button>
        </div>
      </div>
    )
  }
)

SingleDiceRoller.displayName = 'SingleDiceRoller'

export default SingleDiceRoller