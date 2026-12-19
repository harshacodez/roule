package monopoly

import (
	"context"
	"log"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	pb "roule/proto"

	"github.com/gofiber/websocket/v2"
	"google.golang.org/protobuf/proto"
)

func MonopolySender(c *websocket.Conn, message *pb.Message, h *hub.Hub, excludeUid string, targetUid string) error {
	gameId := c.Params("id")
	return MonopolyBroadcast(gameId, message, h, excludeUid, targetUid)
}

// MonopolyBroadcast sends a message to the game room by gameId (used when no conn, e.g. backend-triggered bot).
func MonopolyBroadcast(gameId string, message *pb.Message, h *hub.Hub, excludeUid string, targetUid string) error {
	ctx := context.Background()

	// Attach vacation pot to Monopoly messages only when vacation cash is enabled for this game
	if m := message.GetMonopoly(); m != nil {
		redisClient := config.GetRedisClient()
		raw, err := redisClient.Get(ctx, gameId).Result()
		if err == nil {
			var gameInfo pb.GameInfo
			if helpers.UnmarshalProto([]byte(raw), &gameInfo) == nil && gameInfo.GetHolidayCash() {
				m.VacationCash = proto.Int32(getVacationPotForBroadcast(gameId))
			}
		}
	}

	returnMessageB, err := helpers.MarshalProto(message)
	if err != nil {
		log.Printf("Could not marshal return message %s: %v", gameId, err)
		return nil
	}

	if excludeUid != "" {
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:     gameId,
			Payload:    returnMessageB,
			ExcludeUID: excludeUid,
		})
	} else if targetUid != "" {
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: targetUid,
		})
	} else {
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:  gameId,
			Payload: returnMessageB,
		})
	}
	return nil
}
