package gameControllers

import (
	"context"
	"roule/helpers"
	"roule/hub"
	pb "roule/proto"

	"github.com/gofiber/websocket/v2"
)

func ChatHandler(c *websocket.Conn, message *pb.Message) error {

	h := hub.GetHub()

	chatMessage := message.GetChat()

	if len(chatMessage.Message) > 150 {
		return nil // Or handle error appropriately, maybe send an error message back to user
	}

	var msg pb.Message

	msg.Payload = &pb.Message_Chat{
		Chat: &pb.Chat{
			Message: chatMessage.Message,
			Uid:     chatMessage.Uid,
			Name:    chatMessage.Name,
		},
	}

	msgb, err := helpers.MarshalProto(&msg)

	if err != nil {
		return err
	}

	h.Broadcast(context.Background(), hub.BroadcastRequest{
		GameID:  c.Params("id"),
		Payload: msgb,
	})

	return nil
}
