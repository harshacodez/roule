import { create } from 'zustand'
import useGameStore from './gameStore'

// Stable empty array for getters used as selectors — avoids useSyncExternalStore "getSnapshot should be cached" infinite loop
const EMPTY_OWNS: number[] = []

interface Costs {
  rent: number
  oneHouse: number
  twoHouses: number
  threeHouses: number
  fourHouses: number
  hotel: number
}

export interface Card {
  position: number
  coordinates: [number, number]
  cardName: string
  costs?: Costs
  price?: number
  level?: number | -2
  icon?: string
  country?: string
  cardType: 'city' | 'corner' | 'property' | 'special'
  subtype?: string
}
export interface CardPosition {
  position: number
  coordinates: [number, number]
  cardName: string
  cardType: string
  country?: string
}

interface OwnerShip {
  position: number
  level: number
}

interface AuctionStatus {
  isActive: boolean;
  currentBidPlayer: string
  currentBid: number;
  bidPosition: number;
  status: "started" | "bidding" | "expired";
  winner?: string;
}

interface PlayerOwnership {
  [playerId: string]: OwnerShip[]
}


export interface MonopolyPlayer {
  playerId: string
  position: number
  owns: number[]
  money: number
  isJail?: boolean
}

export interface PositionStatus {
  position: number
  level: number
}

export interface Trade {
  payer: string
  receiver: string
  payerMoney: number
  receiverMoney: number
  payerOwns: number[]
  receiverOwns: number[]
  tradeType: string
  tradeId: string
  tradeStatus: string
}


interface monoPolyProps {
  monopolyPlayers: MonopolyPlayer[]
  theme: string
  setTheme: (theme: string) => void
  setMonopolyPlayers: (players: MonopolyPlayer[]) => void
  cards: Card[]
  setCards: (cards: Card[]) => void
  isRolling: boolean
  currentStage: string;
  setCurrentStage: (stage: string) => void
  setIsRolling: (val: boolean) => void
  /** True after DICE_REQUEST until DICE_RESPONSE (or disconnect / timeout). Prevents spamming rolls while the server has not ack'd. */
  diceAwaitingServer: boolean
  setDiceAwaitingServer: (v: boolean) => void
  getCoordinates: (position: number) => [number, number] | null
  getCardDetails: (position: number) => Card | null
  buyWorthy: (position: number) => boolean
  getCardName: (position: number) => string
  changeLevel: (position: number, level: number) => void
  getCardPosition: (name: string) => number
  getHighestPrice: (country: string) => number
  getCardLevel: (position: number) => number
  getCountryCardPositions: (countryIcon: string) => number[]
  playerOwnership: PlayerOwnership
  setPlayerOwnership: (playerId: string, ownership: OwnerShip[]) => void
  getPlayerName: (playerId: string) => string
  trades: Trade[]
  setTrades: (trade: Trade) => void

  isSpecial: (position: number) => boolean
  triggerSpecialCard: () => void
  specialCard: boolean
  getJailPosition: () => number
  getRandomCity: () => Card
  bankruptPlayers: string[]
  setBankruptPlayers: (players: string) => void
  checkBankruptcy: (playerId: string) => boolean
  getPlayerSets: (playerId: string) => { setName: string; setCount: number }[]
  getPropertySet: (position: number) => string
  diceValue: [number, number]
  setDiceValue: (diceValue: [number, number]) => void
  changePlayerPosition: (playerId: string, position: number) => void
  changePlayerMoney: (playerId: string, money: number) => void
  addPropertiesToPlayer: (playerId: string, properties: number[]) => void
  removePropertiesFromPlayer: (playerId: string, properties: number[]) => void
  getPlayer: (playerId: string) => MonopolyPlayer | null
  /** Token midpoints in board space as [x, y] each in 0–1 (fraction of board client width/height). */
  cardCoordinates: Map<number, [number, number]>
  setCardCoordinates: (position: number, coordinates: [number, number]) => void
  getCardCoordinatesForPiece: (position: number) => [number, number] | null
  clearCardCoordinates: () => void
  positionStatus: PositionStatus[]
  setPositionStatus: (positionStatus: PositionStatus[]) => void

  updatePositionStatus: (position: number, level: number) => void
  removePositionStatus: (position: number) => void
  getPositionStatus: (position: number) => PositionStatus | undefined

  // Purchase animation trigger
  recentlyPurchasedPosition: number | null
  setRecentlyPurchasedPosition: (position: number | null) => void

  // Mortgage animation trigger
  recentlyMortgagedPosition: number | null
  setRecentlyMortgagedPosition: (position: number | null) => void

  // Unmortgage animation trigger
  recentlyUnmortgagedPosition: number | null
  setRecentlyUnmortgagedPosition: (position: number | null) => void
  setTrade: (trade: Trade) => void
  clearTrades: () => void
  getPlayerMoney: (playerId: string) => number
  getPlayerOwns: (playerId: string) => number[]
  removeTrade: (tradeId: string) => void
  setPlayerOwns: (playerId: string, owns: number[]) => void
  setPlayerMoney: (playerId: string, money: number) => void

  auctionStatus: AuctionStatus;
  setAuctionStatus: (auctionStatus: AuctionStatus) => void
  setBid: (bid: number) => void

  specialCardDetails: {
    title: string,
    description: string,

  }

  // Optimized getters for O(1) ownership lookups
  getPositionOwnerMap: () => Map<number, string>  // position -> playerId
  getPositionLevelMap: () => Map<number, number>   // position -> level

  setSpecialCardDetails: (specialCardDetails: { title: string, description: string }) => void
  showJailIndicator: boolean
  setShowJailIndicator: (show: boolean) => void
  jailIndicatorPlayer: string | null
  setJailIndicatorPlayer: (player: string | null) => void
  jailAggregate: { playerUid: string, aggregate: number }[]
  setJailAggregate: (playerUid: string, aggregate: number) => void
  setJailAggregateArray: (jailAggregate: { playerUid: string, aggregate: number }[]) => void
  getJailAggregate: (playerUid: string) => number
  doubleAggregate: number
  setDoubleAggregate: (doubleAggregate: number) => void
  checkReleaseCard: (playerUid: string) => boolean

  /** Active token move animation: path of positions to step through. Cleared when animation ends. */
  tokenMovePath: { playerId: string; path: number[]; stepIndex: number } | null
  setTokenMovePath: (value: { playerId: string; path: number[] } | null) => void
  /** Advance token to end of path in one smooth move (no step-by-step). */
  advanceTokenToEnd: () => void
  /** Advance the token move animation by one step; clears tokenMovePath when done. (Legacy, unused.) */
  advanceTokenMoveStep: () => void

  /** Player who just got out of jail (for clean exit animation). Cleared after a short delay. */
  freedFromJailPlayerId: string | null
  setFreedFromJailPlayerId: (playerId: string | null) => void

  /** Explicit money event log per turn — used by the test panel to show +200 GO / -50 rent breakdown. */
  turnMoneyEvents: { playerId: string; amount: number; label: string }[]
  addTurnMoneyEvent: (playerId: string, amount: number, label: string) => void
  clearTurnMoneyEvents: () => void

  /** Vacation cash pot (from taxes, jail fine, card fines). Updated when proto includes vacationCash. */
  vacationCash: number
  setVacationCash: (amount: number) => void

  /** Game rules from host: only show mortgage UI when true. */
  mortgageEnabled: boolean
  setMortgageEnabled: (v: boolean) => void
  /** Game rules: only show auction button when true. */
  auctionEnabled: boolean
  setAuctionEnabled: (v: boolean) => void
  /** Game rules: even build — build one house per property in set before adding more. */
  evenBuildEnabled: boolean
  setEvenBuildEnabled: (v: boolean) => void
  /** Game rules: only show/fill vacation pot when true. */
  vacationCashEnabled: boolean
  setVacationCashEnabled: (v: boolean) => void

  /** Overall board size. Use this to calculate proportional sizes (e.g. cardWidth) without ResizeObservers. */
  minBoardSize: number
  setMinBoardSize: (size: number) => void
}

export const useMonopolyStore = create<monoPolyProps>((set, get) => ({

  cards: [],
  theme: "default",
  setTheme: (theme: string) => {
    set({ theme: theme })
  },
  setCards: (cards) => {
    set({ cards: cards })
  },
  isRolling: false,
  setIsRolling: (val) => {
    set({ isRolling: val })
  },
  diceAwaitingServer: false,
  setDiceAwaitingServer: (v) => set({ diceAwaitingServer: v }),
  currentStage: '',
  setCurrentStage: (stage: string) => {
    set({ currentStage: stage })
  },
  getCoordinates: (position) => {
    const card = get().cards.find((c) => c.position === position)
    return card ? card.coordinates : null
  },
  getCardDetails: (position) => {
    const card = get().cards.find((c) => c.position === position)
    return card ? card : null
  },
  clearTrades: () => {
    const prev = get().trades
    if (!prev || prev.length === 0) return
    set({ trades: [] })
  },
  buyWorthy: (position) => {
    const card = get().cards.find((c) => c.position === position)
    if (card?.cardType === 'corner') {
      return false
    }
    return true
  },

  getCardName: (position) => {
    const card = get().cards.find((c) => c.position === position)
    return card ? card.cardName : ''
  },
  changeLevel: (position: number, level: number) => {
    const card = get().cards.find((c) => c.position === position)
    if (card) {
      card.level = level
    }
  },
  getCardPosition: (name: string) => {
    const card = get().cards.find((c) => c.cardName === name)
    return card ? card.position : 0
  },
  getHighestPrice: (country: string) => {
    const cards = get().cards.filter((c) => c.country === country)
    return cards.reduce((max, card) => {
      return Math.max(max, card.price || 0)
    }, 0)
  },

  getCardLevel: (position: number) => {
    const card = get().cards.find((c) => c.position === position)
    return card ? card.level || 0 : 0
  },
  getCountryCardPositions: (countryIcon: string) => {
    return get()
      .cards.filter((c) => c.country === countryIcon)
      .map((c) => c.position)
  },
  playerOwnership: {},
  setPlayerOwnership: (playerId: string, ownership: OwnerShip[]) => {
    set({
      playerOwnership: { ...get().playerOwnership, [playerId]: ownership },
    })
  },
  setTrade: (trade: Trade) => set({ trades: [...get().trades, trade] }),

  getPlayerName: (playerId: string) => {
    const player = get().cards.find((c) => c.position === parseInt(playerId, 10))
    return player ? player.cardName : ''
  },
  isSpecial: (position: number) => {
    const card = get().cards.find((c) => c.position === position)

    return card?.country === 'special'
  },
  triggerSpecialCard: () => {
    set({
      specialCard: true,
    })
  },
  specialCard: false,
  specialCardDetails: {
    title: '',
    description: '',
  },
  setSpecialCardDetails: (specialCardDetails: { title: string, description: string }) => {
    set({ specialCardDetails: specialCardDetails })
  },
  getJailPosition: () => {
    const card = get().cards.find((c) => c.cardName === 'Jail')
    return card ? card.position : 0
  },
  getRandomCity: () => {
    const cities = get().cards.filter((c) => c.cardType === 'city')
    return cities[Math.floor(Math.random() * cities.length)]
  },

  bankruptPlayers: [],
  setBankruptPlayers: (playerId: string) => {
    set({ bankruptPlayers: [...get().bankruptPlayers, playerId] })
  },
  checkBankruptcy: (playerId: string) => {
    const bankrupt = get().bankruptPlayers.includes(playerId)
    return bankrupt
  },
  getPropertySet: (position: number, _isTrade?: boolean) => {
    const cardDetails = get().getCardDetails(position)
    if (!cardDetails) return ''
    const subtype = cardDetails.subtype ?? 'city'
    if (subtype === 'port') return 'port'
    if (subtype === 'company') return 'company'
    return cardDetails.icon ?? ''
  },
  getPlayerSets: (playerUid: string, type?: string): { setName: string; setCount: number }[] => {
    const sets: { setName: string; setCount: number }[] = []
    const playerSets: { setName: string; setCount: number }[] = []
    const player = useGameStore.getState().players.find((p) => p.uid == playerUid)

    get().cards.forEach((card) => {
      const subtype = card.subtype ?? 'city'
      const setName = subtype === 'port' ? 'port' : subtype === 'company' ? 'company' : (card.icon ?? '')
      const setExists = sets.find((s) => s.setName === setName)
      if (setExists) {
        setExists.setCount++
      } else {
        sets.push({ setName, setCount: 1 })
      }
    })

    if (type === 'all') {
      return sets
    }

    const playerOwns: number[] = player?.owns || []

    playerOwns.forEach((owns) => {
      const set = get().getPropertySet(owns)
      const playerSetExists = playerSets.find((s) => s.setName === set)
      if (playerSetExists) {
        playerSetExists.setCount++
      } else {
        playerSets.push({ setName: set, setCount: 1 })
      }
    })

    return playerSets
  },
  diceValue: [0, 0],
  setDiceValue: (diceValue: [number, number]) => {
    const prev = get().diceValue
    if (prev[0] === diceValue[0] && prev[1] === diceValue[1]) return
    set({ diceValue: diceValue })
  },

  monopolyPlayers: [],
  setMonopolyPlayers: (players: MonopolyPlayer[]) => {
    // PERF FIX:
    // Avoid replacing the array reference when the incoming player data is identical.
    // This reduces `useSyncExternalStore` / Zustand subscription churn in panels like
    // `MonopolyMoneyTestPanel` and `MonopolyTrade`.
    const prev = get().monopolyPlayers
    if (prev === players) return
    if (prev.length !== players.length) {
      set({ monopolyPlayers: players })
      return
    }

    const prevById = new Map<string, MonopolyPlayer>()
    for (const p of prev) prevById.set(p.playerId, p)

    let identical = true
    for (const next of players) {
      const cur = prevById.get(next.playerId)
      if (!cur) { identical = false; break }
      if (cur.position !== next.position) { identical = false; break }
      if ((cur.money ?? 0) !== (next.money ?? 0)) { identical = false; break }

      const curOwns = cur.owns ?? []
      const nextOwns = next.owns ?? []
      if (curOwns.length !== nextOwns.length) { identical = false; break }
      for (let i = 0; i < curOwns.length; i++) {
        if (curOwns[i] !== nextOwns[i]) { identical = false; break }
      }
      if (!identical) break
    }

    if (!identical) set({ monopolyPlayers: players })
  },
  changePlayerPosition: (playerId: string, position: number) => {
    set({
      monopolyPlayers: get().monopolyPlayers.map((player) =>
        player.playerId === playerId ? { ...player, position: position } : player
      ),
    })
  },

  changePlayerMoney: (playerId: string, money: number) => {
    set({
      monopolyPlayers: get().monopolyPlayers.map((player) =>
        player.playerId === playerId ? { ...player, money: money } : player
      ),
    })
  },

  addPropertiesToPlayer: (playerId: string, properties: number[]) => {
    const currentPlayers = get().monopolyPlayers
    const updatedPlayers = currentPlayers.map((player) =>
      player.playerId === playerId
        ? { ...player, owns: [...(player.owns || []), ...properties] }
        : player
    )
    set({ monopolyPlayers: updatedPlayers })
  },

  removePropertiesFromPlayer: (playerId: string, properties: number[]) => {
    set({
      monopolyPlayers: get().monopolyPlayers.map((player) =>
        player.playerId === playerId
          ? { ...player, owns: player.owns.filter((p) => !properties.includes(p)) }
          : player
      ),
    })
  },
  getPlayer: (playerId: string) => {
    const player = get().monopolyPlayers.find((p) => p.playerId === playerId)
    return player ? player : null
  },

  // Card coordinates for game piece positioning
  cardCoordinates: new Map<number, [number, number]>(),

  setCardCoordinates: (position: number, coordinates: [number, number]) => {
    const newCoordinates = new Map(get().cardCoordinates)
    newCoordinates.set(position, coordinates)
    set({ cardCoordinates: newCoordinates })
  },

  getCardCoordinatesForPiece: (position: number) => {
    return get().cardCoordinates.get(position) ?? null
  },

  clearCardCoordinates: () => {
    // Avoid replacing the Map reference when already empty.
    const cur = get().cardCoordinates
    if (!cur || cur.size === 0) return
    set({ cardCoordinates: new Map<number, [number, number]>() })
  },
  positionStatus: [],
  setPositionStatus: (positionStatus: PositionStatus[]) => {
    set({ positionStatus: positionStatus })
  },
  updatePositionStatus: (position: number, level: number) => {
    const currentStatus = get().positionStatus
    const existingIndex = currentStatus.findIndex(s => s.position === position)

    if (existingIndex >= 0) {
      // Update existing entry - create new array for reactivity
      const newStatus = [...currentStatus]
      newStatus[existingIndex] = { position, level }
      set({ positionStatus: newStatus })
    } else {
      // Add new entry
      set({ positionStatus: [...currentStatus, { position, level }] })
    }
  },
  getPositionStatus: (position: number) => {
    return get().positionStatus.find((status) => status.position === position)
  },
  removePositionStatus: (position: number) => {
    const currentStatus = get().positionStatus
    const newStatus = currentStatus.filter(s => s.position !== position)
    set({ positionStatus: newStatus })
  },

  // Purchase animation trigger - tracks which position was just bought
  recentlyPurchasedPosition: null,
  setRecentlyPurchasedPosition: (position: number | null) => {
    set({ recentlyPurchasedPosition: position })
  },

  // Mortgage animation trigger - tracks which position was just mortgaged
  recentlyMortgagedPosition: null,
  setRecentlyMortgagedPosition: (position: number | null) => {
    set({ recentlyMortgagedPosition: position })
  },

  // Unmortgage animation trigger - tracks which position was just unmortgaged
  recentlyUnmortgagedPosition: null,
  setRecentlyUnmortgagedPosition: (position: number | null) => {
    set({ recentlyUnmortgagedPosition: position })
  },
  trades: [],
  setTrades: (trade) => {
    set({ trades: [...get().trades, trade] })
  },
  getPlayerMoney: (playerId: string) => {
    const player = get().monopolyPlayers.find((p) => p.playerId === playerId)
    return player ? player.money : 0
  },
  getPlayerOwns: (playerId: string) => {
    const player = get().monopolyPlayers.find((p) => p.playerId === playerId)
    return player?.owns ?? EMPTY_OWNS
  },
  removeTrade: (tradeId: string) => {
    set({ trades: get().trades.filter((t) => t.tradeId !== tradeId) })
  },
  setPlayerOwns: (playerId: string, owns: number[]) => {
    set({
      monopolyPlayers: get().monopolyPlayers.map((player) =>
        player.playerId === playerId ? { ...player, owns: owns } : player
      ),
    })
  },
  setPlayerMoney: (playerId: string, money: number) => {
    set({
      monopolyPlayers: get().monopolyPlayers.map((player) =>
        player.playerId === playerId ? { ...player, money: money } : player
      ),
    })
  },
  auctionStatus: {
    isActive: false,
    currentBidPlayer: '',
    currentBid: 0,
    bidPosition: 0,
    status: 'started',
  },
  setAuctionStatus: (auctionStatus: AuctionStatus) => {
    set({ auctionStatus: auctionStatus })
  },
  setBid: (bid: number) => {
    set({ auctionStatus: { ...get().auctionStatus, currentBid: bid } })
  },

  // Optimized getters that compute Maps for O(1) lookups
  getPositionOwnerMap: () => {
    const map = new Map<number, string>()
    for (const player of get().monopolyPlayers) {
      if (player.owns) {
        for (const position of player.owns) {
          map.set(position, player.playerId)
        }
      }
    }
    return map
  },

  getPositionLevelMap: () => {
    const map = new Map<number, number>()
    for (const status of get().positionStatus) {
      map.set(status.position, status.level)
    }
    return map
  },
  showJailIndicator: false,
  setShowJailIndicator: (show: boolean) => {
    set({ showJailIndicator: show })
  },
  jailIndicatorPlayer: null,
  setJailIndicatorPlayer: (player: string | null) => {
    set({ jailIndicatorPlayer: player })
  },
  jailAggregate: [],
  setJailAggregate: (playerUid: string, aggregate: number) => {
    const current = get().jailAggregate
    const existingIndex = current.findIndex((p) => p.playerUid === playerUid)

    if (existingIndex !== -1) {
      // Create new array to trigger re-render
      const updated = [...current]
      updated[existingIndex] = { playerUid, aggregate }
      set({ jailAggregate: updated })
    } else {
      set({ jailAggregate: [...current, { playerUid, aggregate }] })
    }
  },
  setJailAggregateArray: (jailAggregate: { playerUid: string, aggregate: number }[]) => {
    set({ jailAggregate: jailAggregate })
  },
  getJailAggregate: (playerUid: string) => {
    const player = get().jailAggregate.find((p) => p.playerUid === playerUid)
    return player ? player.aggregate : 0
  },
  doubleAggregate: 0,
  setDoubleAggregate: (doubleAggregate: number) => {
    set({ doubleAggregate: doubleAggregate })
  },
  checkReleaseCard: (playerUid: string) => {
    const playerProperties = get().getPlayerOwns(playerUid)
    if (!Array.isArray(playerProperties)) return false

    for (const property of playerProperties) {
      if (property == get().getJailPosition()) {
        return true
      }
    }
    return false
  },

  tokenMovePath: null as { playerId: string; path: number[]; stepIndex: number } | null,
  setTokenMovePath: (value: { playerId: string; path: number[] } | null) => {
    if (!value) set({ tokenMovePath: null })
    else set({ tokenMovePath: { ...value, stepIndex: 0 }, freedFromJailPlayerId: null })
  },
  advanceTokenToEnd: () => {
    const tm = get().tokenMovePath
    if (!tm || tm.path.length <= 1) return
    const endIndex = tm.path.length - 1
    // Avoid recreating state when we're already at the end.
    // This prevents animation-scheduling effects from re-triggering indefinitely.
    if (tm.stepIndex >= endIndex) return
    set({ tokenMovePath: { ...tm, stepIndex: endIndex } })
  },
  advanceTokenMoveStep: () => {
    const tm = get().tokenMovePath
    if (!tm) return
    if (tm.stepIndex >= tm.path.length - 1) {
      set({ tokenMovePath: null })
      return
    }
    set({ tokenMovePath: { ...tm, stepIndex: tm.stepIndex + 1 } })
  },

  freedFromJailPlayerId: null as string | null,
  setFreedFromJailPlayerId: (playerId: string | null) => {
    set({ freedFromJailPlayerId: playerId })
    if (playerId) {
      setTimeout(() => set({ freedFromJailPlayerId: null }), 700)
    }
  },

  turnMoneyEvents: [] as { playerId: string; amount: number; label: string }[],
  addTurnMoneyEvent: (playerId: string, amount: number, label: string) => {
    set({ turnMoneyEvents: [...get().turnMoneyEvents, { playerId, amount, label }] })
  },
  clearTurnMoneyEvents: () => {
    const prev = get().turnMoneyEvents
    if (!prev || prev.length === 0) return
    set({ turnMoneyEvents: [] })
  },
  vacationCash: 0,
  setVacationCash: (amount: number) => set({ vacationCash: amount }),

  mortgageEnabled: false,
  setMortgageEnabled: (v: boolean) => set({ mortgageEnabled: v }),
  auctionEnabled: false,
  setAuctionEnabled: (v: boolean) => set({ auctionEnabled: v }),
  evenBuildEnabled: false,
  setEvenBuildEnabled: (v: boolean) => set({ evenBuildEnabled: v }),
  vacationCashEnabled: false,
  setVacationCashEnabled: (v: boolean) => set({ vacationCashEnabled: v }),

  minBoardSize: 0,
  setMinBoardSize: (size: number) => set({ minBoardSize: size }),
}))
