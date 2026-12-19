package monopoly

import (
	"context"
	"log"
	"math"
	"math/rand"
	"roule/config"
	"roule/controllers/gameControllers/monopoly/heuristics"
	"roule/data"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"
	"roule/recovery"
	"sync"
	"time"

	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
	"github.com/thoas/go-funk"
)

const (
	botAuctionDelayMin = 1 * time.Second
	botAuctionDelayMax = 3 * time.Second
)

var (
	auctionBotPending sync.Map // gameId -> struct{} to avoid stacking ScheduleBotAuctionBids
)

func AuctionInit(c *websocket.Conn, message *pb.Message, redisClient *redis.Client, ctx context.Context, h *hub.Hub) error {
	gameId := c.Params("id")

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(context.Background(), gameId).Result()
	if err != nil {
		return err
	}

	var gameInfo pb.GameInfo

	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		return err
	}

	// Auction only allowed when game setting is enabled
	if !gameInfo.GetAuction() {
		errMsg := helpers.ErrorHelper("Auction disabled", "Auction is not enabled for this game")
		msg := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMsg,
			},
		}
		msgb, _ := helpers.MarshalProto(msg)
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   msgb,
			TargetUID: c.Locals("user").(models.User).UID,
		})
		return nil
	}

	currentPosition := int32(0)

	for _, player := range gameInfo.Players {
		if player.Uid == c.Locals("user").(models.User).UID {
			currentPosition = player.Position
			break
		}
	}

	gameInfo.AuctionStatus = &pb.AuctionStatus{
		IsActive:         true,
		CurrentBidPlayer: "",
		CurrentBid:       0,
		BidPosition:      currentPosition,
	}

	helpers.Timers().Start(gameId, "auction", 11*time.Second)

	err = helpers.SetRedis(ctx, gameId, &gameInfo)
	if err != nil {
		return err
	}

	returnMessage := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "AUCTION_INIT_RESPONSE",
				Auction: &pb.Auction{
					Bid:         0,
					PlayerUid:   "",
					BidPosition: gameInfo.AuctionStatus.BidPosition,
				},
			},
		},
	}

	MonopolySender(c, returnMessage, h, "", "")

	err = helpers.SetRedis(ctx, gameId, &gameInfo)
	if err != nil {
		return err
	}

	go ScheduleBotAuctionBids(gameId)
	return nil
}

func AuctionBid(c *websocket.Conn, message *pb.Message, redisClient *redis.Client, ctx context.Context, h *hub.Hub) error {
	gameId := c.Params("id")

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	currentBid := message.GetMonopoly().GetAuction().Bid
	currentBidPlayer := c.Locals("user").(models.User).UID

	game, err := redisClient.Get(context.Background(), gameId).Result()
	if err != nil {
		return err
	}

	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		return err
	}

	if !gameInfo.GetAuction() {
		errMsg := helpers.ErrorHelper("Auction disabled", "Auction is not enabled for this game")
		msg := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMsg,
			},
		}
		msgb, _ := helpers.MarshalProto(msg)
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   msgb,
			TargetUID: c.Locals("user").(models.User).UID,
		})
		return nil
	}

	if gameInfo.AuctionStatus == nil || !gameInfo.AuctionStatus.IsActive {
		errorMessage := helpers.ErrorHelper("No active auction", "There is no auction in progress")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: c.Locals("user").(models.User).UID,
		})
		return nil
	}

	if currentBid <= gameInfo.AuctionStatus.CurrentBid {
		errorMessage := helpers.ErrorHelper("Error", "Bid is not higher than the current bid")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: c.Locals("user").(models.User).UID,
		})
		return nil
	}

	if currentBidPlayer == gameInfo.AuctionStatus.CurrentBidPlayer {
		errorMessage := helpers.ErrorHelper("Error", "You are already the current bid player")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: c.Locals("user").(models.User).UID,
		})
		return nil
	}

	gameInfo.AuctionStatus.CurrentBid = currentBid
	gameInfo.AuctionStatus.CurrentBidPlayer = currentBidPlayer

	helpers.Timers().CancelByGameAndType(gameId, "auction")
	helpers.Timers().Start(gameId, "auction", 11*time.Second)

	err = helpers.SetRedis(ctx, gameId, &gameInfo)
	if err != nil {
		return err
	}

	returnMessage := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "AUCTION_BID_RESPONSE",
				Auction: &pb.Auction{
					Bid:         currentBid,
					PlayerUid:   currentBidPlayer,
					BidPosition: gameInfo.AuctionStatus.BidPosition,
				},
			},
		},
	}
	returnMessageB, err := helpers.MarshalProto(returnMessage)
	if err != nil {
		return err
	}
	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: returnMessageB,
	})

	go ScheduleBotAuctionBids(gameId)
	return nil
}

func AuctionExpiration(gameId string) error {
	redisClient := config.GetRedisClient()
	ctx := context.Background()
	h := hub.GetHub()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s (AuctionExpiration): %v", gameId, err)
		return err
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		return err
	}

	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		return err
	}

	if gameInfo.AuctionStatus == nil || !gameInfo.AuctionStatus.IsActive {
		return nil // already ended or no auction
	}

	auctionBid := gameInfo.AuctionStatus.CurrentBid
	auctionBidPlayer := gameInfo.AuctionStatus.CurrentBidPlayer

	var winnerUid string
	if auctionBid > 0 && auctionBidPlayer != "" {
		winnerUid = auctionBidPlayer
	}

	if winnerUid != "" {
		for _, player := range gameInfo.Players {
			if player.Uid == winnerUid {
				*player.Money = *player.Money - auctionBid
				player.Owns = append(player.Owns, gameInfo.AuctionStatus.BidPosition)
				break
			}
		}
	}
	if helpers.MoneyTraceEnabled() && winnerUid != "" {
		pos := gameInfo.AuctionStatus.BidPosition
		helpers.LogMoneyTransaction(gameId, "AUCTION_WIN", &gameInfo, &helpers.MoneyTraceLogParams{
			Amount:        &auctionBid,
			FromUid:       winnerUid,
			PropertyIndex: &pos,
			Details:       "auction winner pays bid and receives property",
		})
	}
	returnMessage := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "AUCTION_EXPIRATION",
				Auction: &pb.Auction{
					Bid:         auctionBid,
					PlayerUid:   auctionBidPlayer,
					WinnerId:    winnerUid,
					BidPosition: gameInfo.AuctionStatus.BidPosition,
				},
				CurrentStage: "BOUGHT",
			},
		},
	}

	gameInfo.CurrentStage = "BOUGHT"
	gameInfo.AuctionStatus.IsActive = false

	err = helpers.SetRedis(ctx, gameId, &gameInfo)
	if err != nil {
		return err
	}

	returnMessageB, err := helpers.MarshalProto(returnMessage)
	if err != nil {
		return err
	}

	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: returnMessageB,
	})

	auctionBotPending.Delete(gameId)
	return nil
}

// ScheduleBotAuctionBids runs after a short delay, finds bots that want to bid, picks one at random, and executes the bid.
// Triggered from AuctionInit and after every AuctionBid (human or bot). Failsafe: re-checks auction IsActive after lock.
func ScheduleBotAuctionBids(gameId string) {
	defer recovery.RecoverPanicWithLabel("ScheduleBotAuctionBids")()

	if _, loaded := auctionBotPending.LoadOrStore(gameId, struct{}{}); loaded {
		return // already a run scheduled for this game
	}
	defer auctionBotPending.Delete(gameId)

	delay := botAuctionDelayMin
	if d := botAuctionDelayMax - botAuctionDelayMin; d > 0 {
		delay += time.Duration(rand.Int63n(int64(d)))
	}
	time.Sleep(delay)

	ctx := context.Background()
	redisClient := config.GetRedisClient()
	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("ScheduleBotAuctionBids: could not lock game %s: %v", gameId, err)
		return
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("ScheduleBotAuctionBids: could not get game %s: %v", gameId, err)
		return
	}
	var gameInfo pb.GameInfo
	if err = helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("ScheduleBotAuctionBids: unmarshal game %s: %v", gameId, err)
		return
	}

	if gameInfo.AuctionStatus == nil || !gameInfo.AuctionStatus.IsActive {
		return
	}

	bidPosition := int(gameInfo.AuctionStatus.BidPosition)
	currentBid := float64(gameInfo.AuctionStatus.CurrentBid)
	currentBidPlayer := gameInfo.AuctionStatus.CurrentBidPlayer
	theme := gameInfo.MonopolyBoardTheme
	startMoney := float64(gameInfo.GetMoney())
	if startMoney < 1 {
		startMoney = 1500
	}

	cardDetails := data.GetCardDetails(bidPosition, theme)
	cardPrice := float64(cardDetails.Price)

	type willingBidder struct {
		uid string
		bid int32
	}
	var willing []willingBidder

	for _, player := range gameInfo.Players {
		if !player.IsBot || player.IsBankrupt || player.Uid == currentBidPlayer {
			continue
		}
		money := int32(0)
		if player.Money != nil {
			money = *player.Money
		}
		if money <= gameInfo.AuctionStatus.CurrentBid {
			continue
		}

		myCompletionRatio := data.GetCompletionRatio(theme, player, gameInfo.Players, bidPosition)
		var opponentRatios []float64
		for _, p := range gameInfo.Players {
			if p.Uid != player.Uid {
				opponentRatios = append(opponentRatios, data.GetCompletionRatio(theme, p, gameInfo.Players, bidPosition))
			}
		}
		maxOpponentCompletionRatio := 0.0
		if len(opponentRatios) > 0 {
			maxOpponentCompletionRatio = funk.MaxFloat64(opponentRatios)
		}

		shouldBid, bidAmount := heuristics.AuctionBidMaster(
			cardPrice,
			myCompletionRatio,
			maxOpponentCompletionRatio,
			startMoney,
			float64(money),
			len(player.Owns),
			currentBid,
		)
		if !shouldBid || bidAmount <= 0 {
			continue
		}
		bidInt := int32(math.Round(bidAmount))
		if bidInt <= gameInfo.AuctionStatus.CurrentBid {
			bidInt = gameInfo.AuctionStatus.CurrentBid + 1
		}
		if bidInt > money {
			continue
		}
		willing = append(willing, willingBidder{uid: player.Uid, bid: bidInt})
	}

	if len(willing) == 0 {
		return
	}

	chosen := willing[rand.Intn(len(willing))]
	// Release lock before ExecuteBotAuctionBid; it acquires the lock itself. Otherwise we'd
	// deadlock (same goroutine trying to acquire the non-reentrant lock it already holds).
	lock.Unlock(ctx)
	ExecuteBotAuctionBid(gameId, chosen.uid, chosen.bid)
}

// ExecuteBotAuctionBid applies a bot's bid: takes lock, validates, updates state, restarts timer, broadcasts, then schedules next bot round.
func ExecuteBotAuctionBid(gameId string, botUid string, bidAmount int32) {
	defer recovery.RecoverPanicWithLabel("ExecuteBotAuctionBid")()

	ctx := context.Background()
	redisClient := config.GetRedisClient()
	h := hub.GetHub()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("ExecuteBotAuctionBid: could not lock game %s: %v", gameId, err)
		return
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("ExecuteBotAuctionBid: could not get game %s: %v", gameId, err)
		return
	}
	var gameInfo pb.GameInfo
	if err = helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("ExecuteBotAuctionBid: unmarshal game %s: %v", gameId, err)
		return
	}

	if gameInfo.AuctionStatus == nil || !gameInfo.AuctionStatus.IsActive {
		return
	}
	if bidAmount <= gameInfo.AuctionStatus.CurrentBid {
		return
	}
	if botUid == gameInfo.AuctionStatus.CurrentBidPlayer {
		return
	}

	var botPlayer *pb.Player
	for _, p := range gameInfo.Players {
		if p.Uid == botUid {
			botPlayer = p
			break
		}
	}
	if botPlayer == nil || !botPlayer.IsBot || botPlayer.IsBankrupt {
		return
	}
	if botPlayer.Money == nil || *botPlayer.Money < bidAmount {
		return
	}

	gameInfo.AuctionStatus.CurrentBid = bidAmount
	gameInfo.AuctionStatus.CurrentBidPlayer = botUid

	helpers.Timers().CancelByGameAndType(gameId, "auction")
	helpers.Timers().Start(gameId, "auction", 11*time.Second)

	if err = helpers.SetRedis(ctx, gameId, &gameInfo); err != nil {
		log.Printf("ExecuteBotAuctionBid: SetRedis game %s: %v", gameId, err)
		return
	}

	msg := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "AUCTION_BID_RESPONSE",
				Auction: &pb.Auction{
					Bid:         bidAmount,
					PlayerUid:   botUid,
					BidPosition: gameInfo.AuctionStatus.BidPosition,
				},
			},
		},
	}
	MonopolyBroadcast(gameId, msg, h, "", "")

	go ScheduleBotAuctionBids(gameId)
}
