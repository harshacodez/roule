package monopoly

import (
	"context"
	"fmt"
	"log"
	"math/rand"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"
	"roule/recovery"
	"sort"
	"time"

	"github.com/gofiber/websocket/v2"
	"github.com/thoas/go-funk"
)

// RemoveStaleTrades filters out trades that are no longer possible (insufficient money or missing properties).
// It mutates gameInfo.Trades in place to only the still-valid trades and returns the removed ones for broadcasting.
func RemoveStaleTrades(gameInfo *pb.GameInfo) (removed []*pb.Trade) {
	if gameInfo == nil || len(gameInfo.Trades) == 0 {
		return nil
	}
	var valid []*pb.Trade
	for _, t := range gameInfo.Trades {
		if !tradeStillPossible(gameInfo, t) {
			removed = append(removed, t)
			continue
		}
		valid = append(valid, t)
	}
	gameInfo.Trades = valid
	return removed
}

// tradeStillPossible returns false if the trade can no longer be executed (insufficient funds or missing properties).
func tradeStillPossible(gameInfo *pb.GameInfo, trade *pb.Trade) bool {
	var payer, receiver *pb.Player
	for _, p := range gameInfo.Players {
		if p.Uid == trade.Payer {
			payer = p
			break
		}
	}
	for _, p := range gameInfo.Players {
		if p.Uid == trade.Receiver {
			receiver = p
			break
		}
	}
	if payer == nil || receiver == nil {
		return false
	}
	payerMoney := int32(0)
	if payer.Money != nil {
		payerMoney = *payer.Money
	}
	receiverMoney := int32(0)
	if receiver.Money != nil {
		receiverMoney = *receiver.Money
	}
	tradePayerMoney := int32(0)
	if trade.PayerMoney != nil {
		tradePayerMoney = *trade.PayerMoney
	}
	tradeReceiverMoney := int32(0)
	if trade.ReceiverMoney != nil {
		tradeReceiverMoney = *trade.ReceiverMoney
	}
	if tradePayerMoney > 0 && payerMoney < tradePayerMoney {
		return false
	}
	if tradeReceiverMoney > 0 && receiverMoney < tradeReceiverMoney {
		return false
	}
	for _, prop := range trade.PayerOwns {
		if !helpers.Contains(payer.Owns, prop) {
			return false
		}
	}
	for _, prop := range trade.ReceiverOwns {
		if !helpers.Contains(receiver.Owns, prop) {
			return false
		}
	}
	return true
}

//Trade Creation

func CreateTrade(c *websocket.Conn, message *pb.Message) error {

	redisClient := config.GetRedisClient()
	h := hub.GetHub()
	ctx := context.Background()
	gameId := c.Params("id")

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	fmt.Println(message.GetMonopoly().GetTrade())

	payer := message.GetMonopoly().GetTrade().Payer
	receiver := message.GetMonopoly().GetTrade().Receiver
	payerMoney := message.GetMonopoly().GetTrade().PayerMoney
	receiverMoney := message.GetMonopoly().GetTrade().ReceiverMoney
	payerOwns := message.GetMonopoly().GetTrade().PayerOwns
	receiverOwns := message.GetMonopoly().GetTrade().ReceiverOwns

	game, err := redisClient.Get(ctx, c.Params("id")).Result()

	if err != nil {
		return err
	}

	var gameInfo pb.GameInfo

	err = helpers.UnmarshalProto([]byte(game), &gameInfo)

	if err != nil {
		return err
	}

	//PAYER LOGIC

	receiverIndex := -1
	payerIndex := -1

	for i, player := range gameInfo.Players {
		if player.Uid == receiver {
			receiverIndex = i
		}
		if player.Uid == payer {
			payerIndex = i
		}
	}

	//Validations to ensure the trade is valid
	/*
		1. Check whether the payer/receiver has enough money
		2. Check whether the payer/receiver owns the properties
		3. Check whether the payer/receiver is authorized to create the trade
	*/

	// Handle optional money fields (pointers)
	payerCurrentMoney := int32(0)
	if gameInfo.Players[payerIndex].Money != nil {
		payerCurrentMoney = *gameInfo.Players[payerIndex].Money
	}
	receiverCurrentMoney := int32(0)
	if gameInfo.Players[receiverIndex].Money != nil {
		receiverCurrentMoney = *gameInfo.Players[receiverIndex].Money
	}

	payerTradeAmount := int32(0)
	if payerMoney != nil {
		payerTradeAmount = *payerMoney
	}
	receiverTradeAmount := int32(0)
	if receiverMoney != nil {
		receiverTradeAmount = *receiverMoney
	}

	if payerTradeAmount > 0 && payerCurrentMoney < payerTradeAmount {
		tradeMessage := helpers.ErrorHelper("Trade Error", "Insufficient funds")
		tradeMessageB, err := helpers.MarshalProto(tradeMessage)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:  c.Params("id"),
			Payload: tradeMessageB,
		})
		return nil
	}

	if receiverTradeAmount > 0 && receiverCurrentMoney < receiverTradeAmount {
		tradeMessage := helpers.ErrorHelper("Trade Error", "Insufficient funds")
		tradeMessageB, err := helpers.MarshalProto(tradeMessage)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:  c.Params("id"),
			Payload: tradeMessageB,
		})
		return nil
	}

	for _, property := range payerOwns {
		if !helpers.Contains(gameInfo.Players[payerIndex].Owns, property) {
			tradeMessage := helpers.ErrorHelper("Trade Error", "Properties not owned by traders")
			tradeMessageB, err := helpers.MarshalProto(tradeMessage)
			if err != nil {
				return err
			}
			h.Broadcast(ctx, hub.BroadcastRequest{
				GameID:  c.Params("id"),
				Payload: tradeMessageB,
			})
			return nil
		}
	}

	for _, property := range receiverOwns {
		if !helpers.Contains(gameInfo.Players[receiverIndex].Owns, property) {
			tradeMessage := helpers.ErrorHelper("Trade Error", "Properties not owned by traders")
			tradeMessageB, err := helpers.MarshalProto(tradeMessage)
			if err != nil {
				return err
			}
			h.Broadcast(ctx, hub.BroadcastRequest{
				GameID:  c.Params("id"),
				Payload: tradeMessageB,
			})
			return nil
		}
	}

	if c.Locals("user").(models.User).UID != payer {
		errorMessage := helpers.ErrorHelper("Trade Error", "You are not authorized to create this trade")
		errorMessageB, err := helpers.MarshalProto(errorMessage)
		if err != nil {
			return err
		}

		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:  c.Params("id"),
			Payload: errorMessageB,
		})
		return nil
	}

	//TRADE CREATION

	// When creating a new trade (negotiation/counter), treat any existing offer from the
	// counterparty to this proposer as rejected so we don't repeat the same offer.
	for _, t := range gameInfo.Trades {
		if t.Payer == receiver && t.Receiver == payer {
			appendRejectedTrade(&gameInfo, t)
		}
	}
	gameInfo.Trades = funk.Filter(gameInfo.Trades, func(t *pb.Trade) bool {
		return !(t.Payer == receiver && t.Receiver == payer)
	}).([]*pb.Trade)

	tradeId, err := helpers.RandomAlphaNum(5)
	if err != nil {
		return err
	}

	needsBotAttention := false

	for _, player := range gameInfo.Players {
		if player.Uid == receiver && player.IsBot {
			needsBotAttention = true
		}
	}

	newTrade := &pb.Trade{
		Payer:         payer,
		Receiver:      receiver,
		PayerMoney:    payerMoney,
		ReceiverMoney: receiverMoney,
		PayerOwns:     payerOwns,
		ReceiverOwns:  receiverOwns,
		TradeType:     "standard",
		TradeId:       tradeId,
	}
	gameInfo.Trades = append(gameInfo.Trades, newTrade)

	gameInfoB, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		return err
	}
	redisClient.Set(ctx, c.Params("id"), string(gameInfoB), 4*time.Hour)

	if needsBotAttention {
		// Random delay 3–6s so the bot doesn't always respond at the same time.
		delay := 3*time.Second + time.Duration(rand.Intn(4))*time.Second // 3, 4, 5, or 6 seconds
		time.AfterFunc(delay, func() {
			defer recovery.RecoverPanicWithLabel("HandleBotTrade")()
			HandleBotTrade(c, message, tradeId)
		})
	}

	returnMessage := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				Trade: &pb.Trade{
					TradeId:       tradeId,
					TradeStatus:   "standard",
					Payer:         payer,
					Receiver:      receiver,
					PayerMoney:    payerMoney,
					ReceiverMoney: receiverMoney,
					PayerOwns:     payerOwns,
					ReceiverOwns:  receiverOwns,
				},
				ActionType: "TRADE_CREATE_RESPONSE",
			},
		},
	}

	returnMessageB, err := helpers.MarshalProto(returnMessage)
	if err != nil {
		return err
	}
	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  c.Params("id"),
		Payload: returnMessageB,
	})

	return nil
}

//Trade Acceptance

func TradeAcceptance(c *websocket.Conn, message *pb.Message) error {
	redisClient := config.GetRedisClient()
	ctx := context.Background()
	gameId := c.Params("id")

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	tradeId := message.GetMonopoly().GetTrade().TradeId

	game, err := redisClient.Get(ctx, c.Params("id")).Result()

	h := hub.GetHub()

	if err != nil {
		return err
	}

	var gameInfo pb.GameInfo

	err = helpers.UnmarshalProto([]byte(game), &gameInfo)

	if err != nil {
		return err
	}

	//VERIFY TRADE VALIDATIONS

	var trade *pb.Trade

	for _, td := range gameInfo.Trades {
		if td.TradeId == tradeId {
			trade = td
			break
		}
	}

	if trade == nil {
		errorMessage := helpers.ErrorHelper("Trade Error", "Trade not found or already resolved")
		errorMessageB, _ := helpers.MarshalProto(errorMessage)
		h.Broadcast(ctx, hub.BroadcastRequest{GameID: gameId, Payload: errorMessageB})
		return nil
	}

	// Only the receiver may accept
	if c.Locals("user").(models.User).UID != trade.Receiver {
		errorMessage := helpers.ErrorHelper("Trade Error", "You are not the receiver of this trade")
		errorMessageB, _ := helpers.MarshalProto(errorMessage)
		h.Broadcast(ctx, hub.BroadcastRequest{GameID: gameId, Payload: errorMessageB})
		return nil
	}

	// Stale trade: insufficient funds or properties no longer owned
	if !tradeStillPossible(&gameInfo, trade) {
		errorMessage := helpers.ErrorHelper("Trade Error", "This trade is no longer valid (insufficient funds or properties no longer owned)")
		errorMessageB, _ := helpers.MarshalProto(errorMessage)
		h.Broadcast(ctx, hub.BroadcastRequest{GameID: gameId, Payload: errorMessageB})
		return nil
	}

	var payer *pb.Player
	var receiver *pb.Player
	var payerIndex int = -1
	var receiverIndex int = -1

	for i, player := range gameInfo.Players {
		if player.Uid == trade.Payer {
			payer = player
			payerIndex = i
		}
		if player.Uid == trade.Receiver {
			receiver = player
			receiverIndex = i
		}
	}

	if payer == nil || receiver == nil {
		errorMessage := helpers.ErrorHelper("Trade Error", "Invalid trade: payer or receiver not in game")
		errorMessageB, _ := helpers.MarshalProto(errorMessage)
		h.Broadcast(ctx, hub.BroadcastRequest{GameID: gameId, Payload: errorMessageB})
		return nil
	}

	// Handle optional money fields for trade validation
	tradePayerMoney := int32(0)
	if trade.PayerMoney != nil {
		tradePayerMoney = *trade.PayerMoney
	}
	tradeReceiverMoney := int32(0)
	if trade.ReceiverMoney != nil {
		tradeReceiverMoney = *trade.ReceiverMoney
	}
	currentPayerMoney := int32(0)
	if payer.Money != nil {
		currentPayerMoney = *payer.Money
	}
	currentReceiverMoney := int32(0)
	if receiver.Money != nil {
		currentReceiverMoney = *receiver.Money
	}

	if tradePayerMoney > 0 && tradePayerMoney > currentPayerMoney {
		errorMessage := helpers.ErrorHelper("Trade Error", "Insufficient funds")
		errorMessageB, err := helpers.MarshalProto(errorMessage)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:  c.Params("id"),
			Payload: errorMessageB,
		})
		return nil
	}

	if tradeReceiverMoney > 0 && tradeReceiverMoney > currentReceiverMoney {
		errorMessage := helpers.ErrorHelper("Trade Error", "Insufficient funds")
		errorMessageB, err := helpers.MarshalProto(errorMessage)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:  c.Params("id"),
			Payload: errorMessageB,
		})
		return nil
	}

	for _, property := range trade.PayerOwns {
		if !helpers.Contains(payer.Owns, property) {
			errorMessage := helpers.ErrorHelper("Trade Error", "Properties not owned by payer")
			errorMessageB, err := helpers.MarshalProto(errorMessage)
			if err != nil {
				return err
			}
			h.Broadcast(ctx, hub.BroadcastRequest{
				GameID:  c.Params("id"),
				Payload: errorMessageB,
			})

			return nil

		}
	}
	for _, property := range trade.ReceiverOwns {
		if !helpers.Contains(receiver.Owns, property) {
			errorMessage := helpers.ErrorHelper("Trade Error", "Properties not owned by receiver")
			errorMessageB, err := helpers.MarshalProto(errorMessage)
			if err != nil {
				return err
			}

			h.Broadcast(ctx, hub.BroadcastRequest{
				GameID:  c.Params("id"),
				Payload: errorMessageB,
			})

			return nil

		}
	}

	if c.Locals("user").(models.User).UID != trade.Receiver {
		errorMessage := helpers.ErrorHelper("Trade Error", "You are not the receiver of this trade")
		errorMessageB, err := helpers.MarshalProto(errorMessage)
		if err != nil {
			return err
		}

		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:  c.Params("id"),
			Payload: errorMessageB,
		})
		return nil
	}

	trade.TradeStatus = "accepted"

	//Update the players' owns and money
	for _, property := range trade.PayerOwns {
		gameInfo.Players[payerIndex].Owns = helpers.RemoveValue(gameInfo.Players[payerIndex].Owns, property)
		gameInfo.Players[receiverIndex].Owns = append(gameInfo.Players[receiverIndex].Owns, property)
	}

	for _, property := range trade.ReceiverOwns {
		gameInfo.Players[receiverIndex].Owns = helpers.RemoveValue(gameInfo.Players[receiverIndex].Owns, property)
		gameInfo.Players[payerIndex].Owns = append(gameInfo.Players[payerIndex].Owns, property)
	}

	// Update player money after trade acceptance
	// Handle the money pointers properly
	if gameInfo.Players[payerIndex].Money != nil && trade.PayerMoney != nil {
		payerMoney := *gameInfo.Players[payerIndex].Money - *trade.PayerMoney
		gameInfo.Players[payerIndex].Money = &payerMoney
	}
	if gameInfo.Players[receiverIndex].Money != nil && trade.PayerMoney != nil {
		receiverMoney := *gameInfo.Players[receiverIndex].Money + *trade.PayerMoney
		gameInfo.Players[receiverIndex].Money = &receiverMoney
	}
	if gameInfo.Players[payerIndex].Money != nil && trade.ReceiverMoney != nil {
		payerMoney := *gameInfo.Players[payerIndex].Money + *trade.ReceiverMoney
		gameInfo.Players[payerIndex].Money = &payerMoney
	}
	if gameInfo.Players[receiverIndex].Money != nil && trade.ReceiverMoney != nil {
		receiverMoney := *gameInfo.Players[receiverIndex].Money - *trade.ReceiverMoney
		gameInfo.Players[receiverIndex].Money = &receiverMoney
	}

	gameInfoB, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		return err
	}

	gameInfo.Players[payerIndex].Owns = helpers.RemoveDuplicates(gameInfo.Players[payerIndex].Owns)
	gameInfo.Players[receiverIndex].Owns = helpers.RemoveDuplicates(gameInfo.Players[receiverIndex].Owns)

	gameInfo.Trades = funk.Filter(gameInfo.Trades, func(trade *pb.Trade) bool {
		return trade.TradeId != tradeId
	}).([]*pb.Trade)

	redisClient.Set(ctx, c.Params("id"), string(gameInfoB), 4*time.Hour)
	if helpers.MoneyTraceEnabled() {
		helpers.LogMoneyTransaction(gameId, "TRADE", &gameInfo, &helpers.MoneyTraceLogParams{
			FromUid: trade.Payer,
			ToUid:   trade.Receiver,
			Details: "trade acceptance: money and properties swapped",
		})
	}
	returnMessage := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "TRADE_ACCEPTANCE_RESPONSE",
				Trade: &pb.Trade{
					TradeStatus:   "accepted",
					PayerMoney:    gameInfo.Players[payerIndex].Money,
					ReceiverMoney: gameInfo.Players[receiverIndex].Money,
					PayerOwns:     gameInfo.Players[payerIndex].Owns,
					ReceiverOwns:  gameInfo.Players[receiverIndex].Owns,
					Payer:         gameInfo.Players[payerIndex].Uid,
					Receiver:      gameInfo.Players[receiverIndex].Uid,
					TradeId:       tradeId,
				},
			},
		},
	}

	returnMessageB, err := helpers.MarshalProto(returnMessage)
	if err != nil {
		return err
	}
	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  c.Params("id"),
		Payload: returnMessageB,
	})

	return nil
}

//Trade Rejection

func TradeRejection(c *websocket.Conn, message *pb.Message) error {
	redisClient := config.GetRedisClient()
	ctx := context.Background()
	gameId := c.Params("id")

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	tradeId := message.GetMonopoly().GetTrade().TradeId

	game, err := redisClient.Get(ctx, c.Params("id")).Result()

	h := hub.GetHub()

	if err != nil {
		return err
	}

	var gameInfo pb.GameInfo

	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		return err
	}

	var trade *pb.Trade

	for _, td := range gameInfo.Trades {
		if td.TradeId == tradeId {
			trade = td
			break
		}
	}

	if trade == nil {
		log.Printf("Trade with id %s not found", tradeId)
		// Optionally, you can send an error message to the client
		return nil
	}

	if c.Locals("user").(models.User).UID != trade.Receiver {
		errorMessage := helpers.ErrorHelper("Trade Error", "You are not authorized to reject this trade")
		errorMessageB, err := helpers.MarshalProto(errorMessage)
		if err != nil {
			return err
		}

		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:  c.Params("id"),
			Payload: errorMessageB,
		})
		return nil
	}

	trade.TradeStatus = "rejected"

	// Append to rejectedTrades (dedup, max 7) so BestTrade/EvaluateTrade can avoid re-suggesting the same offers.
	appendRejectedTrade(&gameInfo, trade)

	gameInfo.Trades = helpers.RemoveValue(gameInfo.Trades, trade)

	gameInfoB, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		return err
	}
	redisClient.Set(ctx, c.Params("id"), string(gameInfoB), 4*time.Hour)

	returnMessage := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "TRADE_REJECTION_RESPONSE",
				Trade:      trade,
			},
		},
	}

	returnMessageB, err := helpers.MarshalProto(returnMessage)
	if err != nil {
		return err
	}
	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  c.Params("id"),
		Payload: returnMessageB,
	})

	// If the payer (trade proposer) is a bot, trigger it to run BestTrade again with the rejected offer to escalate.
	for _, p := range gameInfo.Players {
		if p.Uid == trade.Payer && p.IsBot {
			tradeCopy := trade
			time.AfterFunc(3*time.Second, func() {
				defer recovery.RecoverPanic()
				ScheduleBotTradeCounterOffer(gameId, tradeCopy)
			})
			return nil
		}
	}

	return nil
}

const maxRejectedTrades = 7

// rejectedTradesEqual returns true if two trades are the same for dedup purposes (payer, receiver, money, properties).
func rejectedTradesEqual(a, b *pb.Trade) bool {
	if a == nil || b == nil {
		return a == b
	}
	if a.Payer != b.Payer || a.Receiver != b.Receiver {
		return false
	}
	pmA, pmB := int32(0), int32(0)
	if a.PayerMoney != nil {
		pmA = *a.PayerMoney
	}
	if b.PayerMoney != nil {
		pmB = *b.PayerMoney
	}
	if pmA != pmB {
		return false
	}
	rmA, rmB := int32(0), int32(0)
	if a.ReceiverMoney != nil {
		rmA = *a.ReceiverMoney
	}
	if b.ReceiverMoney != nil {
		rmB = *b.ReceiverMoney
	}
	if rmA != rmB {
		return false
	}
	if !int32SlicesEqual(a.PayerOwns, b.PayerOwns) || !int32SlicesEqual(a.ReceiverOwns, b.ReceiverOwns) {
		return false
	}
	return true
}

func int32SlicesEqual(a, b []int32) bool {
	if len(a) != len(b) {
		return false
	}
	ac := make([]int32, len(a))
	bc := make([]int32, len(b))
	copy(ac, a)
	copy(bc, b)
	sort.Slice(ac, func(i, j int) bool { return ac[i] < ac[j] })
	sort.Slice(bc, func(i, j int) bool { return bc[i] < bc[j] })
	for i := range ac {
		if ac[i] != bc[i] {
			return false
		}
	}
	return true
}

// appendRejectedTrade adds the rejected trade to gameInfo.RejectedTrades if not already present, keeps at most maxRejectedTrades (last 7).
func appendRejectedTrade(gameInfo *pb.GameInfo, trade *pb.Trade) {
	if gameInfo == nil || trade == nil {
		return
	}
	list := gameInfo.RejectedTrades
	if list == nil {
		list = []*pb.Trade{}
	}
	for _, t := range list {
		if rejectedTradesEqual(t, trade) {
			return
		}
	}
	list = append(list, trade)
	if len(list) > maxRejectedTrades {
		list = list[len(list)-maxRejectedTrades:]
	}
	gameInfo.RejectedTrades = list
}

func TradeCancellation(c *websocket.Conn, message *pb.Message) error {

	redisClient := config.GetRedisClient()
	h := hub.GetHub()
	ctx := context.Background()
	gameId := c.Params("id")

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	tradeId := message.GetMonopoly().GetTrade().TradeId

	game, err := redisClient.Get(ctx, c.Params("id")).Result()
	if err != nil {
		return err
	}
	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		return err
	}

	var trade *pb.Trade
	for _, td := range gameInfo.Trades {
		if td.TradeId == tradeId {
			trade = td
			break
		}
	}

	if c.Locals("user").(models.User).UID != trade.Payer || c.Locals("user").(models.User).UID != trade.Receiver {
		errorMessage := helpers.ErrorHelper("Trade Error", "You are not the payer or receiver of this trade")
		errorMessageB, err := helpers.MarshalProto(errorMessage)
		if err != nil {
			return err
		}

		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:  c.Params("id"),
			Payload: errorMessageB,
		})
		return nil
	}

	trade.TradeStatus = "cancelled"

	gameInfo.Trades = helpers.RemoveValue(gameInfo.Trades, trade)
	gameInfoB, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		return err
	}
	redisClient.Set(ctx, c.Params("id"), string(gameInfoB), 4*time.Hour)

	returnMessage := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "TRADE_CANCELLATION_RESPONSE",
				Trade:      trade,
			},
		},
	}

	returnMessageB, err := helpers.MarshalProto(returnMessage)
	if err != nil {
		return err
	}
	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  c.Params("id"),
		Payload: returnMessageB,
	})

	return nil
}
