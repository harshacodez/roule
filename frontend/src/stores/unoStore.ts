import type { UnoCardProps } from '@/components/boards/board-components/uno/unoCard'
import { UnoDrawCardSender, UnoPlayCardSender } from '@/gameHandlers/unoHandler'
import { cardValidator } from '@/helpers/cardParser'
import { toast } from 'sonner'
import { create } from 'zustand'
import useGameStore from './gameStore'
import { useStarterStore } from './starterStore'
import { useUserStore } from './userStore'

const UNO_THEME_IDS = ['classic', 'royal', 'neon', 'minimal', 'arcade', 'folk', 'casino'] as const
function resolveDeckTheme(
  playerId: string,
  otherPlayers: OtherPlayer[],
  players: { uid: string; deck?: string }[],
  userId: string,
  fallbackDeck: string | null
): string {
  const fromOther = otherPlayers.find((p) => p.playerId === playerId)?.deck
  if (fromOther && UNO_THEME_IDS.includes(fromOther as any)) return fromOther
  const fromGame = players.find((p) => p.uid === playerId)?.deck
  if (fromGame && UNO_THEME_IDS.includes(fromGame as any)) return fromGame
  if (playerId === userId && fallbackDeck && UNO_THEME_IDS.includes(fallbackDeck as any)) return fallbackDeck
  return 'classic'
}

type PortalData = {
  hand: HTMLDivElement | null
  pile: HTMLDivElement | null
}

export interface OtherPlayer {
  handLength: number
  playerId: string
  /** Uno deck/theme id for this player (used to render their card back) */
  deck?: string
}

interface UnoState {
  hand: UnoCardProps[]
  discardPile: UnoCardProps[]
  selectedCard: UnoCardProps | null
  handLength: number
  portals: PortalData
  lastPileCard: UnoCardProps | null
  currentColor: string | null
  setCurrentColor: (color: string | null) => void
  setLastPileCard: (card: UnoCardProps | null) => void
  setPortal: (key: keyof PortalData, element: HTMLDivElement | null) => void
  setHandLength: (length: number) => void
  setSelectedCard: (card: UnoCardProps | null) => void
  setHand: (hand: UnoCardProps[]) => void
  setDiscardPile: (pile: UnoCardProps[]) => void
  playCard: (card: UnoCardProps) => boolean
  drawCard: () => void
  addCardsToHand: (cards: UnoCardProps[], playerId: string) => void
  openColorGrid: boolean
  setOpenColorGrid: (open: boolean) => void
  otherPlayers: OtherPlayer[]
  setOtherPlayers: (players: OtherPlayer[]) => void
  clockWise: boolean
  setClockWise: (clockWise: boolean) => void
  didPlay: boolean
  setDidPlay: (didPlay: boolean) => void
  lastPlayedPlayer: string
  setLastPlayedPlayer: (player: string) => void
  setOtherPlayerHandLength: (playerId: string, length: number) => void
  lastDrawEvent: { playerId: string; timestamp: number; cardIds?: string[]; noOfCards?: number; noOfCardsDrawn?: number } | null
  setLastDrawEvent: (
    event: { playerId: string; timestamp: number; cardIds?: string[]; noOfCards?: number; noOfCardsDrawn?: number } | null
  ) => void
  animatingCardIds: string[]
  addAnimatingCardId: (id: string) => void
  removeAnimatingCardId: (id: string) => void
  aggregate: number
  setAggregate: (aggregate: number) => void
  lastDrawnPlayer: string
  setLastDrawnPlayer: (player: string) => void
  caughtPlayerName: string | null
  setCaughtPlayerName: (name: string | null) => void
  showColorGrid: boolean
  setShowColorGrid: (show: boolean) => void
  winnerList: string[]
  setWinnerList: (winnerList: string[]) => void
  /** Players who have currently said UNO (used for UI badges/tooltips) */
  saidUnoPlayerIds: string[]
  setSaidUnoForPlayer: (playerId: string, hasSaid: boolean) => void
  /** When an opponent (or bot) plays a card, used to animate card from their hand to the pile */
  lastPlayedCardEvent: { playerId: string; card: UnoCardProps; timestamp: number } | null
  setLastPlayedCardEvent: (
    event: { playerId: string; card: UnoCardProps; timestamp: number } | null
  ) => void
  /** After we send a play, track it so we can revert on backend error */
  pendingPlayCard: { card: UnoCardProps; sentAt: number } | null
  setPendingPlayCard: (event: { card: UnoCardProps; sentAt: number } | null) => void
  /** Backend rejected our play: animate card from pile back to hand, then revert */
  errorWithdrawCardEvent: { card: UnoCardProps; timestamp: number } | null
  setErrorWithdrawCardEvent: (event: { card: UnoCardProps; timestamp: number } | null) => void
  /** Call when error-withdraw animation completes: put card back in hand, remove from pile */
  revertPlayAndClearPending: (card: UnoCardProps) => void
  /** Call when backend returns error and we have a pending play: start withdraw animation */
  triggerErrorWithdraw: () => void
  /** Client-stored theme for the top card on the discard pile (persists across turns; set when a card is played) */
  topCardDeckTheme: string | null
  setTopCardDeckTheme: (theme: string | null) => void
  /** Resolve and store the top card theme for the player who just played (call when adding a card to the pile) */
  setTopCardDeckThemeForPlayer: (playerId: string) => void
}

export const useUnoStore = create<UnoState>((set, get) => ({
  hand: [],
  discardPile: [],
  selectedCard: null,
  handLength: 0,
  portals: { hand: null, pile: null },
  lastPileCard: null,
  currentColor: null,
  openColorGrid: false,
  showColorGrid: false,
  otherPlayers: [],
  clockWise: false,
  didPlay: false,
  winnerList: [],
  lastPlayedPlayer: '',
  topCardDeckTheme: null,
  setTopCardDeckTheme: (theme) => set({ topCardDeckTheme: theme }),
  setTopCardDeckThemeForPlayer: (playerId) => {
    const otherPlayers = get().otherPlayers
    const players = useGameStore.getState().players
    const userId = useUserStore.getState().user?.id ?? ''
    const fallbackDeck = useStarterStore.getState().deck ?? null
    const theme = resolveDeckTheme(playerId, otherPlayers, players, userId, fallbackDeck)
    set({ topCardDeckTheme: theme })
  },
  aggregate: 0,
  lastDrawnPlayer: '',
  setLastDrawnPlayer: (player) => set({ lastDrawnPlayer: player }),
  caughtPlayerName: null,
  setCaughtPlayerName: (name) => set({ caughtPlayerName: name }),
  setAggregate: (aggregate) => set({ aggregate }),
  setOpenColorGrid: (open) => set({ openColorGrid: open }),
  setShowColorGrid: (show) => set({ showColorGrid: show }),
  setCurrentColor: (color) => set({ currentColor: color }),
  setLastPileCard: (card) => set({ lastPileCard: card }),
  setOtherPlayers: (players) => set({ otherPlayers: players }),
  setClockWise: (clockWise) => set({ clockWise: clockWise }),
  setDidPlay: (didPlay) => set({ didPlay: didPlay }),
  setLastPlayedPlayer: (player) => set({ lastPlayedPlayer: player }),
  setOtherPlayerHandLength: (playerId, length) =>
    set((state) => ({
      otherPlayers: state.otherPlayers.map((player) =>
        player.playerId === playerId ? { ...player, handLength: length } : player
      ),
    })),
  lastDrawEvent: null,
  setLastDrawEvent: (event) => set({ lastDrawEvent: event }),
  animatingCardIds: [],
  addAnimatingCardId: (id) =>
    set((state) => ({ animatingCardIds: [...state.animatingCardIds, id] })),
  removeAnimatingCardId: (id) =>
    set((state) => ({ animatingCardIds: state.animatingCardIds.filter((cid) => cid !== id) })),
  setPortal: (key, element) =>
    set((state) => {
      if (state.portals[key] === element) {
        return {} // No state change, breaks the loop
      }
      return { portals: { ...state.portals, [key]: element } }
    }),
  setHandLength: (length) => set({ handLength: length }),
  setSelectedCard: (card) => set({ selectedCard: card }),
  setHand: (hand) => set({ hand }),
  setDiscardPile: (pile) => set({ discardPile: pile }),
  playCard: (card) => {
    const { discardPile } = get()
    const topCard = discardPile.length > 0 ? discardPile[discardPile.length - 1] : null

    const currentPlayerUid = useGameStore.getState().currentPlayerUid
    const userId = useUserStore.getState().user.id

    if (currentPlayerUid !== userId) {
      toast.error('Not your turn')
      return false
    }

    if (topCard && !cardValidator(card.id!, topCard.id!)) {
      toast.error('Invalid card')

      return false
    }

    set({ lastPileCard: card })
    set({ didPlay: true })
    set((state) => ({
      hand: state.hand.filter((c) => c.id !== card.id),
      discardPile: [...state.discardPile, card],
      selectedCard: null,
    }))
    get().setTopCardDeckThemeForPlayer(currentPlayerUid)
    set({ pendingPlayCard: { card, sentAt: Date.now() } })
    UnoPlayCardSender(card.id!, useGameStore.getState().currentPlayerUid as string)
    return true
  },
  drawCard: () => {
    const currentPlayerUid = useGameStore.getState().currentPlayerUid
    const userId = useUserStore.getState().user.id
    if (currentPlayerUid !== userId) {
      toast.error('Not your turn')
      return
    }

    UnoDrawCardSender()
  },
  addCardsToHand: (_cards: UnoCardProps[], _playerId: string) => { },
  setWinnerList: (winnerList: string[]) => set({ winnerList }),
  saidUnoPlayerIds: [],
  setSaidUnoForPlayer: (playerId, hasSaid) =>
    set((state) => {
      const already = state.saidUnoPlayerIds.includes(playerId)
      if (hasSaid) {
        if (already) return {}
        return { saidUnoPlayerIds: [...state.saidUnoPlayerIds, playerId] }
      }
      if (!already) return {}
      return {
        saidUnoPlayerIds: state.saidUnoPlayerIds.filter((id) => id !== playerId),
      }
    }),
  lastPlayedCardEvent: null,
  setLastPlayedCardEvent: (event) => set({ lastPlayedCardEvent: event }),
  pendingPlayCard: null,
  setPendingPlayCard: (event) => set({ pendingPlayCard: event }),
  errorWithdrawCardEvent: null,
  setErrorWithdrawCardEvent: (event) => set({ errorWithdrawCardEvent: event }),
  revertPlayAndClearPending: (card) =>
    set((state) => {
      const newPile = state.discardPile.filter((c) => c.id !== card.id)
      const wasTopCard = state.discardPile.length > 0 && state.discardPile[state.discardPile.length - 1].id === card.id
      return {
        discardPile: newPile,
        hand: [...state.hand, card],
        pendingPlayCard: null,
        errorWithdrawCardEvent: null,
        didPlay: false,
        topCardDeckTheme: wasTopCard ? null : state.topCardDeckTheme,
      }
    }),
  triggerErrorWithdraw: () => {
    const { pendingPlayCard } = get()
    if (!pendingPlayCard || Date.now() - pendingPlayCard.sentAt > 10000) return
    set({
      errorWithdrawCardEvent: { card: pendingPlayCard.card, timestamp: Date.now() },
      pendingPlayCard: null,
    })
  },
}))

