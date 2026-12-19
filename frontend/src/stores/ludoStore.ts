import { ColorPosnToRealPosn } from '@/components/boards/ludoMapper'
import { create } from 'zustand'
import useGameStore from './gameStore'

export interface ludoToken {
  tokenId: string
  position: number
  coordinates?: [number, number]
}

export interface ludoPlayer {
  playerId: string
  color: string
}
export interface ludoStoreProps {
  isRolling: boolean
  setIsRolling: (val: boolean) => void
  positions: ludoToken[]
  setPositions: (positions: ludoToken[]) => void
  currentStage: string
  setCurrentStage: (val: string) => void
  activateTokenSelection: boolean
  setActivateTokenSelection: (val: boolean) => void
  changeTokenPosition: (tokenId: string, position: number, coordinates?: [number, number]) => void

  tileDimensions: [number, number]
  setTileDimensions: (dimensions: [number, number]) => void
  getTokenPosition: (tokenId: string) => number
  getTileTokens: (gridPosition: number) => ludoToken[]
  homeCoordinates: {
    [key: string]: [number, number]
  }
  setHomeCoordinates: (color: string, coordinates: [number, number]) => void
  getHomeCoordinates: (color: string) => [number, number]
  selectedTokenId: string | null
  setSelectedTokenId: (tokenId: string | null) => void
  calculateTokenOffsets: (
    gridPosition: number,
    tokenId: string,
    allPositions?: any[],
    color?: string
  ) => [number, number]
  ludoPlayers: ludoPlayer[]
  setLudoPlayers: (players: ludoPlayer[]) => void
  getPlayerTokens: (playerId: string) => ludoToken[]
  isUnstartedToken: (tokenId: string) => boolean
  dieValue: number
  setDieValue: (value: number) => void
  rollCount: number
  /** When set to a number, the dice roller should play the roll animation for that value, then clear. Only set on DICE_RESPONSE. */
  triggerDiceAnimation: number | null
  setTriggerDiceAnimation: (value: number | null) => void
  otherDice: {
    value: number
    count: number
  }
  setOtherDice: (value: number) => void
  isCurrentPlayer: (tokenId: string) => boolean
  didPlay: boolean
  setDidPlay: (val: boolean) => void
  theme: string
  setTheme: (theme: string) => void
  highlightedTiles: Set<number>
  setHighlightedTiles: (tiles: Set<number>) => void
  getThemeColor: (baseColor: string) => string
}

export const THEME_COLORS: Record<string, Record<string, string>> = {
  default: {
    blue: '#3b82f6',
    red: '#ef4444',
    green: '#22c55e',
    yellow: '#eab308'
  },
  sakura: {
    blue: '#fb7185', // Pinkish Red (Sakura)
    yellow: '#facc15',
    red: '#dc2626',
    green: '#22c55e'
  },
  space: {
    blue: '#3b82f6',
    yellow: '#fbbf24',
    red: '#dc2626',
    green: '#8b5cf6' // Violet
  },
  halloween: {
    blue: '#7c3aed', // Purple
    yellow: '#f97316', // Orange
    red: '#dc2626',
    green: '#22c55e'
  },
  candyland: {
    blue: '#3b82f6',
    yellow: '#eab308',
    red: '#ef4444',
    green: '#22c55e'
  },
  graffiti: {
    blue: '#1d4ed8',
    yellow: '#ca8a04',
    red: '#b91c1c',
    green: '#15803d'
  },
  royal: {
    blue: '#3358b8',
    yellow: '#d4940a',
    red: '#b92d2d',
    green: '#1a8a7a'
  },
  comic: {
    blue: '#4a7ab5',
    yellow: '#c9a227',
    red: '#c94444',
    green: '#3d9955'
  }
}

export const useLudoStore = create<ludoStoreProps>((set, get) => ({
  isRolling: false,
  setIsRolling: (val) => set({ isRolling: val }),
  positions: [
    {
      tokenId: 'blue-1',
      position: -1,
    },
    {
      tokenId: 'blue-2',
      position: -1,
    },
    {
      tokenId: 'blue-3',
      position: -1,
    },
    {
      tokenId: 'blue-4',
      position: -1,
    },
    {
      tokenId: 'yellow-1',
      position: -1,
    },
    {
      tokenId: 'yellow-2',
      position: -1,
    },
    {
      tokenId: 'yellow-3',
      position: -1,
    },
    {
      tokenId: 'yellow-4',
      position: -1,
    },
    {
      tokenId: 'green-1',
      position: -1,
    },
    {
      tokenId: 'green-2',
      position: -1,
    },
    {
      tokenId: 'green-3',
      position: -1,
    },
    {
      tokenId: 'green-4',
      position: -1,
    },
    {
      tokenId: 'red-1',
      position: -1,
    },
    {
      tokenId: 'red-2',
      position: -1,
    },
    {
      tokenId: 'red-3',
      position: -1,
    },
    {
      tokenId: 'red-4',
      position: -1,
    },
  ],
  setPositions: (positions: ludoToken[]) => {
    const current = get().positions
    if (current === positions) return
    if (current.length === positions.length) {
      let same = true
      for (let i = 0; i < current.length; i += 1) {
        const a = current[i]
        const b = positions[i]
        if (
          a.tokenId !== b.tokenId ||
          a.position !== b.position ||
          a.coordinates?.[0] !== b.coordinates?.[0] ||
          a.coordinates?.[1] !== b.coordinates?.[1]
        ) {
          same = false
          break
        }
      }
      if (same) return
    }
    set({ positions })
  },
  currentStage: 'ROLL',
  setCurrentStage: (val) => set({ currentStage: val }),
  activateTokenSelection: false,
  setActivateTokenSelection: (val) => {
    set({ activateTokenSelection: val })
  },
  selectedTokenId: null,
  setSelectedTokenId: (tokenId) => {
    set({ selectedTokenId: tokenId })
  },
  changeTokenPosition: (tokenId, position, coordinates) => {
    const currentPositions = get().positions
    const currentToken = currentPositions.find((token) => token.tokenId === tokenId)
    if (
      currentToken &&
      currentToken.position === position &&
      currentToken.coordinates?.[0] === coordinates?.[0] &&
      currentToken.coordinates?.[1] === coordinates?.[1]
    ) {
      return
    }
    const updatedPositions = currentPositions.map((token) =>
      token.tokenId === tokenId ? { ...token, position, coordinates } : token
    )
    set({ positions: updatedPositions })
  },
  tileDimensions: [0, 0],
  setTileDimensions: (dimensions) => {
    const current = get().tileDimensions
    if (current[0] === dimensions[0] && current[1] === dimensions[1]) return
    set({ tileDimensions: dimensions })
  },
  getTokenPosition: (tokenId: string) => {
    const token = get().positions.find((t) => t.tokenId === tokenId)
    return token ? token.position : 0
  },
  getTileTokens: (gridPosition: number) => {
    const tokens = get().positions
    const returnTokens = []
    for (const token of tokens) {
      const boardPosition = ColorPosnToRealPosn(token.tokenId.split('-')[0], token.position)
      if (typeof boardPosition === 'number' && boardPosition === gridPosition) {
        returnTokens.push(token)
      }
    }
    return returnTokens
  },
  homeCoordinates: {},
  setHomeCoordinates: (color, coordinates) => {
    const current = get().homeCoordinates[color]
    if (current && current[0] === coordinates[0] && current[1] === coordinates[1]) return
    set({
      homeCoordinates: { ...get().homeCoordinates, [color]: coordinates },
    })
  },
  getHomeCoordinates: (color: string) => {
    return get().homeCoordinates[color]
  },
  calculateTokenOffsets: (
    gridPosition: number,
    tokenId: string,
    allPositions?: any[],
    color?: string
  ) => {
    // Use provided positions or get current positions
    const positions = allPositions || get().positions

    // For home position (56), arrange tokens in a neat grid so they don't overlap
    if (gridPosition === 56) {
      const tokenColor = color || tokenId.split('-')[0]
      const tokensAtHome = positions.filter(
        (token) => token.position === 56 && token.tokenId.split('-')[0] === tokenColor
      )

      const tokenCount = tokensAtHome.length

      if (tokenCount < 2) {
        return [0, 0]
      }

      const [tileWidth, tileHeight] = get().tileDimensions
      const cell = Math.min(tileWidth, tileHeight) * 0.32
      const tokenIndex = tokensAtHome.findIndex((token) => token.tokenId === tokenId)
      if (tokenIndex < 0) return [0, 0]

      // Neat 2x2 grid for 4 tokens; triangle for 3; side-by-side for 2
      if (tokenCount === 4) {
        const col = tokenIndex % 2
        const row = Math.floor(tokenIndex / 2)
        const offsetX = (col - 0.5) * cell
        const offsetY = (row - 0.5) * cell
        return [offsetX, offsetY]
      }
      if (tokenCount === 3) {
        const angle = (tokenIndex * (2 * Math.PI) / 3) - Math.PI / 2
        const r = cell * 0.85
        return [Math.cos(angle) * r, Math.sin(angle) * r]
      }
      const offsetX = (tokenIndex === 0 ? -1 : 1) * cell * 0.6
      return [offsetX, 0]
    }

    // Find all tokens that are supposed to be on this grid position
    const tokensOnGridPosition = positions.filter((token) => {
      const tokenColor = token.tokenId.split('-')[0]
      const boardPosition = ColorPosnToRealPosn(tokenColor, token.position)
      return typeof boardPosition === 'number' && boardPosition === gridPosition
    })

    const tokenCount = tokensOnGridPosition.length

    // Only apply offsets when there are 2 or more tokens on same tile
    if (tokenCount < 2) {
      return [0, 0]
    }

    // Get tile dimensions
    const [tileWidth, tileHeight] = get().tileDimensions

    // Calculate token size (assuming tokens are roughly 70% of tile size)
    const tokenSize = Math.min(tileWidth, tileHeight) * 0.7

    // Maximum offset to keep tokens within tile boundaries
    const maxOffset = (Math.min(tileWidth, tileHeight) - tokenSize) / 2

    // Find the index of the current token
    const tokenIndex = tokensOnGridPosition.findIndex((token) => token.tokenId === tokenId)

    // Calculate angle between tokens (evenly distribute around center)
    const angleStep = (2 * Math.PI) / tokenCount
    const angle = tokenIndex * angleStep

    // Calculate offset distance (use 60% of max offset to leave some margin)
    const offsetDistance = maxOffset * 0.6

    // Calculate offsets
    const offsetX = Math.cos(angle) * offsetDistance
    const offsetY = Math.sin(angle) * offsetDistance

    return [offsetX, offsetY]
  },

  ludoPlayers: [],
  setLudoPlayers: (players) => set({ ludoPlayers: players }),

  getPlayerTokens: (playerId: string): ludoToken[] => {
    let tokens: ludoToken[]

    const playerColor = get().ludoPlayers.find((player) => player.playerId == playerId)?.color
    tokens = get().positions.filter((token) => token.tokenId.split('-')[0] === playerColor)

    return tokens
  },
  isUnstartedToken: (tokenId: string) => {
    const token = get().positions.find((t) => t.tokenId === tokenId)
    return token ? token.position === -1 : false
  },
  dieValue: 0,
  rollCount: 0,
  setDieValue: (value) => set((state) => ({ dieValue: value, rollCount: state.rollCount + 1 })),
  triggerDiceAnimation: null,
  setTriggerDiceAnimation: (value) => set({ triggerDiceAnimation: value }),
  otherDice: {
    value: 2,
    count: 0,
  },
  setOtherDice: (value) =>
    set({
      otherDice: {
        value: value,
        count: get().otherDice.count + 1,
      },
    }),
  isCurrentPlayer: (tokenId: string) => {
    const ludoPlayers = get().ludoPlayers
    const currentPlayerUid = useGameStore.getState().currentPlayerUid

    const currentPlayer = ludoPlayers.find((player) => player.playerId == currentPlayerUid)
    const tokenColor = tokenId.split('-')[0]
    return currentPlayer?.color === tokenColor
  },
  didPlay: false,
  setDidPlay: (val: boolean) => set({ didPlay: val }),
  theme: 'default',
  setTheme: (theme: string) => set({ theme }),
  highlightedTiles: new Set<number>(),
  setHighlightedTiles: (tiles: Set<number>) =>
    set((state) => {
      const prev = state.highlightedTiles
      if (prev === tiles) return state
      if (prev.size === tiles.size) {
        let equal = true
        for (const v of prev) {
          if (!tiles.has(v)) {
            equal = false
            break
          }
        }
        if (equal) return state
      }
      return { highlightedTiles: tiles }
    }),
  getThemeColor: (baseColor: string) => {
      const theme = get().theme || 'default';
      const themeColors = THEME_COLORS[theme] || THEME_COLORS['default'];
      return themeColors[baseColor as keyof typeof themeColors] || baseColor;
  }
}))
