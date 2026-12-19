package helpers

import (
	"context"
	"roule/hub"

	"github.com/fasthttp/websocket"
)

func SocketSender(c *websocket.Conn, h *hub.Hub, gameId string, payload []byte, targetUid string, excludeUid string) {
	if targetUid != "" {
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   payload,
			TargetUID: targetUid,
		})
	} else if excludeUid != "" {
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:     gameId,
			Payload:    payload,
			ExcludeUID: excludeUid,
		})
	} else {
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:  gameId,
			Payload: payload,
		})
	}
}
