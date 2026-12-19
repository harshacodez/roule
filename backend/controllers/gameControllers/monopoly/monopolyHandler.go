package monopoly

import (
	"context"
	"log"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"
	"time"

	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
)

func MonopolyHandler(c *websocket.Conn, message *pb.Message) {

	ctx := context.Background()
	redisClient := config.GetRedisClient()

	gameId := c.Params("id")

	switch message.GetMonopoly().GetActionType() {
	case "POSITION_UPDATE":
		positionUpdate(c, message, redisClient, ctx, gameId)
	case "END_TURN_REQUEST":
		MonopolyEndTurn(c, message, ctx, redisClient, false)
	case "BUY_REQUEST":
		MonopolyBuy(c, message)
	case "TRADE_CREATE_REQUEST":
		CreateTrade(c, message)
	case "TRADE_ACCEPTANCE_REQUEST":
		TradeAcceptance(c, message)
	case "TRADE_REJECTION_REQUEST":
		TradeRejection(c, message)
	case "TRADE_CANCELLATION_REQUEST":
		TradeCancellation(c, message)
	case "MONEY_UPDATE_REQUEST":
		MoneyUpdate(c, message)
	case "DICE_REQUEST":
		DiceUpdate(c, message, ctx, redisClient)
	case "LEVEL_CHANGE":
		LevelChanger(c, message, redisClient, ctx)
	case "AUCTION_INIT_REQUEST":
		AuctionInit(c, message, redisClient, ctx, hub.GetHub())
	case "AUCTION_BID_REQUEST":
		AuctionBid(c, message, redisClient, ctx, hub.GetHub())
	case "BANKRUPTCY_REQUEST":
		BankruptcyHandler(c, message, redisClient, ctx, gameId, "")
	case "OUT_OF_JAIL_PAY_REQUEST":
		OutOfJailPayRequest(c, message, ctx, redisClient)
	case "OUT_OF_JAIL_REQUEST":
		OutOfJailRequest(c, message, ctx, redisClient)
	case "PARDON_REQUEST":
		Pardon(c, message, ctx, redisClient)
	case "END_GAME_REQUEST":
		EndGameHandler(c)
	}

}

func positionUpdate(c *websocket.Conn, message *pb.Message, redisClient *redis.Client, ctx context.Context, gameId string) {
	h := hub.GetHub()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Println("Error getting game from Redis:", err)
		return
	}

	var gameInfo pb.GameInfo

	if err := helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Println("Error unmarshalling game:", err)
		return
	}

	playerId := message.GetMonopoly().GetPositionUpdate().PlayerUid
	playerPosition := message.GetMonopoly().GetPositionUpdate().Position

	for _, player := range gameInfo.Players {
		if player.Uid == playerId {
			player.Position = playerPosition
			break
		}
	}

	gameInfoB, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		log.Println("Error marshalling game:", err)
		return
	}

	if err := redisClient.Set(ctx, gameId, string(gameInfoB), 4*time.Hour).Err(); err != nil {
		log.Println("Error setting game in Redis:", err)
		return
	}

	returnMessage := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "POSITION_UPDATE",
				PositionUpdate: &pb.PositionUpdate{
					PlayerUid: playerId,
					Position:  playerPosition,
				},
			},
		},
	}

	returnMessageB, err := helpers.MarshalProto(returnMessage)

	if err != nil {
		log.Println("Error marshalling return message:", err)
		return
	}

	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:     gameId,
		Payload:    returnMessageB,
		ExcludeUID: c.Locals("user").(models.User).UID,
	})
}
