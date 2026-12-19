import { BACKEND_URL } from '@/constants'
import { getCurrentUser } from '@/firebase/firebase'
import useGameStore from '@/stores/gameStore'
import type { Player } from '@/stores/gameStore'
import { apiGet } from '@/lib/api'

export async function getPlayers(id: string) {
  const user = await getCurrentUser()
  const token = await user?.getIdToken()

  const data = await apiGet<{ players?: unknown[]; currentPlayer?: string }>(
    `${BACKEND_URL}/game/players/${id}`,
    { headers: { Authorization: `Bearer ${token}` } }
  )

  if (!data?.players) {
    useGameStore.getState().setPlayers([])
  } else {
    useGameStore.getState().setPlayers(data.players as Player[])
    if (data.currentPlayer != null) {
      useGameStore.getState().setCurrentPlayerUid(data.currentPlayer)
    }
  }
}
