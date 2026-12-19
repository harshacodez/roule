import { DieUpdate } from '@/gameHandlers/ludoHandler'
import { useLudoStore } from '@/stores/ludoStore'

const getLudoStore = () => useLudoStore.getState()

//CHANGE TOKEN POSITION

export async function rollDie() {
  const ludoStore = getLudoStore()
  const dieValue = Math.floor(Math.random() * 6) + 1
  const validValue = dieValue >= 1 && dieValue <= 6 ? dieValue : 1
  ludoStore.setDieValue(validValue)
  const sent = await DieUpdate(validValue)
  if (!sent) {
    ludoStore.setDieValue(0)
    ludoStore.setIsRolling(false)
    console.warn('Roll die: message could not be sent (socket not ready or disconnected)')
  }
}
