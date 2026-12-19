import useGameStore from '@/stores/gameStore'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { useUnoStore } from '@/stores/unoStore'
import { toast } from 'sonner'

/** Message text that means "you rolled doubles, roll again" — show Roll Dice button when we get this. */
const ROLL_AGAIN_ERROR_MARKERS = ['Roll again', 'Double the dice first']

function isRollAgainError(message: string | undefined): boolean {
  if (!message || typeof message !== 'string') return false
  return ROLL_AGAIN_ERROR_MARKERS.some((m) => message.includes(m))
}

export const handleStartErrors = (msg: any) => {
  // If we have a pending Uno play, backend likely rejected it: trigger card withdraw animation
  const pending = useUnoStore.getState().pendingPlayCard
  if (pending && Date.now() - pending.sentAt < 10000) {
    useUnoStore.getState().triggerErrorWithdraw()
  }

  // When server says "roll again" (e.g. tried to end turn after doubles), ensure Roll Dice button shows
  if (isRollAgainError(msg?.message) || isRollAgainError(msg?.title)) {
    useMonopolyStore.getState().setDoubleAggregate(1)
  }

  toast.error(msg.message)
  useGameStore.getState().setStartError({
    message: msg.message,
    title: msg.title,
    code: msg.code,
  })
}
