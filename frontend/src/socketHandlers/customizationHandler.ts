import useGameStore from '@/stores/gameStore'
import { useUserStore } from '@/stores/userStore'
import { useStarterStore } from '@/stores/starterStore'
import { useLudoStore } from '@/stores/ludoStore'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { game } from '@/proto/generated'

export function CustomizationHandler(msg: game.ICustomization) {
  if (msg.theme) {
    const gameType = useStarterStore.getState().gameType
    if (gameType === 'monopoly') {
      useMonopolyStore.getState().setTheme(msg.theme)
    } else {
      useLudoStore.getState().setTheme(msg.theme)
    }
  }

  const players = useGameStore.getState().players
  const playerIndex = players.findIndex(p => p.uid === msg.userId)

  if (playerIndex !== -1) {
    const updatedPlayers = [...players]
    const player = { ...updatedPlayers[playerIndex] }

    if (msg.token) player.token = msg.token
    if (msg.color) player.color = msg.color
    if (msg.deck) player.deck = msg.deck

    updatedPlayers[playerIndex] = player
    useGameStore.getState().setPlayers(updatedPlayers)

    const currentUserUid = useUserStore.getState().user?.id
    if (msg.userId === currentUserUid) {
      if (msg.color) {
        useUserStore.getState().setUserColor(msg.color)
        useStarterStore.getState().setColor(msg.color)
        localStorage.setItem('userColor', msg.color)
      }
      if (msg.token) {
        useStarterStore.getState().setToken(msg.token)
      }
      if (msg.deck) {
        useStarterStore.getState().setDeck(msg.deck)
      }
    }
  }
}
