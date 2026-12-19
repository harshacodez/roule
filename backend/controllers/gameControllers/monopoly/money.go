package monopoly

import (
	"context"
	"log"
	"roule/helpers"
	pb "roule/proto"
	"time"

	"roule/config"
	"roule/hub"
	"roule/models"

	"github.com/gofiber/websocket/v2"
)

func MoneyUpdate(c *websocket.Conn, message *pb.Message) error {
	redisClient := config.GetRedisClient()
	ctx := context.Background()

	gameId := c.Params("id")

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	h := hub.GetHub()

	game, err := redisClient.Get(context.Background(), gameId).Result()

	if err != nil {
		return err
	}

	var gameInfo pb.GameInfo

	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		return err
	}

	playerUid := message.GetMonopoly().GetMoneyUpdate().PlayerUid
	money := message.GetMonopoly().GetMoneyUpdate().Money

	for _, player := range gameInfo.Players {
		if player.Uid == playerUid {
			player.Money = money
			break
		}
	}

	raw, err := helpers.MarshalProto(&gameInfo)

	if err != nil {
		return err
	}

	redisClient.Set(context.Background(), gameId, string(raw), 4*time.Hour)
	if helpers.MoneyTraceEnabled() {
		helpers.LogMoneyTransaction(gameId, "MONEY_UPDATE_CLIENT", &gameInfo, &helpers.MoneyTraceLogParams{
			ToUid:   playerUid,
			Details: "client-sent balance update (absolute value)",
		})
	}
	returnMessage := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "MONEY_UPDATE_RESPONSE",
				MoneyUpdate: &pb.MoneyUpdate{
					PlayerUid: playerUid,
					Money:     money,
				},
			},
		},
	}

	returnMessageB, err := helpers.MarshalProto(returnMessage)

	if err != nil {
		return err
	}

	var sendData hub.BroadcastRequest
	if message.GetMonopoly().GetMoneyUpdate().IsSpecial != nil && *message.GetMonopoly().GetMoneyUpdate().IsSpecial != 0 {
		sendData = hub.BroadcastRequest{
			GameID:  gameId,
			Payload: returnMessageB,
		}
	} else {
		sendData = hub.BroadcastRequest{
			GameID:     gameId,
			Payload:    returnMessageB,
			ExcludeUID: c.Locals("user").(models.User).UID,
		}
	}

	h.Broadcast(context.Background(), sendData)

	return nil
}
