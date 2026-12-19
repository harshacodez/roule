import { useMemo } from 'react'
import useGameStore from '@/stores/gameStore'
import { useMonopolyStore } from '@/stores/monopolyStore'

/**
 * Hook to get the building level and ownership status for a card
 * 
 * PERF FIX: Uses getState() for imperative lookups instead of subscribing
 * to the entire store objects. The useMemo now depends only on cardName,
 * and the stores are accessed imperatively for the computation.
 * 
 * Note: This means the result won't auto-update when store data changes.
 * If you need reactivity, subscribe to specific fields instead.
 */
export function useCardLevel(cardName?: string) {
  // Subscribe to specific arrays that affect this hook's output
  const monopolyPlayers = useMonopolyStore(s => s.monopolyPlayers)
  const positionStatus = useMonopolyStore(s => s.positionStatus)

  return useMemo(() => {
    if (!cardName) return { cardLevel: 0, ownsItAll: false }
    
    const monopolyState = useMonopolyStore.getState()
    const gameState = useGameStore.getState()
    
    const cardPosition = monopolyState.getCardPosition(cardName)
    if (cardPosition === -1) return { cardLevel: 0, ownsItAll: false }
    
    return { 
      cardLevel: monopolyState.getCardLevel(cardPosition), 
      ownsItAll: gameState.getOwnsItAll(cardPosition) 
    }
  }, [cardName, monopolyPlayers, positionStatus])
}
