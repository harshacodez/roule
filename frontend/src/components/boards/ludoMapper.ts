const redPath = {
  // RED
  0: 48,
  1: 45,
  2: 42,
  3: 39, // was key 4 before
  4: 36, // was 5
  // BLUE
  5: 56, // was 6
  6: 59,
  7: 62,
  8: 65,
  9: 68,
  10: 71,
  11: 70,
  12: 69,
  13: 66,
  14: 63,
  15: 60,
  16: 57,
  17: 54,
  // YELLOW
  18: 15,
  19: 12,
  20: 9,
  21: 6,
  22: 3,
  23: 0,
  24: 1,
  25: 2,
  26: 5,
  27: 8,
  28: 11,
  29: 14,
  30: 17,
  // GREEN
  31: 33,
  32: 30,
  33: 27,
  34: 24,
  35: 21,
  36: 18,
  37: 19,
  38: 20,
  39: 23,
  40: 26,
  41: 29,
  42: 32,
  43: 35,
  // RED
  44: 38,
  45: 41,
  46: 44,
  47: 47,
  48: 50,
  49: 53,
  50: 52,
  51: 49,
  52: 46,
  53: 43,
  54: 40,
  55: 37,
  56: 75,
}

const bluePath = {
  //BLUE
  0: 66,
  1: 63,
  2: 60,
  3: 57,
  4: 54,
  //YELLOW
  5: 15,
  6: 12,
  7: 9,
  8: 6,
  9: 3,
  10: 0,
  11: 1,
  12: 2,
  13: 5,
  14: 8,
  15: 11,
  16: 14,
  17: 17,
  //GREEN
  18: 33,
  19: 30,
  20: 27,
  21: 24,
  22: 21,
  23: 18,
  24: 19,
  25: 20,
  26: 23,
  27: 26,
  28: 29,
  29: 32,
  30: 35,
  //RED
  31: 38,
  32: 41,
  33: 44,
  34: 47,
  35: 50,
  36: 53,
  37: 52,
  38: 51,
  39: 48,
  40: 45,
  41: 42,
  42: 39,
  43: 36,
  //BLUE
  44: 56,
  45: 59,
  46: 62,
  47: 65,
  48: 68,
  49: 71,
  50: 70,
  51: 67,
  52: 64,
  53: 61,
  54: 58,
  55: 55,
  56: 72,
}

const yellowPath = {
  //YELLOW
  0: 5,
  1: 8,
  2: 11,
  3: 14,
  4: 17,
  //GREEN
  5: 33,
  6: 30,
  7: 27,
  8: 24,
  9: 21,
  10: 18,
  11: 19,
  12: 20,
  13: 23,
  14: 26,
  15: 29,
  16: 32,
  17: 35,
  //RED
  18: 38,
  19: 41,
  20: 44,
  21: 47,
  22: 50,
  23: 53,
  24: 52,
  25: 51,
  26: 48,
  27: 45,
  28: 42,
  29: 39,
  30: 36,
  //BLUE
  31: 56,
  32: 59,
  33: 62,
  34: 65,
  35: 68,
  36: 71,
  37: 70,
  38: 69,
  39: 66,
  40: 63,
  41: 60,
  42: 57,
  43: 54,
  //YELLOW
  44: 15,
  45: 12,
  46: 9,
  47: 6,
  48: 3,
  49: 0,
  50: 1,
  51: 4,
  52: 7,
  53: 10,
  54: 13,
  55: 16,
  56: 73,
}

const greenPath = {
  //GREEN
  0: 23,
  1: 26,
  2: 29,
  3: 32,
  4: 35,
  //RED
  5: 38,
  6: 41,
  7: 44,
  8: 47,
  9: 50,
  10: 53,
  11: 52,
  12: 51,
  13: 48,
  14: 45,
  15: 42,
  16: 39,
  17: 36,
  //BLUE
  18: 56,
  19: 59,
  20: 62,
  21: 65,
  22: 68,
  23: 71,
  24: 70,
  25: 69,
  26: 66,
  27: 63,
  28: 60,
  29: 57,
  30: 54,
  //YELLOW
  31: 15,
  32: 12,
  33: 9,
  34: 6,
  35: 3,
  36: 0,
  37: 1,
  38: 2,
  39: 5,
  40: 8,
  41: 11,
  42: 14,
  43: 17,
  //GREEN
  44: 33,
  45: 30,
  46: 27,
  47: 24,
  48: 21,
  49: 18,
  50: 19,
  51: 22,
  52: 25,
  53: 28,
  54: 31,
  55: 34,
  56: 74,
}

export function ludoMapper(color: string) {
  if (color === 'red') {
    return redPath
  } else if (color === 'blue') {
    return bluePath
  } else if (color === 'yellow') {
    return yellowPath
  } else if (color === 'green') {
    return greenPath
  }
}

export function startPositionColorMapper(ludoTokenId: string): string {
  const tokenColor = ludoTokenId.split('-')[0]
  const tokenNumber = ludoTokenId.split('-')[1]

  if (tokenColor === 'blue') {
    return `tl-${tokenNumber}`
  } else if (tokenColor === 'yellow') {
    return `tr-${tokenNumber}`
  } else if (tokenColor === 'red') {
    return `bl-${tokenNumber}`
  } else if (tokenColor === 'green') {
    return `br-${tokenNumber}`
  } else {
    return `tl-${tokenNumber}`
  }
}

export function ColorPosnToRealPosn(color: string, position: number): number | string {
  const path = ludoMapper(color)
  if (!path) {
    console.log('PATH COLOR NOT FOUND', color)
    return 69
  }

  // Convert color-specific position to board position
  const boardPosition = (path as Record<number, number | string>)[position]
  if (boardPosition !== undefined) {
    return boardPosition
  }

  return 69
}

export function realPosntoColorPosn(color: string, position: number): number {
  const path = ludoMapper(color)

  if (!path) {
    console.log('PATH COLOR NOT FOUND', color)
    return 69
  }

  // Convert board position to color-specific position
  const colorPosition = Object.entries(path as Record<number, number | string>).find(
    ([, value]) => value === position
  )
  if (colorPosition) {
    return parseInt(colorPosition[0])
  }

  return 69
}

export const fetchPositionCoordinates = (
  position: number,
  boardRect?: DOMRect | null
): [number, number] => {
  const tile = document.querySelector(`.ludo-tile-${position}`)
  if (tile && boardRect) {
    const tileRect = tile.getBoundingClientRect()
    const x = tileRect.left - boardRect.left + tileRect.width / 2
    const y = tileRect.top - boardRect.top + tileRect.height / 2
    return [x, y]
  }
  return [0, 0]
}

export function getStartCoordinates(tokenId: string, boardRect?: DOMRect | null): [number, number] {
  const color = tokenId.split('-')[0]
  const number = tokenId.split('-')[1]

  const colorDirectionMap: { [key: string]: string } = {
    blue: 'tl',
    yellow: 'tr',
    red: 'bl',
    green: 'br',
  }
  const direction = colorDirectionMap[color]

  const hubClass = `.token-start-${direction}-${number}`
  const hub = document.querySelector(hubClass)
  if (hub && boardRect) {
    const hubRect = hub.getBoundingClientRect()
    const x = hubRect.left - boardRect.left + hubRect.width / 2
    const y = hubRect.top - boardRect.top + hubRect.height / 2
    return [x, y]
  }

  return [0, 0]
}

export function positionCalculator(currentPosition: number, dieValue: number): number {
  const newPosition = currentPosition + dieValue

  return newPosition
}
