import useGameStore from '@/stores/gameStore'

export async function ChatHandler(msg: any) {
  useGameStore.getState().setChatMessages([
    ...useGameStore.getState().chatMessages,
    {
      name: msg.name,
      contents: msg.message,
      uid: msg.uid,
      id: crypto.randomUUID(),
    },
  ])

  console.log(useGameStore.getState().chatMessages)
}
