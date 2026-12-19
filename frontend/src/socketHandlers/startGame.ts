import { game, message } from '@/proto/generated'
import { useStarterStore } from '@/stores/starterStore'
import { useLudoStore } from '@/stores/ludoStore'
import { useMonopolyStore } from '@/stores/monopolyStore'
import useGameStore from '@/stores/gameStore'

export default function StartGame(gameSocket: WebSocket, _gameSlug: string) {
  const starterState = useStarterStore.getState()

  const startGame = game.GameInfo.create({
    didStart: true,
    gameType: starterState.gameType,
    gameId: starterState.gameId,
    money: starterState.money,
    mortgage: starterState.mortgage,
    holidayCash: starterState.holidayCash,
    auction: starterState.auction,
    evenBuild: starterState.evenBuild,
    maxPlayers: starterState.maxPlayers,
    shufflePlayers: true,
    messageType: 'START_GAME_REQUEST',
    dice: starterState.dice,
  })

  if (starterState.gameType === 'uno') {
    startGame.handSize = 7
  }

  if (starterState.gameType === 'ludo') {
    startGame.theme = useLudoStore.getState().theme || 'default'
  }

  if (starterState.gameType === 'monopoly') {
    startGame.monopolyBoardTheme = useMonopolyStore.getState().theme || 'default'

    // Persist host settings into monopoly store so the Game Details popover
    // can display them immediately (without waiting for the backend API).
    useMonopolyStore.getState().setMortgageEnabled(starterState.mortgage)
    useMonopolyStore.getState().setAuctionEnabled(starterState.auction)
    useMonopolyStore.getState().setEvenBuildEnabled(starterState.evenBuild)
    useMonopolyStore.getState().setVacationCashEnabled(starterState.holidayCash)
    useGameStore.getState().setStartMoney(starterState.money)
  }

  const wrapper = message.Message.create({
    gameInfo: startGame,
  })

  const encodedData = message.Message.encode(wrapper).finish()

  gameSocket.send(encodedData)
}
