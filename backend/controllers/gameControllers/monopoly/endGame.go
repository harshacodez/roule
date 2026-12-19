package monopoly

import (
	"context"
	"log"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"

	"github.com/gofiber/websocket/v2"
)

// EndGameHandler allows the host to end the game (e.g. after a bot wins).
// The host's decision is final; bots do not need to agree.
func EndGameHandler(c *websocket.Conn) error {
	ctx := context.Background()
	currentUser := c.Locals("user").(models.User)
	gameId := c.Params("id")
	h := hub.GetHub()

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

	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		log.Printf("Could not unmarshal game %s: %v", gameId, err)
		return nil
	}

	if gameInfo.Host != currentUser.UID {
		errorMessage := helpers.ErrorHelper("Error", "Only the host can end the game")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			log.Printf("Could not marshal return message %s: %v", gameId, err)
			return nil
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: currentUser.UID,
		})
		return nil
	}

	gameInfo.DidEnd = true

	updatedGame, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		log.Printf("Could not marshal game %s: %v", gameId, err)
		return nil
	}

	err = redisClient.Set(ctx, gameId, updatedGame, 0).Err()
	if err != nil {
		log.Printf("Could not set game %s: %v", gameId, err)
		return nil
	}

	helpers.SaveGameResult(ctx, gameId, &gameInfo)

	returnMessage := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "END_GAME_RESPONSE",
			},
		},
	}

	returnMessageB, err := helpers.MarshalProto(returnMessage)
	if err != nil {
		log.Printf("Could not marshal end game response %s: %v", gameId, err)
		return nil
	}
	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: returnMessageB,
	})

	return nil
}
