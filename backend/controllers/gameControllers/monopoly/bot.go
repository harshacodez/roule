package monopoly

import (
	"context"
	"fmt"
	"log"
	"roule/config"
	"roule/controllers/gameControllers/monopoly/heuristics"
	"roule/data"
	"roule/helpers"
	"roule/hub"
	pb "roule/proto"
	"roule/recovery"
	"time"

	"github.com/gofiber/websocket/v2"
	"github.com/thoas/go-funk"
)

func MonopolyBotBrain(gameId string, currentPlayer string) error {

	ctx := context.Background()

	redisClient := config.GetRedisClient()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("Could not get game %s: %v", gameId, err)
		return nil
	}

	h := hub.GetHub()

	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		log.Printf("Could not unmarshal game %s: %v", gameId, err)
		return nil
	}

	if gameInfo.CurrentPlayer == nil || *gameInfo.CurrentPlayer != currentPlayer {
		log.Printf("Bot %s: stale goroutine, current player is now %v — bailing", currentPlayer, gameInfo.CurrentPlayer)
		return nil
	}

	var playerInfo *pb.Player

	for _, player := range gameInfo.Players {
		if player.Uid == currentPlayer {
			if !player.IsBot {
				log.Printf("Player %s is not a bot", currentPlayer)
				return nil
			} else {
				playerInfo = player
			}
			break
		}
	}

	if playerInfo == nil {
		log.Printf("Bot %s: player info not found", currentPlayer)
		return nil
	}

	currentPosition := playerInfo.Position
	gameTheme := gameInfo.MonopolyBoardTheme
	startMoney := gameInfo.Money
	cardDetails := data.GetCardDetails(int(currentPosition), gameTheme)
	cardPrice := cardDetails.Price
	isDouble := gameInfo.DicePair != nil && gameInfo.DicePair.Dice1 == gameInfo.DicePair.Dice2

	isBuyable := cardDetails.Icon != "corner" && cardDetails.Icon != "special" && cardDetails.Icon != "" && cardPrice > 0

	if isBuyable && !boughtCheck(gameInfo.Players, currentPosition) {
		totalPropertiesOwned := len(playerInfo.Owns)

		var opponentCompletionRatio []float64

		for _, player := range gameInfo.Players {
			if player.Uid != currentPlayer {
				opponentCompletionRatio = append(opponentCompletionRatio, data.GetCompletionRatio(gameTheme, player, gameInfo.Players, int(player.Position)))
			}
		}

		maxOpponentCompletionRatio := funk.MaxFloat64(opponentCompletionRatio)

		shouldBuy := heuristics.ShouldBuy(float64(cardPrice),
			float64(*playerInfo.Money),
			float64(*startMoney),
			data.GetCompletionRatio(gameTheme, playerInfo, gameInfo.Players, int(currentPosition)),
			maxOpponentCompletionRatio,
			totalPropertiesOwned,
		)

		if shouldBuy {
			buyLevel := int32(0)

			playerInfo.Owns = append(playerInfo.Owns, currentPosition)
			*playerInfo.Money -= int32(cardPrice)
			gameInfo.PositionStatus = append(gameInfo.PositionStatus, &pb.PositionStatus{
				Position: &currentPosition,
				Level:    &buyLevel,
			})

			raw, err := helpers.MarshalProto(&gameInfo)
			if err != nil {
				log.Printf("Could not marshal game %s: %v", gameId, err)
				return nil
			}
			redisClient.Set(ctx, gameId, string(raw), 4*time.Hour)

			if helpers.MoneyTraceEnabled() {
				pos := currentPosition
				cardPrice32 := int32(cardPrice)
				cardPriceNeg := -cardPrice32 // match frontend: negative amount for outflow
				helpers.LogMoneyTransaction(gameId, "BUY_PROPERTY", &gameInfo, &helpers.MoneyTraceLogParams{
					Amount:        &cardPriceNeg,
					FromUid:       currentPlayer,
					ToUid:         "",
					PropertyIndex: &pos,
					PropertyName:  cardDetails.Name,
					Details:       "player bought property",
				})
			}

			msg := &pb.Message{
				Payload: &pb.Message_Monopoly{
					Monopoly: &pb.Monopoly{
						ActionType: "BUY_RESPONSE",
						Buy: &pb.Buy{
							PlayerUid: currentPlayer,
							Position:  currentPosition,
						},
					},
				},
			}
			MonopolyBroadcast(gameId, msg, h, "", "")
		}
	}

	//Check sets and build houses

	completeSets := CompletedSets(playerInfo, gameInfo.Players, gameTheme)

	if len(completeSets) > 0 {
		//House building logic
		var setData []heuristics.SetData

		for _, set := range completeSets {
			highestPrice := data.GetHighestPrice(gameTheme, set)
			setData = append(setData,
				heuristics.SetData{
					Name:       set,
					BuildPrice: float64(CalculateUpgradePrice(float64(highestPrice))),
					Properties: GetPositionLevelsBySet(set, gameInfo.PositionStatus, gameTheme),
				},
			)
		}

		userMoney := float64(*playerInfo.Money)
		noOfSets := len(completeSets)
		propertiesOwned := len(playerInfo.Owns)

		rentFn := func(price float64, level int) float64 {
			return float64(CalculateRent(price, level))
		}
		buildDemolishData := heuristics.ShouldBuildOrDemolish(setData, float64(*startMoney), userMoney, noOfSets, propertiesOwned, gameInfo.GetEvenBuild(), rentFn)

		var multiLevelUpdate []*pb.Level
		moneyDelta := buildDemolishData.MoneyDelta

		for _, update := range buildDemolishData.Updates {
			for _, posnStatus := range gameInfo.PositionStatus {
				if *posnStatus.Position == int32(update.Position) {
					*posnStatus.Level = int32(update.Level)
					multiLevelUpdate = append(multiLevelUpdate, &pb.Level{
						Position:  int32(update.Position),
						LevelType: fmt.Sprintf("%d", update.Level),
					})
					break
				}
			}
		}
		*playerInfo.Money += int32(moneyDelta)

		raw, err := helpers.MarshalProto(&gameInfo)

		if err != nil {
			log.Printf("Could not marshal game %s: %v", gameId, err)
			return nil
		}
		redisClient.Set(ctx, gameId, string(raw), 4*time.Hour)

		msg := &pb.Message{
			Payload: &pb.Message_Monopoly{
				Monopoly: &pb.Monopoly{
					ActionType: "MULTI_LEVEL_UPDATE",
					MultiLevelUpdate: &pb.MultiLevelUpdate{
						LevelUpdates: multiLevelUpdate,
						MoneyChange: &pb.MoneyChange{
							PlayerUid: currentPlayer,
							Money:     *playerInfo.Money,
						},
					},
				},
			},
		}
		MonopolyBroadcast(gameId, msg, h, "", "")
	}

	//TRADE HANDLING
	var botProps []heuristics.TradeContextAsset
	var opponentProps [][]heuristics.TradeContextAsset
	var opponentsMoney []float64
	for _, prop := range playerInfo.Owns {
		cardDetails := data.GetCardDetails(int(prop), gameTheme)
		setPositions := data.GetPositionIdsBySet(cardDetails.Icon, gameTheme)

		ownedInSet := 0
		for _, p := range playerInfo.Owns {
			if funk.Contains(setPositions, int32(p)) {
				ownedInSet++
			}
		}

		botProps = append(botProps, heuristics.TradeContextAsset{
			Position:   int(prop),
			SetName:    cardDetails.Icon,
			Price:      float64(cardDetails.Price),
			SetSize:    len(setPositions),
			OwnedInSet: ownedInSet,
		})
	}

	for _, player := range gameInfo.Players {
		if player.Uid != currentPlayer {
			var opponentSetProps []heuristics.TradeContextAsset
			for _, prop := range player.Owns {
				cardDetails := data.GetCardDetails(int(prop), gameTheme)
				setPositions := data.GetPositionIdsBySet(cardDetails.Icon, gameTheme)

				ownedInSet := 0
				for _, p := range player.Owns {
					if funk.Contains(setPositions, int32(p)) {
						ownedInSet++
					}
				}

				opponentSetProps = append(opponentSetProps, heuristics.TradeContextAsset{
					Position:   int(prop),
					SetName:    cardDetails.Icon,
					Price:      float64(cardDetails.Price),
					SetSize:    len(setPositions),
					OwnedInSet: ownedInSet,
				})
			}
			opponentProps = append(opponentProps, opponentSetProps)
		}
	}

	for _, player := range gameInfo.Players {
		if player.Uid != currentPlayer {
			opponentsMoney = append(opponentsMoney, float64(*player.Money))
		}
	}

	shouldTrade := heuristics.ShouldTrade(float64(*playerInfo.Money), botProps, opponentsMoney, opponentProps, float64(*startMoney))

	log.Printf("[Bot trade] game=%s bot=%s shouldTrade=%v (botProps=%d opponents=%d)", gameId, currentPlayer, shouldTrade, len(botProps), len(opponentProps))

	if shouldTrade {

		// 1. Build the Bot's inventory (payerProps)
		var payerProps []heuristics.TradeInfo
		var botVisitedSets []string

		for _, prop := range playerInfo.Owns {
			setName := data.GetSetNameByPosition(int(prop), gameTheme)
			if !funk.Contains(botVisitedSets, setName) {
				botVisitedSets = append(botVisitedSets, setName)
			}
		}

		for _, setName := range botVisitedSets {
			var setTradeInfo heuristics.TradeInfo
			setPositions := data.GetPositionIdsBySet(setName, gameTheme)
			for _, posn := range setPositions {
				if funk.Contains(playerInfo.Owns, posn) {
					cardDetails := data.GetCardDetails(int(posn), gameTheme)
					setTradeInfo.Set.Properties = append(setTradeInfo.Set.Properties, heuristics.Property{
						Name:     cardDetails.Name,
						Price:    float64(cardDetails.Price),
						Position: int(posn),
						Subtype:  data.EffectiveSubtype(cardDetails),
					})
				}
			}
			setTradeInfo.Set.SetName = setName
			setTradeInfo.Set.SetSize = len(setPositions)
			if len(setTradeInfo.Set.Properties) > 0 {
				payerProps = append(payerProps, setTradeInfo)
			}
		}

		// 2. Build the Opponents' inventories (receiverProps)
		var receiverProps [][]heuristics.TradeInfo
		var receiversMoney []float64

		for _, player := range gameInfo.Players {
			if player.Uid != currentPlayer {

				var oppTradeInfo []heuristics.TradeInfo
				var oppVisitedSets []string

				// Find exactly what THIS opponent owns
				for _, prop := range player.Owns {
					setName := data.GetSetNameByPosition(int(prop), gameTheme)
					if !funk.Contains(oppVisitedSets, setName) {
						oppVisitedSets = append(oppVisitedSets, setName)
					}
				}

				// Build their sets independently
				for _, setName := range oppVisitedSets {
					var setTradeInfo heuristics.TradeInfo
					setPositions := data.GetPositionIdsBySet(setName, gameTheme)
					for _, posn := range setPositions {
						if funk.Contains(player.Owns, posn) {
							cardDetails := data.GetCardDetails(int(posn), gameTheme)
							setTradeInfo.Set.Properties = append(setTradeInfo.Set.Properties, heuristics.Property{
								Name:     cardDetails.Name,
								Price:    float64(cardDetails.Price),
								Position: int(posn),
								Subtype:  data.EffectiveSubtype(cardDetails),
							})
						}
					}
					setTradeInfo.Set.SetName = setName
					setTradeInfo.Set.SetSize = len(setPositions)
					if len(setTradeInfo.Set.Properties) > 0 {
						oppTradeInfo = append(oppTradeInfo, setTradeInfo)
					}
				}

				receiverProps = append(receiverProps, oppTradeInfo)
				receiversMoney = append(receiversMoney, float64(*player.Money))
			}
		}

		// 3. Now run the AI with accurate, independent inventories
		rejectionHistory := rejectedTradesToRejectionHistory(gameInfo.GetRejectedTrades(), gameInfo.MonopolyBoardTheme)
		bestTrade := heuristics.BestTrade(payerProps, receiverProps, float64(*playerInfo.Money), receiversMoney, float64(*startMoney), nil, rejectionHistory)

		if bestTrade != nil {
			receiveProps := bestTrade.ReceiveProperties
			receiverUid := getPropertyOwner(gameInfo.Players, int32(receiveProps[0].Position))

			var trade pb.Trade

			trade.Payer = currentPlayer
			trade.Receiver = receiverUid
			payerMoney := int32(bestTrade.OfferMoney)
			trade.PayerMoney = &payerMoney
			receiverMoney := int32(bestTrade.RequestMoney)
			trade.ReceiverMoney = &receiverMoney

			var receiverProps []int32

			for _, prop := range bestTrade.ReceiveProperties {
				receiverProps = append(receiverProps, int32(prop.Position))
			}

			trade.ReceiverOwns = receiverProps

			var payerProps []int32

			for _, prop := range bestTrade.GiveProperties {
				payerProps = append(payerProps, int32(prop.Position))
			}

			trade.PayerOwns = payerProps

			// Skip creating if an equivalent trade is already pending (same payer, receiver, properties, money).
			if !pendingTradeMatchesAny(gameInfo.Trades, trade.Payer, trade.Receiver, trade.PayerOwns, trade.ReceiverOwns, *trade.PayerMoney, *trade.ReceiverMoney) {

				trade.TradeType = "standard"
				trade.TradeId, err = helpers.RandomAlphaNum(5)
				if err != nil {
					log.Printf("Bot trade: could not generate trade id: %v", err)
					return nil
				}

				gameInfo.Trades = append(gameInfo.Trades, &trade)
				raw, err := helpers.MarshalProto(&gameInfo)
				if err != nil {
					log.Printf("Could not marshal game %s: %v", gameId, err)
					return nil
				}
				redisClient.Set(ctx, gameId, string(raw), 4*time.Hour)

				msg := &pb.Message{
					Payload: &pb.Message_Monopoly{
						Monopoly: &pb.Monopoly{
							ActionType: "TRADE_CREATE_RESPONSE",
							Trade:      &trade,
						},
					},
				}
				MonopolyBroadcast(gameId, msg, h, "", "")

				// If the receiver is a bot, trigger bot acceptance after a short delay (same as human-created trades).
				var receiverIsBot bool
				for _, p := range gameInfo.Players {
					if p.Uid == receiverUid {
						receiverIsBot = p.IsBot
						break
					}
				}
				if receiverIsBot {
					tradeIdToSend := trade.TradeId
					gameIdToSend := gameId
					time.AfterFunc(5*time.Second, func() {
						defer recovery.RecoverPanicWithLabel("ExecuteBotTradeResponse")()
						ExecuteBotTradeResponse(gameIdToSend, tradeIdToSend)
					})
				}
			} // end if !pendingTradeMatchesAny
		} else {
			log.Printf("[Bot trade] game=%s bot=%s ShouldTrade was true but BestTrade returned nil — no deal found", gameId, currentPlayer)
		}

	}

	//BANKRUPTCY HANDLING

	if *playerInfo.Money < 0 {
		// Check high-level bankruptcy status based on net worth and opponent strength.
		botMoney := float64(*playerInfo.Money)
		var botProps []heuristics.BankruptAsset

		var opponentsMoney []float64

		botProps = BankruptAssetFormatter(playerInfo, gameTheme)
		var opponentProps [][]heuristics.BankruptAsset

		for _, player := range gameInfo.Players {
			if player.Uid != currentPlayer {
				opponentProps = append(opponentProps, BankruptAssetFormatter(player, gameTheme))
			}
		}

		for _, player := range gameInfo.Players {
			if player.Uid != currentPlayer {
				opponentsMoney = append(opponentsMoney, float64(*player.Money))
			}
		}

		shouldBankruptResult := heuristics.ShouldBankrupt(botMoney, botProps, opponentsMoney, opponentProps, float64(*startMoney))
		if shouldBankruptResult {
			// Hard bankruptcy: player is doomed even considering full liquidation.
			ApplyBankruptcy(ctx, redisClient, gameId, &gameInfo, currentPlayer, nil)
			return nil
		}

		// At this point the bot is in debt, but ShouldBankrupt says it's theoretically salvageable.
		// Use SurvivalSell to raise money by mortgaging and/or demolishing in a principled way.

		theme := gameInfo.MonopolyBoardTheme
		if theme == "" {
			theme = "default"
		}

		// Build a quick lookup of live levels for all positions.
		statusMap := make(map[int]int)
		for _, ps := range gameInfo.PositionStatus {
			if ps.Position == nil {
				continue
			}
			level := 0
			if ps.Level != nil {
				level = int(*ps.Level)
			}
			statusMap[int(*ps.Position)] = level
		}

		// Reuse BankruptAsset data to construct SurvivalSell input.
		setIdByName := make(map[string]int)
		nextSetId := 1

		var ownedProps []heuristics.PropertyStaticInfo
		for _, asset := range botProps {
			setID, ok := setIdByName[asset.SetName]
			if !ok {
				setID = nextSetId
				setIdByName[asset.SetName] = setID
				nextSetId++
			}
			ownedProps = append(ownedProps, heuristics.PropertyStaticInfo{
				Position:    asset.Position,
				Price:       asset.Price,
				SetID:       setID,
				IsStrategic: asset.IsStrategic,
			})
		}

		// Helper to compute build price for a position under the current theme.
		buildPriceFn := func(position int, boardTheme string) float64 {
			card := data.GetCardDetails(position, boardTheme)
			highestPrice := data.GetHighestPrice(boardTheme, card.Icon)
			return float64(CalculateUpgradePrice(float64(highestPrice)))
		}

		// Target is to get back to at least zero cash from the current negative value.
		sellResult := heuristics.SurvivalSell(
			0,                      // targetAmount (break-even)
			botMoney,               // current cash (negative = debt)
			ownedProps,             // static property info
			statusMap,              // current levels
			theme,                  // board theme
			buildPriceFn,           // house/hotel build cost
			gameInfo.GetMortgage(), // whether mortgaging is enabled in this game
		)

		// If SurvivalSell concludes that even full liquidation can't save us, surrender.
		if sellResult.ShouldBankrupt {
			ApplyBankruptcy(ctx, redisClient, gameId, &gameInfo, currentPlayer, nil)
			return nil
		}

		// Apply demolition instructions (house/hotel sales).
		for _, instr := range sellResult.DemolishInstructions {
			pos := int32(instr.Position)

			// Find and update the level for this position.
			for _, ps := range gameInfo.PositionStatus {
				if ps.Position != nil && *ps.Position == pos {
					newLevel := int32(instr.NewLevel)
					ps.Level = &newLevel
					break
				}
			}

			// Compute refund for selling one level at this position.
			card := data.GetCardDetails(int(pos), theme)
			highestPrice := data.GetHighestPrice(theme, card.Icon)
			buildCost := CalculateUpgradePrice(float64(highestPrice))
			refund := int32(buildCost) / 2

			if playerInfo.Money != nil {
				*playerInfo.Money += refund
			}

			if helpers.MoneyTraceEnabled() {
				refundCopy := refund
				helpers.LogMoneyTransaction(gameId, "DEMOLISH", &gameInfo, &helpers.MoneyTraceLogParams{
					Amount:        &refundCopy,
					ToUid:         currentPlayer,
					PropertyIndex: &pos,
					PropertyName:  card.Name,
					Details:       "bot demolish house/hotel refund",
				})
			}

			// Broadcast DEMOLISH_RESPONSE so clients update UI.
			if playerInfo.Money != nil {
				msg := &pb.Message{
					Payload: &pb.Message_Monopoly{
						Monopoly: &pb.Monopoly{
							ActionType: "DEMOLISH_RESPONSE",
							Level: &pb.Level{
								Position:  pos,
								LevelType: fmt.Sprintf("%d", instr.NewLevel),
							},
							MoneyUpdate: &pb.MoneyUpdate{
								PlayerUid: currentPlayer,
								Money:     playerInfo.Money,
							},
						},
					},
				}
				MonopolyBroadcast(gameId, msg, h, "", "")
			}
		}

		// Apply mortgages, if enabled.
		if gameInfo.GetMortgage() {
			for _, position := range sellResult.MortgagePositions {
				pos := int32(position)

				// Update level to mortgaged (-1) in position status.
				for _, ps := range gameInfo.PositionStatus {
					if ps.Position != nil && *ps.Position == pos {
						level := int32(-1)
						ps.Level = &level
						break
					}
				}

				card := data.GetCardDetails(int(pos), theme)
				halfPrice := int32(card.Price / 2)

				if playerInfo.Money != nil {
					*playerInfo.Money += halfPrice
				}

				if helpers.MoneyTraceEnabled() {
					halfCopy := halfPrice
					helpers.LogMoneyTransaction(gameId, "MORTGAGE", &gameInfo, &helpers.MoneyTraceLogParams{
						Amount:        &halfCopy,
						ToUid:         currentPlayer,
						PropertyIndex: &pos,
						PropertyName:  card.Name,
						Details:       "bot mortgage property for survival",
					})
				}

				// Broadcast MORTGAGE_RESPONSE so clients update UI and money.
				if playerInfo.Money != nil {
					msg := &pb.Message{
						Payload: &pb.Message_Monopoly{
							Monopoly: &pb.Monopoly{
								ActionType: "MORTGAGE_RESPONSE",
								Level: &pb.Level{
									Position: pos,
								},
								MoneyUpdate: &pb.MoneyUpdate{
									PlayerUid: currentPlayer,
									Money:     playerInfo.Money,
								},
							},
						},
					}
					MonopolyBroadcast(gameId, msg, h, "", "")
				}
			}
		}

		// Persist updated game state after survival actions.
		raw, err := helpers.MarshalProto(&gameInfo)
		if err != nil {
			log.Printf("Could not marshal game %s after survival sell: %v", gameId, err)
			return nil
		}
		redisClient.Set(ctx, gameId, string(raw), 4*time.Hour)

		// Final safety check: if we are still in debt after liquidation, surrender.
		if playerInfo.Money == nil || *playerInfo.Money < 0 {
			ApplyBankruptcy(ctx, redisClient, gameId, &gameInfo, currentPlayer, nil)
			return nil
		}

		// End turn after surviving (BankruptcyHandler already advances turn when we bankrupt).
		go func() {
			defer recovery.RecoverPanicWithLabel("MonopolyBotSurvivalEndTurn")()
			time.Sleep(500 * time.Millisecond)
			msg := &pb.Message{
				Payload: &pb.Message_Monopoly{
					Monopoly: &pb.Monopoly{
						ActionType: "END_TURN_REQUEST",
					},
				},
			}
			_ = MonopolyEndTurnByGameId(ctx, redisClient, gameId, msg, false)
		}()
		return nil
	}

	// On every bot turn: process any pending trades where this bot is the receiver.
	// This ensures we don't rely only on the 5s delayed callback from trade creation.
	var pendingTradeIds []string
	for _, t := range gameInfo.Trades {
		if t.Receiver == currentPlayer {
			pendingTradeIds = append(pendingTradeIds, t.TradeId)
		}
	}
	if len(pendingTradeIds) > 0 {
		gameIdCopy := gameId
		idsCopy := make([]string, len(pendingTradeIds))
		copy(idsCopy, pendingTradeIds)
		time.AfterFunc(0, func() {
			defer recovery.RecoverPanicWithLabel("BotPendingTrades")()
			for _, tid := range idsCopy {
				ExecuteBotTradeResponse(gameIdCopy, tid)
				time.Sleep(200 * time.Millisecond)
			}
		})
	}

	go func() {
		defer recovery.RecoverPanicWithLabel("MonopolyBot")()
		inJail := funk.Contains(gameInfo.JailedPlayers, currentPlayer)
		if inJail || !isDouble {
			if !inJail {
				time.Sleep(1 * time.Second)
			}
			msg := &pb.Message{
				Payload: &pb.Message_Monopoly{
					Monopoly: &pb.Monopoly{
						ActionType: "END_TURN_REQUEST",
					},
				},
			}
			MonopolyEndTurnByGameId(ctx, redisClient, gameId, msg, false)
		} else {
			// Rolled a double and not in jail: bot gets an extra roll. Schedule it after a short delay.
			time.Sleep(1 * time.Second)
			ScheduleMonopolyBotRoll(gameId)
		}
	}()

	return nil
}

// ExecuteBotTradeResponse loads the game, finds the trade, treats the receiver as the bot,
// evaluates accept/reject, applies the trade if accepted, saves state, and broadcasts.
// Used when a human creates a trade for a bot (via HandleBotTrade) or when a bot creates a trade for another bot.
func ExecuteBotTradeResponse(gameId string, tradeId string) {
	redisClient := config.GetRedisClient()
	ctx := context.Background()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("ExecuteBotTradeResponse: could not lock game %s: %v", gameId, err)
		return
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("ExecuteBotTradeResponse: could not get game %s: %v", gameId, err)
		return
	}

	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		log.Printf("ExecuteBotTradeResponse: unmarshal game %s: %v", gameId, err)
		return
	}

	var trade *pb.Trade
	tradeIndex := -1
	for i, td := range gameInfo.Trades {
		if td.TradeId == tradeId {
			trade = td
			tradeIndex = i
			break
		}
	}

	if trade == nil {
		log.Printf("ExecuteBotTradeResponse: trade %s not found in game %s", tradeId, gameId)
		return
	}

	gameTheme := gameInfo.MonopolyBoardTheme

	// Receiver is the bot who must respond; payer is the counterparty.
	var botPlayer *pb.Player
	var opponentPlayer *pb.Player

	for _, p := range gameInfo.Players {
		switch p.Uid {
		case trade.Receiver:
			botPlayer = p
		case trade.Payer:
			opponentPlayer = p
		}
	}

	if botPlayer == nil || opponentPlayer == nil {
		log.Printf("ExecuteBotTradeResponse: could not find players for trade %s", tradeId)
		return
	}

	formatInventory := func(player *pb.Player) []heuristics.TradeInfo {
		var tradeProps []heuristics.TradeInfo
		var visitedSets []string

		for _, pos := range player.Owns {
			setName := data.GetSetNameByPosition(int(pos), gameTheme)
			if !funk.ContainsString(visitedSets, setName) {
				visitedSets = append(visitedSets, setName)
			}
		}

		for _, setName := range visitedSets {
			var setTradeInfo heuristics.TradeInfo
			setPositions := data.GetPositionIdsBySet(setName, gameTheme)

			var props []heuristics.Property
			for _, posn := range setPositions {
				if funk.ContainsInt32(player.Owns, posn) {
					cardDetails := data.GetCardDetails(int(posn), gameTheme)
					props = append(props, heuristics.Property{
						Name:     cardDetails.Name,
						Price:    float64(cardDetails.Price),
						Position: int(posn),
						Subtype:  data.EffectiveSubtype(cardDetails),
					})
				}
			}

			setTradeInfo.Set = heuristics.SetDetails{
				SetName:    setName,
				SetSize:    len(setPositions),
				Properties: props,
			}
			if len(props) > 0 {
				tradeProps = append(tradeProps, setTradeInfo)
			}
		}
		return tradeProps
	}

	botTradeProps := formatInventory(botPlayer)
	oppTradeProps := formatInventory(opponentPlayer)

	var giveProps []heuristics.Property
	for _, pos := range trade.PayerOwns {
		card := data.GetCardDetails(int(pos), gameTheme)
		giveProps = append(giveProps, heuristics.Property{Name: card.Name, Price: float64(card.Price), Position: int(pos), Subtype: data.EffectiveSubtype(card)})
	}

	var receiveProps []heuristics.Property
	for _, pos := range trade.ReceiverOwns {
		card := data.GetCardDetails(int(pos), gameTheme)
		receiveProps = append(receiveProps, heuristics.Property{Name: card.Name, Price: float64(card.Price), Position: int(pos), Subtype: data.EffectiveSubtype(card)})
	}

	botReceivesCash := float64(trade.GetPayerMoney())
	botPaysCash := float64(trade.GetReceiverMoney())

	offer := heuristics.TradeOffer{
		GiveProperties:    giveProps,
		ReceiveProperties: receiveProps,
		OfferMoney:        botReceivesCash,
		RequestMoney:      botPaysCash,
	}

	result := heuristics.EvaluateTrade(
		botTradeProps,
		oppTradeProps,
		float64(botPlayer.GetMoney()),
		float64(opponentPlayer.GetMoney()),
		float64(gameInfo.GetMoney()),
		offer,
		rejectedTradesToRejectionHistory(gameInfo.GetRejectedTrades(), gameTheme),
	)

	// Hard guardrails: re-check that both parties still have the required money
	// and still own the properties being exchanged before we ever accept.
	if result.IsAccepted {
		tradePayerMoney := int32(0)
		if trade.PayerMoney != nil {
			tradePayerMoney = *trade.PayerMoney
		}
		tradeReceiverMoney := int32(0)
		if trade.ReceiverMoney != nil {
			tradeReceiverMoney = *trade.ReceiverMoney
		}

		opponentMoney := int32(0)
		if opponentPlayer.Money != nil {
			opponentMoney = *opponentPlayer.Money
		}
		botMoney := int32(0)
		if botPlayer.Money != nil {
			botMoney = *botPlayer.Money
		}

		// Payer (opponent) must still be able to pay tradePayerMoney
		if tradePayerMoney > 0 && tradePayerMoney > opponentMoney {
			log.Printf("ExecuteBotTradeResponse: rejecting trade %s — payer no longer has enough money", tradeId)
			result.IsAccepted = false
		}

		// Receiver (bot) must still be able to pay tradeReceiverMoney
		if result.IsAccepted && tradeReceiverMoney > 0 && tradeReceiverMoney > botMoney {
			log.Printf("ExecuteBotTradeResponse: rejecting trade %s — receiver no longer has enough money", tradeId)
			result.IsAccepted = false
		}

		// Payer must still own all properties they are giving
		if result.IsAccepted {
			for _, property := range trade.PayerOwns {
				if !funk.ContainsInt32(opponentPlayer.Owns, property) {
					log.Printf("ExecuteBotTradeResponse: rejecting trade %s — payer no longer owns property %d", tradeId, property)
					result.IsAccepted = false
					break
				}
			}
		}

		// Receiver must still own all properties they are giving
		if result.IsAccepted {
			for _, property := range trade.ReceiverOwns {
				if !funk.ContainsInt32(botPlayer.Owns, property) {
					log.Printf("ExecuteBotTradeResponse: rejecting trade %s — receiver no longer owns property %d", tradeId, property)
					result.IsAccepted = false
					break
				}
			}
		}
	}

	log.Printf("Bot %s Evaluated Trade %s: Accepted=%v | Reason: %s", botPlayer.Uid, tradeId, result.IsAccepted, result.Reason)

	actionType := "TRADE_REJECTION_RESPONSE"

	// Add to rejected on any reject (including when we counter with a negotiation) so we don't repeat the same offer.
	if !result.IsAccepted {
		appendRejectedTrade(&gameInfo, trade)
	}

	if result.IsAccepted {
		actionType = "TRADE_ACCEPTANCE_RESPONSE"

		botPlayer.Owns = funk.FilterInt32(botPlayer.Owns, func(val int32) bool {
			return !funk.ContainsInt32(trade.ReceiverOwns, val)
		})
		opponentPlayer.Owns = append(opponentPlayer.Owns, trade.ReceiverOwns...)

		opponentPlayer.Owns = funk.FilterInt32(opponentPlayer.Owns, func(val int32) bool {
			return !funk.ContainsInt32(trade.PayerOwns, val)
		})
		botPlayer.Owns = append(botPlayer.Owns, trade.PayerOwns...)

		payerMoney := trade.GetPayerMoney()
		receiverMoney := trade.GetReceiverMoney()
		deltaBot := payerMoney - receiverMoney
		deltaOpp := receiverMoney - payerMoney
		if botPlayer.Money == nil {
			botPlayer.Money = new(int32)
		}
		*botPlayer.Money += deltaBot
		if opponentPlayer.Money == nil {
			opponentPlayer.Money = new(int32)
		}
		*opponentPlayer.Money += deltaOpp
	}

	gameInfo.Trades = append(gameInfo.Trades[:tradeIndex], gameInfo.Trades[tradeIndex+1:]...)

	raw, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		log.Printf("ExecuteBotTradeResponse: marshal game %s: %v", gameId, err)
		return
	}
	redisClient.Set(ctx, gameId, string(raw), 4*time.Hour)

	h := hub.GetHub()
	var broadcastTrade *pb.Trade
	if actionType == "TRADE_ACCEPTANCE_RESPONSE" {
		broadcastTrade = &pb.Trade{
			TradeId:       trade.TradeId,
			TradeStatus:   "accepted",
			Payer:         trade.Payer,
			Receiver:      trade.Receiver,
			PayerOwns:     opponentPlayer.Owns,
			ReceiverOwns:  botPlayer.Owns,
			PayerMoney:    opponentPlayer.Money,
			ReceiverMoney: botPlayer.Money,
		}
	} else {
		broadcastTrade = trade
	}
	msg := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: actionType,
				Trade:      broadcastTrade,
			},
		},
	}
	MonopolyBroadcast(gameId, msg, h, "", "")

	// On rejection, if the payer (proposer) is a bot, trigger it to run BestTrade again with the rejected offer to escalate.
	if actionType == "TRADE_REJECTION_RESPONSE" && opponentPlayer.IsBot {
		tradeCopy := trade
		gameIdToSend := gameId
		time.AfterFunc(3*time.Second, func() {
			defer recovery.RecoverPanicWithLabel("ScheduleBotTradeCounterOffer")()
			ScheduleBotTradeCounterOffer(gameIdToSend, tradeCopy)
		})
	}

	// If the bot generated a negotiation counter-offer, schedule it as a new "negotiation" trade after a short delay.
	if !result.IsAccepted && result.Negotiation != nil {
		negotiation := *result.Negotiation
		botUid := botPlayer.Uid
		opponentUid := opponentPlayer.Uid
		gameIdToSend := gameId

		time.AfterFunc(3*time.Second, func() {
			defer recovery.RecoverPanicWithLabel("ScheduleBotNegotiationOffer")()
			ScheduleBotNegotiationOffer(gameIdToSend, botUid, opponentUid, &negotiation)
		})
	}
}

func HandleBotTrade(c *websocket.Conn, message *pb.Message, tradeId string) error {
	gameId := c.Params("id")
	ExecuteBotTradeResponse(gameId, tradeId)
	return nil
}

// rejectedTradesToRejectionHistory converts stored rejected trades (proto) to []*heuristics.TradeOffer for BestTrade/EvaluateTrade.
func rejectedTradesToRejectionHistory(rejectedTrades []*pb.Trade, gameTheme string) []*heuristics.TradeOffer {
	if len(rejectedTrades) == 0 {
		return nil
	}
	out := make([]*heuristics.TradeOffer, 0, len(rejectedTrades))
	for _, t := range rejectedTrades {
		if t == nil {
			continue
		}
		var giveProps []heuristics.Property
		for _, pos := range t.PayerOwns {
			card := data.GetCardDetails(int(pos), gameTheme)
			giveProps = append(giveProps, heuristics.Property{Name: card.Name, Price: float64(card.Price), Position: int(pos), Subtype: data.EffectiveSubtype(card)})
		}
		var receiveProps []heuristics.Property
		for _, pos := range t.ReceiverOwns {
			card := data.GetCardDetails(int(pos), gameTheme)
			receiveProps = append(receiveProps, heuristics.Property{Name: card.Name, Price: float64(card.Price), Position: int(pos), Subtype: data.EffectiveSubtype(card)})
		}
		pm := 0.0
		if t.PayerMoney != nil {
			pm = float64(*t.PayerMoney)
		}
		rm := 0.0
		if t.ReceiverMoney != nil {
			rm = float64(*t.ReceiverMoney)
		}
		out = append(out, &heuristics.TradeOffer{
			ReceiverIndex:     0,
			GiveProperties:    giveProps,
			ReceiveProperties: receiveProps,
			OfferMoney:        pm,
			RequestMoney:      rm,
		})
	}
	return out
}

// formatPlayerInventory returns a player's inventory as []heuristics.TradeInfo for BestTrade/EvaluateTrade.
func formatPlayerInventory(player *pb.Player, gameTheme string) []heuristics.TradeInfo {
	var tradeProps []heuristics.TradeInfo
	var visitedSets []string

	for _, pos := range player.Owns {
		setName := data.GetSetNameByPosition(int(pos), gameTheme)
		if !funk.Contains(visitedSets, setName) {
			visitedSets = append(visitedSets, setName)
		}
	}

	for _, setName := range visitedSets {
		var setTradeInfo heuristics.TradeInfo
		setPositions := data.GetPositionIdsBySet(setName, gameTheme)

		var props []heuristics.Property
		for _, posn := range setPositions {
			if funk.Contains(player.Owns, posn) {
				cardDetails := data.GetCardDetails(int(posn), gameTheme)
				props = append(props, heuristics.Property{
					Name:     cardDetails.Name,
					Price:    float64(cardDetails.Price),
					Position: int(posn),
					Subtype:  data.EffectiveSubtype(cardDetails),
				})
			}
		}

		setTradeInfo.Set = heuristics.SetDetails{
			SetName:    setName,
			SetSize:    len(setPositions),
			Properties: props,
		}
		if len(props) > 0 {
			tradeProps = append(tradeProps, setTradeInfo)
		}
	}
	return tradeProps
}

// pendingTradeMatchesAny returns true if an existing pending trade has the same payer, receiver, money, and property sets.
func pendingTradeMatchesAny(trades []*pb.Trade, payer, receiver string, payerOwns, receiverOwns []int32, payerMoney, receiverMoney int32) bool {
	for _, t := range trades {
		if t.Payer != payer || t.Receiver != receiver {
			continue
		}
		tPayerMoney := int32(0)
		if t.PayerMoney != nil {
			tPayerMoney = *t.PayerMoney
		}
		tReceiverMoney := int32(0)
		if t.ReceiverMoney != nil {
			tReceiverMoney = *t.ReceiverMoney
		}
		if tPayerMoney != payerMoney || tReceiverMoney != receiverMoney {
			continue
		}
		if !int32SlicesEqualSet(t.PayerOwns, payerOwns) || !int32SlicesEqualSet(t.ReceiverOwns, receiverOwns) {
			continue
		}
		return true
	}
	return false
}

func int32SlicesEqualSet(a, b []int32) bool {
	if len(a) != len(b) {
		return false
	}
	for _, x := range a {
		if !funk.Contains(b, x) {
			return false
		}
	}
	return true
}

// ScheduleBotTradeCounterOffer runs after a rejected trade: the payer bot runs BestTrade again
// with the rejected offer so it can escalate (e.g. offer more cash) and create a new trade.
func ScheduleBotTradeCounterOffer(gameId string, rejectedTradeProto *pb.Trade) {
	defer recovery.RecoverPanicWithLabel("ScheduleBotTradeCounterOffer")()

	redisClient := config.GetRedisClient()
	ctx := context.Background()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("ScheduleBotTradeCounterOffer: could not lock game %s: %v", gameId, err)
		return
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("ScheduleBotTradeCounterOffer: could not get game %s: %v", gameId, err)
		return
	}

	var gameInfo pb.GameInfo
	if err = helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("ScheduleBotTradeCounterOffer: unmarshal game %s: %v", gameId, err)
		return
	}

	var payer, receiver *pb.Player
	for _, p := range gameInfo.Players {
		if p.Uid == rejectedTradeProto.Payer {
			payer = p
		}
		if p.Uid == rejectedTradeProto.Receiver {
			receiver = p
		}
	}
	if payer == nil || receiver == nil {
		log.Printf("ScheduleBotTradeCounterOffer: payer or receiver not found for game %s", gameId)
		return
	}
	if !payer.IsBot {
		return // only the proposing bot runs counter-offer
	}

	gameTheme := gameInfo.MonopolyBoardTheme
	startMoney := gameInfo.GetMoney()
	if startMoney < 1 {
		startMoney = 1500
	}

	payerProps := formatPlayerInventory(payer, gameTheme)
	receiverProps := [][]heuristics.TradeInfo{formatPlayerInventory(receiver, gameTheme)}
	receiversMoney := []float64{float64(*receiver.Money)}

	// Build the rejected offer so BestTrade can escalate (e.g. +25% premium)
	payerMoneyFloat := 0.0
	if rejectedTradeProto.PayerMoney != nil {
		payerMoneyFloat = float64(*rejectedTradeProto.PayerMoney)
	}
	receiverMoneyFloat := 0.0
	if rejectedTradeProto.ReceiverMoney != nil {
		receiverMoneyFloat = float64(*rejectedTradeProto.ReceiverMoney)
	}
	var giveProps []heuristics.Property
	for _, pos := range rejectedTradeProto.PayerOwns {
		card := data.GetCardDetails(int(pos), gameTheme)
		giveProps = append(giveProps, heuristics.Property{Name: card.Name, Price: float64(card.Price), Position: int(pos), Subtype: data.EffectiveSubtype(card)})
	}
	var receiveProps []heuristics.Property
	for _, pos := range rejectedTradeProto.ReceiverOwns {
		card := data.GetCardDetails(int(pos), gameTheme)
		receiveProps = append(receiveProps, heuristics.Property{Name: card.Name, Price: float64(card.Price), Position: int(pos), Subtype: data.EffectiveSubtype(card)})
	}
	rejectedOffer := &heuristics.TradeOffer{
		ReceiverIndex:     0, // receiver is the only opponent in receiverProps
		GiveProperties:    giveProps,
		ReceiveProperties: receiveProps,
		OfferMoney:        payerMoneyFloat,
		RequestMoney:      receiverMoneyFloat,
	}

	rejectionHistory := rejectedTradesToRejectionHistory(gameInfo.GetRejectedTrades(), gameTheme)
	bestTrade := heuristics.BestTrade(payerProps, receiverProps, float64(*payer.Money), receiversMoney, float64(startMoney), rejectedOffer, rejectionHistory)
	if bestTrade == nil {
		return
	}

	receivePropsNew := bestTrade.ReceiveProperties
	receiverUid := getPropertyOwner(gameInfo.Players, int32(receivePropsNew[0].Position))

	var newTrade pb.Trade
	newTrade.Payer = payer.Uid
	newTrade.Receiver = receiverUid
	pm := int32(bestTrade.OfferMoney)
	newTrade.PayerMoney = &pm
	rm := int32(bestTrade.RequestMoney)
	newTrade.ReceiverMoney = &rm

	var recvOwns []int32
	for _, prop := range bestTrade.ReceiveProperties {
		recvOwns = append(recvOwns, int32(prop.Position))
	}
	newTrade.ReceiverOwns = recvOwns

	var payOwns []int32
	for _, prop := range bestTrade.GiveProperties {
		payOwns = append(payOwns, int32(prop.Position))
	}
	newTrade.PayerOwns = payOwns

	if pendingTradeMatchesAny(gameInfo.Trades, newTrade.Payer, newTrade.Receiver, newTrade.PayerOwns, newTrade.ReceiverOwns, *newTrade.PayerMoney, *newTrade.ReceiverMoney) {
		return // equivalent trade already pending; do not duplicate
	}

	newTrade.TradeType = "standard"
	newTrade.TradeId, err = helpers.RandomAlphaNum(5)
	if err != nil {
		log.Printf("ScheduleBotTradeCounterOffer: could not generate trade id: %v", err)
		return
	}

	gameInfo.Trades = append(gameInfo.Trades, &newTrade)
	raw, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		log.Printf("ScheduleBotTradeCounterOffer: marshal game %s: %v", gameId, err)
		return
	}
	redisClient.Set(ctx, gameId, string(raw), 4*time.Hour)

	h := hub.GetHub()
	msg := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "TRADE_CREATE_RESPONSE",
				Trade:      &newTrade,
			},
		},
	}
	MonopolyBroadcast(gameId, msg, h, "", "")

	if receiver.IsBot {
		tradeIdToSend := newTrade.TradeId
		gameIdToSend := gameId
		time.AfterFunc(5*time.Second, func() {
			defer recovery.RecoverPanicWithLabel("ExecuteBotTradeResponse")()
			ExecuteBotTradeResponse(gameIdToSend, tradeIdToSend)
		})
	}
}

// ScheduleBotNegotiationOffer creates a follow-up negotiation trade from the bot if EvaluateTrade returned a negotiation.
// The bot becomes the new payer and proposes a counter-trade with tradeType "negotiation".
func ScheduleBotNegotiationOffer(gameId string, botUid string, opponentUid string, negotiation *heuristics.TradeOffer) {
	defer recovery.RecoverPanicWithLabel("ScheduleBotNegotiationOffer")()

	redisClient := config.GetRedisClient()
	ctx := context.Background()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("ScheduleBotNegotiationOffer: could not lock game %s: %v", gameId, err)
		return
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("ScheduleBotNegotiationOffer: could not get game %s: %v", gameId, err)
		return
	}

	var gameInfo pb.GameInfo
	if err = helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("ScheduleBotNegotiationOffer: unmarshal game %s: %v", gameId, err)
		return
	}

	var botPlayer, opponentPlayer *pb.Player
	for _, p := range gameInfo.Players {
		if p.Uid == botUid {
			botPlayer = p
		}
		if p.Uid == opponentUid {
			opponentPlayer = p
		}
	}
	if botPlayer == nil || opponentPlayer == nil {
		log.Printf("ScheduleBotNegotiationOffer: bot or opponent not found for game %s", gameId)
		return
	}
	if !botPlayer.IsBot {
		return
	}

	var payerOwns []int32
	for _, prop := range negotiation.GiveProperties {
		payerOwns = append(payerOwns, int32(prop.Position))
	}

	var receiverOwns []int32
	for _, prop := range negotiation.ReceiveProperties {
		receiverOwns = append(receiverOwns, int32(prop.Position))
	}

	payerMoney := int32(negotiation.OfferMoney)
	receiverMoney := int32(negotiation.RequestMoney)

	// Avoid duplicating an equivalent existing trade.
	if pendingTradeMatchesAny(gameInfo.Trades, botUid, opponentUid, payerOwns, receiverOwns, payerMoney, receiverMoney) {
		return
	}

	var newTrade pb.Trade
	newTrade.Payer = botUid
	newTrade.Receiver = opponentUid
	if payerMoney != 0 {
		pm := payerMoney
		newTrade.PayerMoney = &pm
	}
	if receiverMoney != 0 {
		rm := receiverMoney
		newTrade.ReceiverMoney = &rm
	}
	newTrade.PayerOwns = payerOwns
	newTrade.ReceiverOwns = receiverOwns
	newTrade.TradeType = "negotiation"

	newTrade.TradeId, err = helpers.RandomAlphaNum(5)
	if err != nil {
		log.Printf("ScheduleBotNegotiationOffer: could not generate trade id: %v", err)
		return
	}

	gameInfo.Trades = append(gameInfo.Trades, &newTrade)
	raw, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		log.Printf("ScheduleBotNegotiationOffer: marshal game %s: %v", gameId, err)
		return
	}
	redisClient.Set(ctx, gameId, string(raw), 4*time.Hour)

	h := hub.GetHub()
	msg := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "TRADE_CREATE_RESPONSE",
				Trade:      &newTrade,
			},
		},
	}
	MonopolyBroadcast(gameId, msg, h, "", "")

	// If the counterparty is also a bot, schedule its evaluation of the negotiation trade.
	if opponentPlayer.IsBot {
		tradeIdToSend := newTrade.TradeId
		gameIdToSend := gameId
		time.AfterFunc(5*time.Second, func() {
			defer recovery.RecoverPanicWithLabel("ExecuteBotTradeResponse")()
			ExecuteBotTradeResponse(gameIdToSend, tradeIdToSend)
		})
	}
}

func CompletedSets(player *pb.Player, players []*pb.Player, theme string) []string {
	var completedSets []string

	uniqueSets := data.GetAllSets(theme)

	for _, set := range uniqueSets {
		setPositions := data.GetPositionIdsBySet(set, theme)
		if funk.Subset(setPositions, player.Owns) {
			completedSets = append(completedSets, set)
		}
	}

	return completedSets
}

func UserSets(player *pb.Player, theme string) []string {
	var userSets []string

	for _, own := range player.Owns {
		set := data.GetSetNameByPosition(int(own), theme)

		if !funk.Contains(userSets, set) {
			userSets = append(userSets, set)
		}
	}

	return userSets
}

func GetPositionLevelsBySet(set string, positionStatus []*pb.PositionStatus, theme string) []heuristics.PropertyData {
	var positionLevels []heuristics.PropertyData

	setPositionIds := data.GetPositionIdsBySet(set, theme)
	setPositionSet := make(map[int32]struct{}, len(setPositionIds))
	for _, id := range setPositionIds {
		setPositionSet[id] = struct{}{}
	}

	for _, pos := range positionStatus {
		if _, ok := setPositionSet[*pos.Position]; ok {
			positionLevels = append(positionLevels, heuristics.PropertyData{
				Position:     int(*pos.Position),
				CurrentLevel: int(*pos.Level),
				Price:        float64(data.GetCardDetails(int(*pos.Position), theme).Price),
			})
		}
	}

	return positionLevels
}

func SetCompletionCheck(player *pb.Player, theme string, setName string) bool {
	var result bool

	setPositions := data.GetPositionIdsBySet(setName, theme)

	playerPositions := player.Owns

	if funk.Subset(setPositions, playerPositions) {
		result = true
	} else {
		result = false
	}

	return result
}

func BankruptAssetFormatter(player *pb.Player, theme string) []heuristics.BankruptAsset {
	var bankruptAssets []heuristics.BankruptAsset

	var visitedSets []string
	var strategicSets []string

	for _, posn := range player.Owns {
		cardDetails := data.GetCardDetails(int(posn), theme)

		setName := cardDetails.Icon

		if !funk.Contains(visitedSets, setName) {
			visitedSets = append(visitedSets, setName)
			isStrategic := SetCompletionCheck(player, theme, setName)
			if isStrategic {
				strategicSets = append(strategicSets, setName)
			}
		}

		isStrategicFinal := funk.Contains(strategicSets, setName)

		bankruptAssets = append(bankruptAssets, heuristics.BankruptAsset{
			Position:    int(posn),
			Price:       float64(cardDetails.Price),
			SetName:     setName,
			IsStrategic: isStrategicFinal,
		})
	}

	return bankruptAssets
}
