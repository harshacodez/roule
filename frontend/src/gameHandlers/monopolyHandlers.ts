import { SocketSender } from '@/helpers/sockets'
import { message } from '@/proto/generated'
import useGameStore from '@/stores/gameStore'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { useUserStore } from '@/stores/userStore'
import { getCardById, specialCardEngine, themeFromCardId, cardHasNoMoneyEffect } from './specialCardHandler'
import { getCardDetails, getPositionPath, getThemedDisplayNameForName } from '@/data/monopolyThemes'
import { useLogStore } from '@/stores/logStore'
import playSfx from '@/helpers/sfx'
import { moneyTraceLog, type MoneyTracePlayerState } from '@/helpers/moneyTrace'

//RECEIVERS

const monopolyStore = useMonopolyStore.getState()
const logStore = useLogStore.getState()

function getMonopolyTraceState(): MoneyTracePlayerState[] {
  const g = useGameStore.getState()
  const m = useMonopolyStore.getState()
  return g.players.map((p) => ({
    uid: p.uid,
    balance: m.getPlayerMoney(p.uid),
    owns: m.getPlayerOwns(p.uid) ?? [],
  }))
}

// Helper to get player name from UID
const getPlayerName = (uid: string): string => {
  const player = useGameStore.getState().players.find(p => p.uid === uid)
  return player?.name || uid.slice(0, 8)
}

// Always read current theme at call time (monopolyStore ref can be stale after setTheme)
const getThemeId = (): string => useMonopolyStore.getState().theme || 'default'

function MonopolyMaster(msg: message.Message) {
  const playerId = msg.monopoly?.positionUpdate?.playerUid
  const position = msg.monopoly?.positionUpdate?.position

  if (msg.monopoly?.actionType === 'DICE_RESPONSE') {
    monopolyStore.clearTurnMoneyEvents()
    useMonopolyStore.getState().setDiceAwaitingServer(false)
  }

  if (msg.monopoly?.vacationCash != null && useMonopolyStore.getState().vacationCashEnabled) {
    monopolyStore.setVacationCash(msg.monopoly.vacationCash)
  }

  if (msg.monopoly?.multiPlayerMoneyUpdate) {
    const moneyUpdates = msg.monopoly.multiPlayerMoneyUpdate.moneyUpdates;
    const specialCardResponse = msg.monopoly.specialCardResponse;
    const theme = getThemeId();
    const card =
      specialCardResponse?.cardId
        ? getCardById(specialCardResponse.cardId, themeFromCardId(specialCardResponse.cardId) || theme)
        : null;
    const cardLabel =
      card?.Title || specialCardResponse?.title || (card ? 'Special card' : null);
    const moneyChangePlayerUid = msg.monopoly?.positionUpdate?.moneyChange?.playerUid ?? null;

    if (moneyUpdates) {
      moneyUpdates.forEach((update) => {
        const uid = update.playerUid;
        const money = update.money;
        if (uid && money != null) {
          const prevMoney = monopolyStore.getPlayerMoney(uid);
          const delta = money - prevMoney;
          if (delta !== 0) {
            const label = cardLabel ?? (update.isSpecial ? 'Tax / Special' : 'Card');
            const passedGo = moneyChangePlayerUid === uid;
            if (passedGo && (cardLabel || delta !== 200)) {
              // GO (+200) and optionally a special card: split into two events so both show in tracker
              monopolyStore.addTurnMoneyEvent(uid, 200, 'GO Salary');
              const cardDelta = delta - 200;
              if (cardDelta !== 0) {
                // Don't attribute balance sync or prior deductions to cards that have no money effect (e.g. Release Card)
                const eventLabel =
                  card && cardHasNoMoneyEffect(card) ? 'Balance sync' : label;
                monopolyStore.addTurnMoneyEvent(uid, cardDelta, eventLabel);
              }
            } else {
              const eventLabel =
                card && cardHasNoMoneyEffect(card) ? 'Balance sync' : (passedGo && delta === 200 ? 'GO Salary' : label);
              monopolyStore.addTurnMoneyEvent(uid, delta, eventLabel);
            }
          }
          monopolyStore.changePlayerMoney(uid, money);
          useGameStore.getState().setPlayerMoney(uid, money);
        }
      });
      moneyTraceLog('MULTI_PLAYER_MONEY_UPDATE', getMonopolyTraceState);
    }
  }

  if (msg.monopoly?.currentStage) {
    monopolyStore.setCurrentStage(msg.monopoly?.currentStage)
  }

  if (msg.monopoly?.positionUpdate?.moneyChange) {
    const playerUid = msg.monopoly?.positionUpdate?.moneyChange?.playerUid
    const money = msg.monopoly?.positionUpdate?.moneyChange?.money
    // When multiPlayerMoneyUpdate is present, it is the authoritative source for those players' balances
    // (e.g. GO + special card). Do not overwrite with moneyChange, which can be stale in the same message.
    const multiUids = msg.monopoly?.multiPlayerMoneyUpdate?.moneyUpdates?.map((u) => u.playerUid) ?? []
    const alreadyUpdated = playerUid != null && multiUids.includes(playerUid)
    if (playerUid != null && money != null && !alreadyUpdated) {
      monopolyStore.changePlayerMoney(playerUid, money)
      useGameStore.getState().setPlayerMoney(playerUid, money)
      moneyTraceLog('MONEY_CHANGE', getMonopolyTraceState);
    }
  }

  if (msg.monopoly?.positionUpdate?.jailAggregate) {
    const playerUid = msg.monopoly.positionUpdate.jailAggregate.playerUid
    const aggregate = msg.monopoly.positionUpdate.jailAggregate.aggregate

    monopolyStore.setJailAggregate(playerUid!, aggregate!)

  }

  if (msg.monopoly?.doubleAggegateUpdate != null) {
    const doubleAggregate = msg.monopoly.doubleAggegateUpdate
    monopolyStore.setDoubleAggregate(doubleAggregate)
  }

  // Backend sets positionUpdate.doubleTriggered when move was from a double; sync doubleAggregate
  // so Buy/Auction shows without ever changing currentStage (backend keeps stage non-ROLLED on purpose).
  if (msg.monopoly?.positionUpdate?.doubleTriggered) {
    const cur = useMonopolyStore.getState().doubleAggregate
    if (cur < 1) monopolyStore.setDoubleAggregate(1)
  }

  // Apply position update for DICE_RESPONSE as soon as we have it (so tokens move even if switch runs later)
  // Use getState() at call time so we always have the latest store (e.g. after navigation/reload).
  if (msg.monopoly?.actionType === 'DICE_RESPONSE' && msg.monopoly?.positionUpdate) {
    const pu = msg.monopoly.positionUpdate
    const uid = pu.playerUid
    const rawPos = pu.position
    const pos = typeof rawPos === 'number' ? rawPos : Number(rawPos)
    if (uid && !Number.isNaN(pos) && pos >= 0) {
      const store = useMonopolyStore.getState()
      try {
        const currentPos = store.getPlayer(uid)?.position ?? 0
        const theme = store.theme || 'default'
        const path = getPositionPath(currentPos, pos, theme)
        store.setTokenMovePath(path.length > 1 ? { playerId: uid, path } : null)
      } catch {
        useMonopolyStore.getState().setTokenMovePath(null)
      }
      useMonopolyStore.getState().changePlayerPosition(uid, pos)
    }
  }

  switch (msg.monopoly?.actionType) {
    case "END_GAME_RESPONSE":
      // Host ended the game (e.g. after a bot won); go to result
      {
        const pathParts = window.location.pathname.split('/')
        const gameId = pathParts[pathParts.length - 1]
        const gameName = useGameStore.getState().currentGame || 'tycoon'
        window.location.href = `/result/${gameName}/${gameId}`
      }
      break

    case 'POSITION_UPDATE':
      if (playerId && position != null) {
        PositionUpdate(playerId, position)
      }
      break
    case 'MONEY_UPDATE':
    case 'MONEY_UPDATE_RESPONSE':
      const moneyUpdate = msg.monopoly?.moneyUpdate
      if (moneyUpdate) {
        const uid = moneyUpdate.playerUid
        const money = moneyUpdate.money
        if (uid && money != null) {
          MoneyUpdate(uid, money)
          moneyTraceLog('MONEY_UPDATE_CLIENT', getMonopolyTraceState, { toUid: uid, details: 'client-sent balance update' });
        }
      }
      break
    case 'BUY_RESPONSE':
      const boughtPlayer = msg.monopoly?.buy?.playerUid
      const boughtPosition = msg.monopoly?.buy?.position
      if (boughtPlayer && boughtPosition != null) {
        BuyProperty(boughtPlayer, boughtPosition)
        const themeId = getThemeId()
        const cardDetails = getCardDetails(boughtPosition, themeId)
        const displayName = getThemedDisplayNameForName(themeId, cardDetails.name)
        const newMoney = monopolyStore.getPlayerMoney(boughtPlayer) - cardDetails.price
        monopolyStore.changePlayerMoney(boughtPlayer, newMoney)
        useGameStore.getState().setPlayerMoney(boughtPlayer, newMoney)
        monopolyStore.addTurnMoneyEvent(boughtPlayer, -cardDetails.price, `Buy ${displayName}`)
        moneyTraceLog('BUY_PROPERTY', getMonopolyTraceState, {
          amount: -cardDetails.price,
          fromUid: boughtPlayer,
          propertyIndex: boughtPosition,
          propertyName: cardDetails.name,
          details: 'player bought property',
        });

        playSfx("money")

        // Log purchase event
        logStore.addLog({
          type: 'PURCHASE',
          playerId: boughtPlayer,
          playerName: getPlayerName(boughtPlayer),
          message: `purchased ${displayName}`,
          details: { position: boughtPosition, cardName: displayName, price: cardDetails.price }
        })
      }
      break
    case 'DICE_RESPONSE':
      const diceValue = msg.monopoly.dicePair
      if (diceValue != null) {
        monopolyStore.setDiceValue([diceValue.dice1!, diceValue.dice2!])
      }

      if (diceValue?.dice1 != diceValue?.dice2) {
        monopolyStore.setDoubleAggregate(0)
      } else if (diceValue != null && diceValue.dice1 === diceValue.dice2 && diceValue.dice1 != null) {
        // Double rolled: ensure doubleAggregate is set so Buy/auction shows when landing on buyable property
        if (msg.monopoly?.doubleAggegateUpdate == null) {
          monopolyStore.setDoubleAggregate(1)
        }
      }

      const hasMultiPlayerMoneyUpdate = !!(msg.monopoly?.multiPlayerMoneyUpdate?.moneyUpdates?.length);

      // Log GO salary when moneyChange is present and this player was NOT in multiPlayerMoneyUpdate (GO only, no card)
      if (msg.monopoly.positionUpdate?.moneyChange && !hasMultiPlayerMoneyUpdate) {
        const goPlayerId = msg.monopoly.positionUpdate.moneyChange.playerUid;
        if (goPlayerId) {
          monopolyStore.addTurnMoneyEvent(goPlayerId, 200, 'GO Salary');
        }
      }

      playSfx("dice")

      // Fallback: ensure position is applied even if the top block didn't run (e.g. timing/order)
      if (msg.monopoly.positionUpdate) {
        const pu = msg.monopoly.positionUpdate
        const uid = pu.playerUid
        const rawPos = pu.position
        const pos = typeof rawPos === 'number' ? rawPos : Number(rawPos)
        if (uid && !Number.isNaN(pos) && pos >= 0) {
          useMonopolyStore.getState().changePlayerPosition(uid, pos)
        }
      }

      // Position update and token path are already applied in the top block above (so path uses old position).
      // Do not re-apply here or we'd read updated position and clear the path (path would be [target] only).

      // --- Rent / Tax deduction (local when server doesn't send full balance sync) ---
      // When a player lands on Tax or pays Rent, the backend may send only a rentDeduction
      // payload (no moneyChange / multiPlayerMoneyUpdate) to save bandwidth. We must apply
      // the deduction in BOTH stores:
      //   - monopolyStore: underlying game state used for logic and later messages
      //   - useGameStore:  visual UI (what the user sees on screen)
      // If we only update monopolyStore, the UI still shows the old amount. When a later
      // event (e.g. another player drawing "Life Insurance") triggers a MultiPlayerMoneyUpdate,
      // the server sends the correct balances and we overwrite the UI. That looks like a
      // "ghost deduction" — money seemingly dropping at the wrong moment. Updating both
      // stores here keeps the visual in sync and eliminates false blame on Special Cards.
      if (msg.monopoly.positionUpdate?.rentDeduction) {
        const rentDeduction = msg.monopoly.positionUpdate.rentDeduction.rentDeduction;
        const playerId = msg.monopoly.positionUpdate.playerUid;
        const ownerUid = msg.monopoly.positionUpdate.rentDeduction?.ownerUid;
        const position = msg.monopoly.positionUpdate.position;

        // When moneyChange or multiPlayerMoneyUpdate is present, the server has already
        // applied rent/tax into the player's final balance. Do NOT subtract again.
        const hasMoneyChange = !!msg.monopoly.positionUpdate?.moneyChange;
        const hasMultiUpdate = !!(msg.monopoly?.multiPlayerMoneyUpdate?.moneyUpdates?.length);
        const serverAlreadyAppliedBalance = hasMoneyChange || hasMultiUpdate;

        if (playerId && !serverAlreadyAppliedBalance) {
          const playerMoney = monopolyStore.getPlayerMoney(playerId!);
          if (playerMoney != null) {
            monopolyStore.changePlayerMoney(playerId, playerMoney - rentDeduction!);
            useGameStore.getState().setPlayerMoney(playerId, playerMoney - rentDeduction!);
          }
        }
        // Credit the owner with rent — but ONLY if multiPlayerMoneyUpdate didn't already
        // set the owner's balance to the correct post-rent value.
        // When only moneyChange is present, only the current player's balance was updated,
        // so we still need to credit the owner client-side.
        if (ownerUid && !hasMultiUpdate) {
          const ownerMoney = monopolyStore.getPlayerMoney(ownerUid!);
          if (ownerMoney != null) {
            monopolyStore.changePlayerMoney(ownerUid, ownerMoney + rentDeduction!);
            useGameStore.getState().setPlayerMoney(ownerUid, ownerMoney + rentDeduction!);
          }
        }

        moneyTraceLog(ownerUid ? 'RENT' : 'TAX', getMonopolyTraceState, {
          amount: -rentDeduction!,
          fromUid: playerId ?? undefined,
          toUid: ownerUid ?? undefined,
          details: ownerUid ? 'rent' : 'tax',
        });

        // Log rent/tax deduction event for the test panel breakdown
        if (playerId && rentDeduction) {
          const themeId = getThemeId()
          const taxLabel = !ownerUid && position != null
            ? getThemedDisplayNameForName(
                themeId,
                getCardDetails(Number(position), themeId)?.name ?? 'Tax',
              )
            : null;
          const label = taxLabel ?? (ownerUid ? 'Rent' : 'Tax');
          monopolyStore.addTurnMoneyEvent(playerId, -rentDeduction, label);
          if (ownerUid) {
            monopolyStore.addTurnMoneyEvent(ownerUid, rentDeduction, 'Rent received');
          }
        }
      }

      if (msg.monopoly.positionUpdate?.jailTriggered) {
        // Trigger jail animation - pass playerId (UID), not name
        const jailPlayerId = msg.monopoly.positionUpdate.playerUid
        monopolyStore.setJailIndicatorPlayer(jailPlayerId!)
        monopolyStore.setShowJailIndicator(true)
        playSfx('jail')

        // Log jail event
        logStore.addLog({
          type: 'JAIL',
          playerId: jailPlayerId!,
          playerName: getPlayerName(jailPlayerId!),
          message: 'went to Jail'
        })
      }

      break
    case 'END_TURN_RESPONSE':
      const currentPlayer = msg.monopoly?.currentPlayer
      if (currentPlayer != null) {
        useGameStore.getState().setCurrentPlayerUid(currentPlayer)
      }
      // Reset dice value to prevent visual re-roll on turn change
      monopolyStore.setDiceValue([0, 0])
      break
    case "MORTGAGE_RESPONSE":
      if (msg.monopoly.level) {
        const mortgagePosition = msg.monopoly.level.position!
        const themeId = getThemeId()
        const mortgageCard = getCardDetails(mortgagePosition, themeId)
        const displayName = getThemedDisplayNameForName(themeId, mortgageCard.name)
        monopolyStore.updatePositionStatus(mortgagePosition, -1)

        if (msg.monopoly.moneyUpdate) {
          const moneyUpdate = msg.monopoly.moneyUpdate
          const playerUid = moneyUpdate.playerUid
          const money = moneyUpdate.money
          if (playerUid && money != null) {
            monopolyStore.changePlayerMoney(playerUid, money)
            useGameStore.getState().setPlayerMoney(playerUid, money)
          }
        }
        moneyTraceLog('MORTGAGE', getMonopolyTraceState, {
          propertyIndex: mortgagePosition,
          propertyName: mortgageCard?.name ?? '',
          details: 'mortgage property',
        });

        // Trigger mortgage animation
        monopolyStore.setRecentlyMortgagedPosition(mortgagePosition)
        setTimeout(() => {
          monopolyStore.setRecentlyMortgagedPosition(null)
        }, 700)

        // Log mortgage event (get owner from position)
        const mortgageOwner = monopolyStore.getPositionOwnerMap().get(mortgagePosition)
        if (mortgageOwner) {
          logStore.addLog({
            type: 'MORTGAGE',
            playerId: mortgageOwner,
            playerName: getPlayerName(mortgageOwner),
            message: `mortgaged ${displayName}`,
            details: { position: mortgagePosition, cardName: displayName }
          })
        }
      }
      break
    case "UNMORTGAGE_RESPONSE":
      if (msg.monopoly.level) {
        const unmortgagePosition = msg.monopoly.level.position!
        console.log('UNMORTGAGE_RESPONSE received for position:', unmortgagePosition)
        monopolyStore.updatePositionStatus(unmortgagePosition, 0)
        console.log('After update, positionStatus:', monopolyStore.positionStatus)

        if (msg.monopoly.moneyUpdate) {
          const moneyUpdate = msg.monopoly.moneyUpdate
          const playerUid = moneyUpdate.playerUid
          const money = moneyUpdate.money
          if (playerUid && money != null) {
            monopolyStore.changePlayerMoney(playerUid, money)
            useGameStore.getState().setPlayerMoney(playerUid, money)
          }
        }
        moneyTraceLog('UNMORTGAGE', getMonopolyTraceState, {
          propertyIndex: unmortgagePosition,
          details: 'unmortgage property',
        });

        // Trigger unmortgage animation
        monopolyStore.setRecentlyUnmortgagedPosition(unmortgagePosition)
        setTimeout(() => {
          monopolyStore.setRecentlyUnmortgagedPosition(null)
        }, 700)
      }
      break
    case "SELL_RESPONSE":
      if (msg.monopoly.level && msg.monopoly.buy) {
        const sellPosition = msg.monopoly.level.position!
        const sellerUid = msg.monopoly.buy.playerUid!
        const themeId = getThemeId()
        const sellCard = getCardDetails(sellPosition, themeId)
        const displayName = getThemedDisplayNameForName(themeId, sellCard.name)
        console.log('SELL_RESPONSE received for position:', sellPosition, 'from player:', sellerUid)

        if (msg.monopoly.moneyUpdate) {
          const moneyUpdate = msg.monopoly.moneyUpdate
          const playerUid = moneyUpdate.playerUid
          const money = moneyUpdate.money
          if (playerUid && money != null) {
            monopolyStore.changePlayerMoney(playerUid, money)
            useGameStore.getState().setPlayerMoney(playerUid, money)
          }
        }
        moneyTraceLog('SELL_BUILDING', getMonopolyTraceState, {
          propertyIndex: sellPosition,
          propertyName: sellCard.name,
          details: 'sell building to bank',
        });

        // Log sell event BEFORE removing ownership
        logStore.addLog({
          type: 'SELL',
          playerId: sellerUid,
          playerName: getPlayerName(sellerUid),
          message: `sold ${displayName}`,
          details: { position: sellPosition, cardName: displayName, price: Math.floor(sellCard.price / 2) }
        })

        // Remove property from monopolyStore player's ownership
        monopolyStore.removePropertiesFromPlayer(sellerUid, [sellPosition])

        // Also update gameStore player's owns (this is what UI checks first)
        const gameStore = useGameStore.getState()
        const currentOwns = gameStore.getPlayerProperties(sellerUid)
        const newOwns = currentOwns.filter(p => p !== sellPosition)
        gameStore.setPlayerOwns(sellerUid, newOwns)

        // Remove position status (property is no longer owned)
        monopolyStore.removePositionStatus(sellPosition)
      }
      break
    case "BUILD_RESPONSE":
      if (msg.monopoly.level) {
        const buildPosition = msg.monopoly.level.position!
        const newLevel = parseInt(msg.monopoly.level.levelType || "0", 10)
        console.log('BUILD_RESPONSE received for position:', buildPosition, 'new level:', newLevel)
        if (msg.monopoly.moneyUpdate) {
          const moneyUpdate = msg.monopoly.moneyUpdate
          const playerUid = moneyUpdate.playerUid
          const money = moneyUpdate.money
          if (playerUid && money != null) {
            monopolyStore.changePlayerMoney(playerUid, money)
            useGameStore.getState().setPlayerMoney(playerUid, money)
          }
        }
        moneyTraceLog('BUILD', getMonopolyTraceState, {
          propertyIndex: buildPosition,
          details: 'build house/hotel',
        });

        // Update position status with new building level
        monopolyStore.updatePositionStatus(buildPosition, newLevel)
      }
      break
    case "DEMOLISH_RESPONSE":
      if (msg.monopoly.level) {
        const demolishPosition = msg.monopoly.level.position!
        const newLevel = parseInt(msg.monopoly.level.levelType || "0", 10)
        if (msg.monopoly.moneyUpdate) {
          const moneyUpdate = msg.monopoly.moneyUpdate
          const playerUid = moneyUpdate.playerUid
          const money = moneyUpdate.money
          if (playerUid && money != null) {
            monopolyStore.changePlayerMoney(playerUid, money)
            useGameStore.getState().setPlayerMoney(playerUid, money)
          }
        }
        moneyTraceLog('DEMOLISH', getMonopolyTraceState, {
          propertyIndex: demolishPosition,
          details: 'demolish house/hotel',
        });
        console.log('DEMOLISH_RESPONSE received for position:', demolishPosition, 'new level:', newLevel)

        // Update position status with new building level
        monopolyStore.updatePositionStatus(demolishPosition, newLevel)
      }
      break
    case "TRADE_CREATE_RESPONSE":
      if (msg.monopoly.trade) {
        const payer = msg.monopoly.trade.payer!
        const receiver = msg.monopoly.trade.receiver!
        const payerMoney = msg.monopoly.trade.payerMoney!
        const receiverMoney = msg.monopoly.trade.receiverMoney!
        const payerOwns = msg.monopoly.trade.payerOwns!
        const receiverOwns = msg.monopoly.trade.receiverOwns!
        const tradeType = msg.monopoly.trade.tradeType!
        const tradeId = msg.monopoly.trade.tradeId!
        const tradeStatus = msg.monopoly.trade.tradeStatus!

        useMonopolyStore.getState().setTrade({
          payer: payer,
          receiver: receiver,
          payerMoney: payerMoney,
          receiverMoney: receiverMoney,
          payerOwns: payerOwns,
          receiverOwns: receiverOwns,
          tradeType: tradeType,
          tradeId: tradeId,
          tradeStatus: tradeStatus,
        })

        // Log trade creation (standard vs negotiation)
        const isNegotiation = tradeType === 'negotiation'
        logStore.addLog({
          type: isNegotiation ? 'TRADE_NEGOTIATE' : 'TRADE_CREATE',
          playerId: payer,
          playerName: getPlayerName(payer),
          message: isNegotiation
            ? `proposed counter-offer to ${getPlayerName(receiver)}`
            : `proposed trade to ${getPlayerName(receiver)}`,
          details: {
            tradeId,
            tradePayer: payer,
            tradeReceiver: receiver,
            tradePayerName: getPlayerName(payer),
            tradeReceiverName: getPlayerName(receiver),
            payerMoney,
            receiverMoney,
            payerProperties: payerOwns,
            receiverProperties: receiverOwns,
            ...(isNegotiation && { isNegotiation: true })
          }
        })
      }
      break

    case "TRADE_EXPIRED_RESPONSE":
      if (msg.monopoly.trade?.tradeId) {
        monopolyStore.removeTrade(msg.monopoly.trade.tradeId)
      }
      break
    case "TRADE_REJECTION_RESPONSE":
      if (msg.monopoly.trade) {
        const tradeId = msg.monopoly.trade.tradeId!
        const rejectedTrade = monopolyStore.trades.find(t => t.tradeId === tradeId)

        // Log rejection before removing
        if (rejectedTrade) {
          logStore.addLog({
            type: 'TRADE_REJECT',
            playerId: rejectedTrade.receiver,
            playerName: getPlayerName(rejectedTrade.receiver),
            message: `rejected trade from ${getPlayerName(rejectedTrade.payer)}`,
            details: {
              tradeId,
              tradePayer: rejectedTrade.payer,
              tradeReceiver: rejectedTrade.receiver,
              tradePayerName: getPlayerName(rejectedTrade.payer),
              tradeReceiverName: getPlayerName(rejectedTrade.receiver),
              payerMoney: rejectedTrade.payerMoney,
              receiverMoney: rejectedTrade.receiverMoney,
              payerProperties: rejectedTrade.payerOwns,
              receiverProperties: rejectedTrade.receiverOwns
            }
          })
        }

        monopolyStore.removeTrade(tradeId)
      }
      break
    case "TRADE_ACCEPTANCE_RESPONSE":
      if (msg.monopoly.trade) {
        const t = msg.monopoly.trade
        const tradeId = t.tradeId!
        monopolyStore.removeTrade(tradeId)
        const payer = t.payer!
        const receiver = t.receiver!
        // Backend sends updated owns/money after the swap; normalize in case proto returns Long
        const payerOwns = Array.isArray(t.payerOwns) ? t.payerOwns.map((p: unknown) => Number(p)) : []
        const receiverOwns = Array.isArray(t.receiverOwns) ? t.receiverOwns.map((p: unknown) => Number(p)) : []
        const payerMoney = t.payerMoney != null ? Number(t.payerMoney) : (monopolyStore.getPlayerMoney(payer) ?? 0)
        const receiverMoney = t.receiverMoney != null ? Number(t.receiverMoney) : (monopolyStore.getPlayerMoney(receiver) ?? 0)

        monopolyStore.setPlayerOwns(payer, payerOwns)
        monopolyStore.setPlayerOwns(receiver, receiverOwns)
        monopolyStore.setPlayerMoney(payer, payerMoney)
        monopolyStore.setPlayerMoney(receiver, receiverMoney)
        moneyTraceLog('TRADE', getMonopolyTraceState, {
          fromUid: payer,
          toUid: receiver,
          details: 'trade acceptance',
        });

        // Log trade acceptance (receiver accepted from payer)
        logStore.addLog({
          type: 'TRADE_ACCEPT',
          playerId: receiver,
          playerName: getPlayerName(receiver),
          message: `accepted trade from ${getPlayerName(payer)}`,
          details: {
            tradeId,
            tradePayer: payer,
            tradeReceiver: receiver,
            tradePayerName: getPlayerName(payer),
            tradeReceiverName: getPlayerName(receiver),
            payerMoney,
            receiverMoney,
            payerProperties: payerOwns,
            receiverProperties: receiverOwns
          }
        })
      }
      break
    case "AUCTION_INIT_RESPONSE":
      if (msg.monopoly.auction) {
        const auctionBid = msg.monopoly.auction.bid!
        const auctionPlayer = msg.monopoly.auction.playerUid!
        const auctionPosition = msg.monopoly.auction.bidPosition!

        monopolyStore.setAuctionStatus({
          isActive: true,
          currentBidPlayer: auctionPlayer,
          currentBid: auctionBid,
          bidPosition: auctionPosition,
          status: 'started',
        })
      }
      break
    case "AUCTION_EXPIRATION":
      monopolyStore.setAuctionStatus({
        isActive: false,
        currentBidPlayer: '',
        currentBid: 0,
        bidPosition: 0,
        status: 'expired',
        winner: msg.monopoly.auction?.winnerId ?? ""
      })

      if (msg.monopoly.auction && msg.monopoly.auction?.winnerId != "") {
        const winnerId = msg.monopoly.auction?.winnerId!
        const bidPosition = msg.monopoly.auction?.bidPosition!
        const bidAmount = msg.monopoly.auction.bid!
        const themeId = getThemeId()
        const auctionCard = getCardDetails(bidPosition, themeId)
        const displayName = getThemedDisplayNameForName(themeId, auctionCard.name)

        monopolyStore.addPropertiesToPlayer(winnerId, [bidPosition])
        monopolyStore.updatePositionStatus(bidPosition, 0)
        monopolyStore.setPlayerMoney(winnerId, monopolyStore.getPlayerMoney(winnerId) - bidAmount)
        moneyTraceLog('AUCTION_WIN', getMonopolyTraceState, {
          amount: -bidAmount,
          fromUid: winnerId,
          propertyIndex: bidPosition,
          propertyName: auctionCard?.name,
          details: 'auction win',
        });

        // Log auction win
        logStore.addLog({
          type: 'AUCTION_WIN',
          playerId: winnerId,
          playerName: getPlayerName(winnerId),
          message: `won auction for ${displayName}`,
          details: { position: bidPosition, cardName: displayName, bidAmount }
        })
      }
      break

    case "AUCTION_BID_RESPONSE":
      if (msg.monopoly.auction) {
        const auctionBid = msg.monopoly.auction.bid!
        const auctionPlayer = msg.monopoly.auction.playerUid!
        const auctionPosition = msg.monopoly.auction.bidPosition!

        monopolyStore.setAuctionStatus({
          isActive: true,
          currentBidPlayer: auctionPlayer,
          currentBid: auctionBid,
          bidPosition: auctionPosition,
          status: "bidding",
        })
      }
      break
    case "BANKRUPTCY_RESPONSE":
      if (msg.monopoly.bankruptcy) {
        const playerUid = msg.monopoly.bankruptcy.playerUid!
        useGameStore.getState().setPlayerBankrupt(playerUid)

        // Clear player properties
        const gameStore = useGameStore.getState()
        // Use monopolyStore as source of truth for owned properties
        const ownedProperties = monopolyStore.getPlayerOwns(playerUid)

        // Remove from monopoly store and game store
        monopolyStore.removePropertiesFromPlayer(playerUid, ownedProperties)
        gameStore.setPlayerOwns(playerUid, [])
        moneyTraceLog('BANKRUPTCY', getMonopolyTraceState, {
          fromUid: playerUid,
          details: 'player bankrupt; properties cleared',
        });

        // Remove position status (houses/hotels)
        ownedProperties.forEach(pos => {
          monopolyStore.removePositionStatus(pos)
        })

        if (msg.monopoly.winner && msg.monopoly.winner !== "") {
          const winnerUid = msg.monopoly.winner
          const winnerPlayer = gameStore.getPlayerFromUid(winnerUid)
          const winnerIsBot = winnerPlayer?.isBot === true

          if (winnerIsBot) {
            // Bot won: show modal so host can end game and go to results
            if (winnerPlayer) {
              const currentWinners = useGameStore.getState().winners
              if (!currentWinners.some((w) => w.uid === winnerUid)) {
                useGameStore.getState().setWinners([...currentWinners, winnerPlayer])
              }
            }
            const isHost = useUserStore.getState().user?.id === useGameStore.getState().host
            if (isHost) {
              useGameStore.getState().setShowWinModal(true)
            }
          }
          // Human won: backend sends END_GAME_RESPONSE immediately; that handler redirects to result.
        }

        // Log bankruptcy
        logStore.addLog({
          type: 'BANKRUPTCY',
          playerId: playerUid,
          playerName: getPlayerName(playerUid),
          message: 'declared bankruptcy'
        })
      }
      break
    case "OUT_OF_JAIL_RESPONSE":
      // Handle player getting out of jail: by rolling doubles, paying $50, or using release card.
      monopolyStore.setTokenMovePath(null)
      const freedPlayerUid =
        msg.monopoly?.positionUpdate?.playerUid ?? useGameStore.getState().currentPlayerUid

      if (msg.monopoly?.dicePair) {
        monopolyStore.setDiceValue([msg.monopoly.dicePair.dice1!, msg.monopoly.dicePair.dice2!])
      }

      if (freedPlayerUid) {
        monopolyStore.setJailAggregate(freedPlayerUid, 0)
        monopolyStore.setFreedFromJailPlayerId(freedPlayerUid)
      }

      const moneyChange = msg.monopoly?.positionUpdate?.moneyChange
      if (moneyChange?.playerUid != null && moneyChange.money != null) {
        const uid = moneyChange.playerUid
        const newMoney = moneyChange.money
        const prevMoney = monopolyStore.getPlayerMoney(uid)
        const delta = newMoney - prevMoney
        if (delta !== 0) {
          monopolyStore.addTurnMoneyEvent(uid, delta, delta < 0 ? 'Jail fine' : 'Vacation pot')
        }
        monopolyStore.changePlayerMoney(uid, newMoney)
        useGameStore.getState().setPlayerMoney(uid, newMoney)
        moneyTraceLog(delta < 0 ? 'JAIL_FINE' : 'VACATION_POT', getMonopolyTraceState, {
          amount: delta,
          fromUid: uid,
          details: delta < 0 ? 'pay $50 to get out of jail' : 'vacation pot',
        });
      }

      if (
        freedPlayerUid &&
        !msg.monopoly?.dicePair &&
        !moneyChange &&
        msg.monopoly?.positionUpdate?.jailAggregate
      ) {
        const jailPos = monopolyStore.getJailPosition()
        const currentOwns = monopolyStore.getPlayerOwns(freedPlayerUid) ?? []
        const newOwns = currentOwns.filter((p) => p !== jailPos)
        monopolyStore.setPlayerOwns(freedPlayerUid, newOwns)
        useGameStore.getState().setPlayerOwns(freedPlayerUid, newOwns)
        moneyTraceLog('RELEASE_CARD', getMonopolyTraceState, {
          fromUid: freedPlayerUid,
          details: 'use Get Out of Jail Free card (property removed from owns)',
        });
      }

      if (freedPlayerUid) {
        let logMessage = 'got out of jail by rolling doubles'
        if (moneyChange) logMessage = 'paid $50 to get out of jail'
        else if (!msg.monopoly?.dicePair) logMessage = 'used a Get Out of Jail Free card'
        logStore.addLog({
          type: 'OUT_OF_JAIL',
          playerId: freedPlayerUid,
          playerName: getPlayerName(freedPlayerUid),
          message: logMessage,
        })
      }
      break
    case "MULTI_LEVEL_UPDATE":
      if (msg.monopoly.multiLevelUpdate) {
        const multiLevelUpdate = msg.monopoly.multiLevelUpdate.levelUpdates!;
        multiLevelUpdate.forEach(level => {
          const position = level.position!
          const levelType = parseInt(level.levelType || "0", 10)
          if (position && levelType != null) {
            monopolyStore.updatePositionStatus(position, levelType)
          }
        })

        if (msg.monopoly.multiLevelUpdate.moneyChange) {
          const moneyChange = msg.monopoly.multiLevelUpdate.moneyChange!
          const playerUid = moneyChange.playerUid!
          const money = moneyChange.money!
          if (playerUid && money != null) {
            monopolyStore.changePlayerMoney(playerUid, money)
            useGameStore.getState().setPlayerMoney(playerUid, money)
          }
        }
        moneyTraceLog('MULTI_LEVEL_UPDATE', getMonopolyTraceState);
      }
      break


  }

  // Fallback: bot (or any sender) may send multiLevelUpdate without actionType; still sync level and money
  if (msg.monopoly?.multiLevelUpdate && msg.monopoly?.actionType !== 'MULTI_LEVEL_UPDATE') {
    const multiLevelUpdate = msg.monopoly.multiLevelUpdate.levelUpdates!
    multiLevelUpdate.forEach(level => {
      const position = level.position!
      const levelType = parseInt(level.levelType || '0', 10)
      if (position != null && !Number.isNaN(levelType)) {
        monopolyStore.updatePositionStatus(position, levelType)
      }
    })
    if (msg.monopoly.multiLevelUpdate.moneyChange) {
      const moneyChange = msg.monopoly.multiLevelUpdate.moneyChange!
      const playerUid = moneyChange.playerUid!
      const money = moneyChange.money!
      if (playerUid != null && money != null) {
        monopolyStore.changePlayerMoney(playerUid, money)
        useGameStore.getState().setPlayerMoney(playerUid, money)
      }
    }
  }

  if (msg.monopoly?.specialCardResponse) {
    console.log('[SpecialCard] Response received:', msg.monopoly.specialCardResponse);

    const cardId = msg.monopoly.specialCardResponse.cardId;
    // playerId comes from positionUpdate which is sent in the same message
    const specialCardPlayerId = msg.monopoly?.positionUpdate?.playerUid;

    console.log('[SpecialCard] cardId:', cardId, 'playerId:', specialCardPlayerId);

    if (cardId) {
      // Theme-agnostic: infer from cardId prefix (e.g. "ancient-t1" -> "ancient"). Future themes work without code changes.
      const theme = themeFromCardId(cardId) || getThemeId()
      const card = getCardById(cardId, theme)
      console.log('[SpecialCard] Found card:', card)
      const title = card.Title || msg.monopoly.specialCardResponse?.title || ''
      // card.Description comes from the local deck lookup. Fall back to the backend-sent title
      // so the popup is never silently suppressed when the description is unexpectedly empty.
      const description = card.Description || title
      monopolyStore.setSpecialCardDetails({
        title,
        description,
      })
    }

    const specialPosition = msg.monopoly.specialCardResponse.position;
    console.log('[SpecialCard] Calling specialCardEngine with cardId:', cardId, 'playerId:', specialCardPlayerId, 'position:', specialPosition);

    if (specialPosition) {
      specialCardEngine(cardId!, specialCardPlayerId!, specialPosition);
      // Ensure buy/auction shows when moved to a property (e.g. Advance to Random City); backend also sends CurrentStage=ROLLED
      if (!msg.monopoly?.currentStage) {
        monopolyStore.setCurrentStage('ROLLED')
      }
    } else {
      specialCardEngine(cardId!, specialCardPlayerId!);
    }
  }
}

function PositionUpdate(playerId: string, position: number) {
  try {
    const currentPos = monopolyStore.getPlayer(playerId)?.position ?? 0
    const theme = getThemeId()
    const path = getPositionPath(currentPos, position, theme)
    monopolyStore.setTokenMovePath(path.length > 1 ? { playerId, path } : null)
  } catch {
    monopolyStore.setTokenMovePath(null)
  }
  monopolyStore.changePlayerPosition(playerId, position)
}

function MoneyUpdate(playerId: string, money: number) {
  monopolyStore.changePlayerMoney(playerId, money)
  useGameStore.getState().setPlayerMoney(playerId, money)
}

function BuyProperty(playerId: string, position: number) {
  console.log(`[BuyProperty] Triggered for player ${playerId} at position ${position}`)

  // 1. Update Monopoly Store (Logic & Animation)
  monopolyStore.addPropertiesToPlayer(playerId, [position])
  monopolyStore.updatePositionStatus(position, 0)  // 0 = owned base (no buildings)

  // 2. Sync with Game Store
  useGameStore.getState().addPropertyToPlayer(playerId, position)

  // 3. Trigger Animation
  monopolyStore.setRecentlyPurchasedPosition(position)

  // Clear after animation completes
  setTimeout(() => {
    monopolyStore.setRecentlyPurchasedPosition(null)
  }, 700)
}

//SENDERS

function MonopolyPositionUpdateSender(playerId: string, position: number) {
  const msg = message.Message.create({
    monopoly: {
      positionUpdate: {
        playerUid: playerId,
        position: position,
      },
    },
  })

  SocketSender(msg)
}

function BuySender(playerId: string) {
  const msg = message.Message.create({
    monopoly: {
      actionType: 'BUY_REQUEST',
      buy: {
        playerUid: playerId,
      },
    },
  })

  SocketSender(msg)
}

function DiceSender(playerId: string, dices: [number, number]) {
  const msg = message.Message.create({
    monopoly: {
      actionType: "DICE_REQUEST",
      currentPlayer: playerId,
      dicePair: {
        dice1: dices[0],
        dice2: dices[1],
      },
    }
  })
  return SocketSender(msg)
}

function EndTurnSender() {
  const msg = message.Message.create({
    monopoly: {
      actionType: "END_TURN_REQUEST",
    },
  })
  SocketSender(msg)
}

function AuctionInit() {
  const msg = message.Message.create({
    monopoly: {
      actionType: "AUCTION_INIT_REQUEST",
    }
  })

  SocketSender(msg);
}

function BankruptcySender() {
  const msg = message.Message.create({
    monopoly: {
      actionType: "BANKRUPTCY_REQUEST",
    }
  })
  SocketSender(msg);
}

function OutOfJailSender() {
  const msg = message.Message.create({
    monopoly: {
      actionType: "OUT_OF_JAIL_REQUEST",
    }
  })
  SocketSender(msg);
}

function OutOfJailPaySender() {
  const msg = message.Message.create({
    monopoly: {
      actionType: "OUT_OF_JAIL_PAY_REQUEST",
    }
  })
  SocketSender(msg);
}


function MonopolyEndGameRequest() {
  const msg = message.Message.create({
    monopoly: {
      actionType: "END_GAME_REQUEST",
    },
  })
  SocketSender(msg)
}

export { MonopolyMaster, MonopolyPositionUpdateSender, DiceSender, BuySender, EndTurnSender, AuctionInit, BankruptcySender, OutOfJailSender, OutOfJailPaySender, MonopolyEndGameRequest }

