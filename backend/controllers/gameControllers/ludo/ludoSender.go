package ludo

import (
	"context"
	"log"
	"roule/helpers"
	"roule/hub"
	pb "roule/proto"

	"github.com/gofiber/websocket/v2"
)

// LudoBroadcast sends a Ludo message to the game room by gameId (used when no conn, e.g. backend-triggered bot).
func LudoBroadcast(gameId string, message *pb.Message, h *hub.Hub, excludeUid string, targetUid string) error {
	ctx := context.Background()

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

func LudoSender(c *websocket.Conn, message *pb.Message, h *hub.Hub, excludeUid string, targetUid string) error {
	gameId := c.Params("id")
	return LudoBroadcast(gameId, message, h, excludeUid, targetUid)
}

// ludoSend sends a message using LudoSender when conn is present, else LudoBroadcast (e.g. for backend bot).
func ludoSend(gameId string, c *websocket.Conn, message *pb.Message, h *hub.Hub) {
	if c != nil {
		_ = LudoSender(c, message, h, "", "")
	} else {
		_ = LudoBroadcast(gameId, message, h, "", "")
	}
}
