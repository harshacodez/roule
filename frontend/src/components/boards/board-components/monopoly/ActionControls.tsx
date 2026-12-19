import { memo, useCallback, useEffect, useRef } from 'react'
import { animate, Presence } from '@/lib/motion'
import { Button } from '@/components/ui/button'
import { CircleCheckBig, DollarSign, GavelIcon, Lock } from 'lucide-react'
import { useMonopolyStore } from '@/stores/monopolyStore'
import useGameStore from '@/stores/gameStore'
import { useUserStore } from '@/stores/userStore'
import { AuctionInit, BuySender, EndTurnSender, OutOfJailSender, OutOfJailPaySender } from '@/gameHandlers/monopolyHandlers'
import { checkBuyableWithPlayers, getPriceByPosition } from '@/data/monopolyThemes'
import { useIsMobile } from '@/hooks/useIsMobile'
import { cn } from '@/lib/utils'

function ControlBlock({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: 'translateY(0) scale(1)' }, { duration: 0.3 })
  }, [])
  return <div ref={ref} className={className} style={{ opacity: 0, transform: 'translateY(30px) scale(0.95)', willChange: 'transform, opacity' }}>{children}</div>
}

const ActionControls = memo(() => {
  const isMobile = useIsMobile()
  const userId = useUserStore((s) => s.user.id)
  const currentPlayerUid = useGameStore((state) => state.currentPlayerUid)

  // Stable callbacks to avoid recreating functions every render.
  const handleEndTurn = useCallback(() => {
    EndTurnSender()
  }, [])

  const handlePayOutOfJail = useCallback(() => {
    OutOfJailPaySender()
  }, [])

  const handleOutOfJail = useCallback(() => {
    OutOfJailSender()
  }, [])

  const handleBuy = useCallback(() => {
    BuySender(userId)
  }, [userId])

  const handleAuctionInit = useCallback(() => {
    AuctionInit()
  }, [])
  
  // ✅ PERF FIX: All hooks called unconditionally to respect rules of hooks.
  // Granular selectors for only the fields we need.
  const currentStage = useMonopolyStore((state) => state.currentStage)
  const theme = useMonopolyStore((state) => state.theme)
  const doubleAggregate = useMonopolyStore((state) => state.doubleAggregate)

  // ✅ PERF FIX: Two separate PRIMITIVE selectors instead of one object selector.
  // Returning an object from a selector creates a new reference every time,
  // causing an infinite re-render loop with Zustand's Object.is comparison.
  const myPosition = useMonopolyStore((state) => {
    const player = state.monopolyPlayers.find(p => p.playerId === userId)
    return player?.position ?? 0
  })
  const myMoney = useMonopolyStore((state) => {
    const player = state.monopolyPlayers.find(p => p.playerId === userId)
    return player?.money ?? 0
  })

  // ✅ Reactive: subscribe to monopolyPlayers so canBuy updates when ownership changes (e.g. after buy)
  const canBuy = useMonopolyStore((state) => {
    const player = state.monopolyPlayers.find(p => p.playerId === userId)
    const pos = player?.position ?? 0
    return checkBuyableWithPlayers(pos, state.theme || "default", state.monopolyPlayers)
  })
  const price = canBuy ? getPriceByPosition(myPosition, theme || "default") : 0
  const canAfford = price <= myMoney

  const auctionEnabled = useMonopolyStore((state) => state.auctionEnabled)

  // ✅ PERF FIX: Compute release card check once, using a primitive selector
  const hasReleaseCard = useMonopolyStore((state) => state.checkReleaseCard(userId))
  const getJailAggregate = useMonopolyStore((state) => state.getJailAggregate)
  const freedFromJailPlayerId = useMonopolyStore((state) => state.freedFromJailPlayerId)

  const isMyTurn = userId === currentPlayerUid
  const isRolled = currentStage === "ROLLED"
  const isBought = currentStage === "BOUGHT"
  const isBegin = currentStage === "BEGIN" || currentStage === ""

  // Jail: only when it's my turn and I have jail aggregate > 0 (I'm in jail).
  // Hide jail actions if we were just freed (freedFromJailPlayerId) so the Pay $50 button
  // doesn't stay visible after getting out.
  const isInJail = isMyTurn && getJailAggregate(userId) > 0 && freedFromJailPlayerId !== userId
  const showJailPayButton = isInJail && isBegin && myMoney >= 50
  const showReleaseCardButton = isInJail && isBegin && hasReleaseCard
  const showJailActions = showJailPayButton || showReleaseCardButton

  // End Turn: Only when stage is "ROLLED" or "BOUGHT" (not during doubles). Disable if balance is negative.
  const showEndTurn = isMyTurn && (isRolled || isBought) && doubleAggregate === 0
  const canEndTurn = showEndTurn && myMoney >= 0

  // Buy/Auction: Show whenever it's my turn, I'm on a buyable property, and I haven't bought yet.
  // Show if: stage is ROLLED, or we have doubles (doubleAggregate > 0), or any other post-move stage.
  // This ensures Buy/Auction appears after a double roll even when the server doesn't send currentStage.
  const showBuyActions =
    isMyTurn &&
    canBuy &&
    currentStage !== 'BOUGHT' &&
    (isRolled || doubleAggregate > 0 || (currentStage !== 'BEGIN' && currentStage !== ''))
  
  // Early return if nothing to show (include jail actions so buttons render when in jail)
  if (!showEndTurn && !showBuyActions && !showJailActions) return null

  const buttonClass = isMobile 
    ? "cursor-pointer font-black text-xs h-8 px-4 min-w-[100px] w-auto hover:scale-105 duration-300 rounded-md flex items-center justify-center shadow-md hover:shadow-lg text-white"
    : "cursor-pointer font-black hover:font-extrabold duration-300 hover:scale-105 rounded-md flex items-center justify-center shadow-md hover:shadow-lg text-white w-fit px-6"

  return (
    <div className={`flex w-full flex-col items-center justify-center gap-2 p-1`}>
      <Presence visible={!!showEndTurn} exitDuration={0.2}>
        {showEndTurn && (
          <ControlBlock className="pointer-events-auto w-auto">
            <Button
              className={cn(
                buttonClass,
                'bg-slate-700 hover:bg-slate-800 transition-transform duration-150 active:scale-[0.97]',
              )}
              onClick={handleEndTurn}
              disabled={!canEndTurn}
              title={myMoney < 0 ? 'Clear your debt before ending your turn (mortgage or sell)' : undefined}
              size={isMobile ? "sm" : "default"}
            >
              <span>End Turn</span>
              <span>
                <CircleCheckBig size={isMobile ? 16 : 24} className="ml-1" />
              </span>
            </Button>
          </ControlBlock>
        )}
      </Presence>

      <Presence visible={!!(showJailPayButton || showReleaseCardButton)} exitDuration={0.2}>
        {showJailPayButton && (
          <ControlBlock className="pointer-events-auto w-auto">
            <Button
              onClick={handlePayOutOfJail}
              className={cn(buttonClass, 'bg-amber-600 hover:bg-amber-700 transition-transform duration-150 active:scale-[0.97]')}
              size={isMobile ? "sm" : "default"}
            >
              Pay $50 to get out <DollarSign size={isMobile ? 16 : 20} className="ml-1" />
            </Button>
          </ControlBlock>
        )}
        {showReleaseCardButton && (
            <ControlBlock className="pointer-events-auto w-auto">
              <Button
                onClick={handleOutOfJail}
                className={cn(buttonClass, 'bg-orange-600 hover:bg-orange-700 transition-transform duration-150 active:scale-[0.97]')}
                size={isMobile ? "sm" : "default"}
              >
                Use Release Card <Lock size={isMobile ? 16 : 20} className="ml-1" />
              </Button>
            </ControlBlock>
          )}
      </Presence>

      <Presence visible={!!showBuyActions} exitDuration={0.2}>
        {showBuyActions && (
          <ControlBlock className={`pointer-events-auto w-full flex ${isMobile ? 'flex-row justify-center items-center gap-4' : 'flex-col items-center gap-3'}`}>
            <Button 
              onClick={handleBuy}
              disabled={!canAfford}
              className={cn(buttonClass, 'bg-teal-600 hover:bg-teal-700 transition-transform duration-150 active:scale-[0.97]')}
              size={isMobile ? "sm" : "default"}
            >
              Buy ${price.toLocaleString()} <DollarSign size={isMobile ? 16 : 24} className="ml-1" />
            </Button>

            {auctionEnabled && (
            <Button 
              onClick={handleAuctionInit}
              className={cn(buttonClass, 'bg-indigo-600 hover:bg-indigo-700 transition-transform duration-150 active:scale-[0.97]')}
              size={isMobile ? "sm" : "default"}
            >
              Auction <GavelIcon size={isMobile ? 16 : 24} className="ml-1" />
            </Button>
            )}
          </ControlBlock>
        )}
      </Presence>
    </div>
  )
})

ActionControls.displayName = 'ActionControls'

export default ActionControls
