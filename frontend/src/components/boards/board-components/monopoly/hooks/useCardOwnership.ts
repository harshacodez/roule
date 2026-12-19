import { useMemo, useRef } from 'react'
import useGameStore from '@/stores/gameStore'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { useUserStore } from '@/stores/userStore'
import { MAX_BUILD_LEVEL } from '../constants'

interface CardOwnershipInfo {
  ownerColor: string | undefined
  ownerName: string | undefined
  cardLevel: number
  ownsItAll: boolean
  canBuild: boolean
  canDemolish: boolean
  isCurrentUserOwner: boolean
}

/**
 * Hook to get card ownership info including owner color, building level, and build permissions.
 * 
 * OPTIMIZATION STRATEGY:
 * 1. Uses position-specific derived selectors to extract only relevant primitives
 * 2. Custom equality checks prevent re-renders when computed values haven't changed
 * 3. Referential equality caching for the result object
 * 4. `enabled` parameter - when false, skips expensive calculations (ownsItAll, canBuild, etc.)
 *    Only ownerColor and cardLevel are computed, which are needed for card display.
 * 
 * ✅ PERF FIX: Changed from subscribing to `monopolyPlayers` array (new ref on every change)
 * to a derived selector that returns only the owner ID for THIS position (primitive string).
 * Similarly, `positionStatus` is narrowed to just this position's level (primitive number).
 * 
 * @param position - The card position
 * @param enabled - Whether to compute extended ownership info (default: true). 
 *                  Set to false when popover is closed to skip expensive calculations.
 */
export function useCardOwnership(position?: number, enabled: boolean = true): CardOwnershipInfo {
  // Cache the final result to maintain referential equality
  const prevResultRef = useRef<CardOwnershipInfo>({
    ownerColor: undefined,
    ownerName: undefined,
    cardLevel: 0,
    ownsItAll: false,
    canBuild: false,
    canDemolish: false,
    isCurrentUserOwner: false,
  })
  
  // ✅ PERF FIX: Derived selector returns PRIMITIVE (string | undefined).
  // Only re-renders when THIS position's owner actually changes,
  // not when any player's money/position/owns changes.
  const ownerPlayerId = useMonopolyStore(state => {
    if (position === undefined) return undefined
    for (const mPlayer of state.monopolyPlayers) {
      if (mPlayer.owns?.includes(position)) {
        return mPlayer.playerId
      }
    }
    return undefined
  })

  // ✅ PERF FIX: Derived selector returns PRIMITIVE (number).
  // Only re-renders when THIS position's level changes.
  const level = useMonopolyStore(state => {
    if (position === undefined) return 0
    const posStatus = state.positionStatus.find(s => s.position === position)
    return posStatus?.level ?? 0
  })

  const evenBuildEnabled = useMonopolyStore(state => (enabled ? state.evenBuildEnabled : false))
  
  const ownerColorValue = useGameStore(state => {
    if (!ownerPlayerId) return ''
    const gamePlayer = state.players.find(p => p.uid === ownerPlayerId)
    return gamePlayer?.color ?? ''
  })
  const ownerNameValue = useGameStore(state => {
    if (!ownerPlayerId) return ''
    const gamePlayer = state.players.find(p => p.uid === ownerPlayerId)
    return gamePlayer?.name ?? ''
  })
  
  // Only fetch these when enabled (popover is open)
  const currentUserId = useUserStore(state => enabled ? state.user.id : null)
  
  // Final computation — only runs when derived primitives change
  return useMemo((): CardOwnershipInfo => {
    // Get owner color and name if we have an owner
    let ownerColor: string | undefined
    let ownerName: string | undefined
    ownerColor = ownerColorValue || undefined
    ownerName = ownerNameValue || undefined
    
    // If not enabled, return early
    if (!enabled || position === undefined) {
      const basicResult: CardOwnershipInfo = {
        ownerColor,
        ownerName,
        cardLevel: level,
        ownsItAll: false,
        canBuild: false,
        canDemolish: false,
        isCurrentUserOwner: false,
      }
      // Referential equality check
      const prev = prevResultRef.current
      if (prev.ownerColor === basicResult.ownerColor && prev.cardLevel === basicResult.cardLevel && prev.ownerName === basicResult.ownerName) {
        if (!prev.ownsItAll && !prev.canBuild && !prev.canDemolish && !prev.isCurrentUserOwner) {
          return prev
        }
      }
      prevResultRef.current = basicResult
      return basicResult
    }
    
    // Extended calculations
    const isCurrentUserOwner = ownerPlayerId === currentUserId
    
    // Calculate ownsItAll using store directly (imperative access for one-off computation)
    let ownsItAll = false
    if (ownerPlayerId) {
       const store = useMonopolyStore.getState()
       const card = store.getCardDetails(position)
       if (card && card.country) {
           const setPositions = store.getCountryCardPositions(card.country)
           const ownerDef = store.monopolyPlayers.find(p => p.playerId === ownerPlayerId)
           if (ownerDef && ownerDef.owns) {
               ownsItAll = setPositions.every(pos => ownerDef.owns.includes(pos))
           }
       }
    }
    
    let canBuild = isCurrentUserOwner && ownsItAll && level < MAX_BUILD_LEVEL && level >= 0
    let canDemolish = isCurrentUserOwner && ownsItAll && level > 0
    if (evenBuildEnabled && ownsItAll && ownerPlayerId && position !== undefined) {
      const store = useMonopolyStore.getState()
      const card = store.getCardDetails(position)
      if (card?.country) {
        const setPositions = store.getCountryCardPositions(card.country)
        const ownerDef = store.monopolyPlayers.find(p => p.playerId === ownerPlayerId)
        if (ownerDef?.owns) {
          const levels = setPositions.map(p => store.getPositionStatus(p)?.level ?? 0)
          const minL = Math.min(...levels)
          const maxL = Math.max(...levels)
          canBuild = canBuild && level === minL
          canDemolish = canDemolish && level === maxL && level > 0
        }
      }
    }
    
    const newResult: CardOwnershipInfo = {
      ownerColor,
      ownerName,
      cardLevel: level,
      ownsItAll,
      isCurrentUserOwner,
      canBuild,
      canDemolish,
    }
    
    // Referential equality check
    const prev = prevResultRef.current
    if (
      prev.ownerColor === newResult.ownerColor &&
      prev.ownerName === newResult.ownerName &&
      prev.cardLevel === newResult.cardLevel &&
      prev.ownsItAll === newResult.ownsItAll &&
      prev.canBuild === newResult.canBuild &&
      prev.canDemolish === newResult.canDemolish &&
      prev.isCurrentUserOwner === newResult.isCurrentUserOwner
    ) {
      return prev
    }
    
    prevResultRef.current = newResult
    return newResult
  }, [position, ownerPlayerId, ownerColorValue, ownerNameValue, level, currentUserId, enabled, evenBuildEnabled])
}
