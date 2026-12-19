import { DiceSender } from '@/gameHandlers/monopolyHandlers'
import useGameStore from '@/stores/gameStore'
import { useMonopolyStore } from '@/stores/monopolyStore'

const rollDice = async () => {
  const currentPlayerUid = useGameStore.getState().currentPlayerUid
  if (!currentPlayerUid) return

  const mono = useMonopolyStore.getState()
  mono.setDiceAwaitingServer(true)

  const die1 = Math.floor(Math.random() * 6) + 1
  const die2 = Math.floor(Math.random() * 6) + 1
  mono.setDiceValue([die1, die2])

  const ok = await DiceSender(currentPlayerUid, [die1, die2])
  if (!ok) {
    mono.setDiceAwaitingServer(false)
  }
}

/**
 * Move a player's token to a target position
 * CSS handles the smooth animation automatically
 */
const moveToken = (playerId: string, position: number) => {
  useMonopolyStore.getState().changePlayerPosition(playerId, position)
}

export { moveToken, rollDice }
