import React, { useEffect, useMemo, useRef } from 'react'
import SingleDiceRoller, {
  type SingleDiceRollerRef,
} from '../SingleDiceRoller'
import { rollDie } from '@/games/ludoLogic'
import useGameStore from '@/stores/gameStore'
import { useLudoStore } from '@/stores/ludoStore'
import { useUserStore } from '@/stores/userStore'

const LudoDiceControls: React.FC = () => {
  const dieValue = useLudoStore((s) => s.dieValue)
  const currentStage = useLudoStore((s) => s.currentStage)
  const triggerDiceAnimation = useLudoStore((s) => s.triggerDiceAnimation)
  const setTriggerDiceAnimation = useLudoStore((s) => s.setTriggerDiceAnimation)

  const currentPlayerUid = useGameStore((s) => s.currentPlayerUid)
  const connectionStatus = useGameStore((s) => s.connectionStatus)
  const userId = useUserStore((s) => s.user?.id)
  const isSpectator = useGameStore((s) => {
    if (!userId) return false
    return !s.players.some((p) => p.uid === userId)
  })
  const isCurrentPlayerBot = useGameStore((s) => {
    const current = s.players.find((p) => p.uid === s.currentPlayerUid)
    return current?.isBot === true
  })

  const singleDiceRollerRef = useRef<SingleDiceRollerRef>(null)

  const diceDisabled = useMemo(() => {
    if (isSpectator) return true
    if (connectionStatus !== 'connected') return true

    // Only the current human player can roll; bots are handled entirely by the backend
    if (currentStage !== 'ROLL') return true

    const isMyTurn = currentPlayerUid === userId
    if (isCurrentPlayerBot) return true
    if (!isMyTurn) return true

    return false
  }, [isSpectator, connectionStatus, currentPlayerUid, userId, currentStage, isCurrentPlayerBot])

  useEffect(() => {
    if (triggerDiceAnimation != null && triggerDiceAnimation > 0) {
      singleDiceRollerRef.current?.setCheatValue(triggerDiceAnimation)
      setTriggerDiceAnimation(null)
    }
  }, [triggerDiceAnimation, setTriggerDiceAnimation])

  return (
    <SingleDiceRoller
      ref={singleDiceRollerRef}
      onRollClick={rollDie}
      dice={dieValue}
      disabled={diceDisabled}
    />
  )
}

export default React.memo(LudoDiceControls)

