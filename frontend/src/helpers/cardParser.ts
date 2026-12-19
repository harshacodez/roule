import type { UnoCardProps } from '@/components/boards/board-components/uno/unoCard'
import useGameStore from '@/stores/gameStore'
import { useUnoStore } from '@/stores/unoStore'

export const cardParser = (card: string) => {
  const cardArr = card.split('')
  let cardNum = ''

  const color = cardArr[0]

  if (cardArr[1] == '1' && cardArr.length > 3) {
    cardNum += cardArr[1] + cardArr[2]
  } else {
    cardNum += cardArr[1]
  }

  const parsedColor =
    color === 'r'
      ? 'red'
      : color === 'b'
        ? 'blue'
        : color === 'g'
          ? 'green'
          : color === 'y'
            ? 'yellow'
            : 'black'

  const cardObj = {
    color: parsedColor,
    number: cardNum,
    id: card,
  }

  return cardObj
}

const cardArrParser = (cards: string[] | null | undefined) => {
  if (!cards) return []
  return cards.map((card) => cardParser(card))
}

export const cardDiscardParser = (card: string) => {
  return [cardParser(card)]
}

export const cardValidator = (card: string, topCard: string) => {
  // Get store state lazily to avoid circular dependency issues
  const unoStore = useUnoStore.getState()
  const gameStore = useGameStore.getState()

  let currentColor = unoStore.currentColor
  const cardObj = cardParser(card) as UnoCardProps
  const topCardObj = cardParser(topCard) as UnoCardProps
  const plusAggregate = unoStore.aggregate
  const currentPlayer = gameStore.currentPlayerUid
  const lastDrawnPlayer = unoStore.lastDrawnPlayer
  const players = gameStore.players;
  const playerIds: string[] = players.map(p => p.uid!);
  console.log('DEBUG: unoPreviousPlayer INPUTS:', { playerIds, currentPlayer, clockWise: unoStore.clockWise })
  const previousPlayer = unoPreviousPlayer(playerIds, currentPlayer!, unoStore.clockWise)

  if (plusAggregate > 0 && !checkAggregateCard(card)) {
    const isTopPlusTwo = topCardObj.number == "12"
    const isTopPlusFour = topCardObj.number == "13"
    const isSameColorAsCurrent = cardObj.color == currentColor

    const allowOnPlusTwo =
      isTopPlusTwo && plusAggregate < 2 && isSameColorAsCurrent

    const allowOnPlusFour =
      isTopPlusFour && plusAggregate < 4 && isSameColorAsCurrent

    if (!allowOnPlusTwo && !allowOnPlusFour) {
      return false
    }
  }

  //HANDLING +2

  if (topCardObj.number == "12") {
    if (previousPlayer == lastDrawnPlayer) {
      if (cardObj.color == "black" || cardObj.number == "12" || cardObj.color == currentColor) {
        return true
      } else {
        return false
      }
    } else {
      if (
        cardObj.number == "12" ||
        (plusAggregate < 2 && cardObj.color == currentColor)
      ) {
        return true
      } else {
        return false
      }
    }
  }

  if (topCardObj.number == "13") {
    if (previousPlayer == lastDrawnPlayer || currentPlayer == lastDrawnPlayer) {
      if (cardObj.color == "black" || cardObj.color == currentColor) {
        return true
      } else {
        return false
      }
    } else {
      if (cardObj.number == "13") {
        return true
      } else {
        console.log('DEBUG: Wild Draw 4 (+4) Logic - ELSE BLOCK')
        console.log('DEBUG: previousPlayer:', previousPlayer)
        console.log('DEBUG: lastDrawnPlayer:', lastDrawnPlayer)
        return false
      }
    }
  }


  if (topCardObj.number == "11") {
    if (cardObj.color == currentColor || cardObj.color == "black") {
      return true
    } else {
      return false
    }
  }

  if (cardObj.color == "black") {
    if (topCardObj.number == "12") {
      if (lastDrawnPlayer == previousPlayer) {
        return true
      } else {
        return false
      }
    } else {
      return true
    }
  }

  if (topCardObj.number == cardObj.number || topCardObj.color == cardObj.color) {
    return true
  }
}

function checkPlusFourCard(cardName: string): boolean {
  if (cardName.includes('13') && cardName.length == 4) {
    return true
  }

  return false
}

function checkPlusTwoCard(cardName: string): boolean {
  if (cardName.includes('12') && cardName.length == 4) {
    return true
  }

  return false
}



function checkAggregateCard(cardName: string): boolean {
  return checkPlusTwoCard(cardName) || checkPlusFourCard(cardName)
}

function unoPreviousPlayer(
  players: string[],
  currentPlayer: string,
  clockWise: boolean
): string | null {
  const n = players.length
  if (n === 0) return null

  let step = -1
  if (!clockWise) {
    step = 1
  }

  const currentIndex = players.indexOf(currentPlayer)
  if (currentIndex === -1) return null

  const prevIndex = (currentIndex + step + n) % n

  return players[prevIndex]
}


export { cardArrParser, checkAggregateCard }
