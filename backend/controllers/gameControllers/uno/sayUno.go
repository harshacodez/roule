package uno

import (
	"context"
	"log"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"

	"github.com/gofiber/websocket/v2"
	"github.com/thoas/go-funk"
)

func SayUno(c *websocket.Conn, message *pb.Message) error {

	ctx := context.Background()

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

	currentPlayer := c.Locals("user").(models.User).UID

	var playerHand []string

	for _, player := range gameInfo.UnoPlayers {
		if player.PlayerId == currentPlayer {
			playerHand = player.Hand
			break
		}
	}

	// Only allow saying UNO when the player has exactly one card.
	if len(playerHand) != 1 {
		errMsg := helpers.ErrorHelper("Error", "You can only say UNO when you have exactly one card")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMsg,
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
			TargetUID: currentPlayer,
		})
		return nil
	}

	if !funk.Contains(gameInfo.SaidUnoPlayers, currentPlayer) {
		gameInfo.SaidUnoPlayers = append(gameInfo.SaidUnoPlayers, currentPlayer)
	}

	// SAVE TO REDIS

	gameInfoRaw, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		log.Printf("Could not marshal game %s: %v", gameId, err)
		return nil
	}

	err = redisClient.Set(ctx, gameId, gameInfoRaw, 0).Err()
	if err != nil {
		log.Printf("Could not set game %s: %v", gameId, err)
		return nil
	}

	// Broadcast SAY_UNO_RESPONSE so that all clients can show UNO tooltip.
	returnMessage := &pb.Message{
		Payload: &pb.Message_Uno{
			Uno: &pb.Uno{
				ActionType:       "SAY_UNO_RESPONSE",
				SaidUnoPlayerUid: &currentPlayer,
			},
		},
	}
	returnMessageB, err := helpers.MarshalProto(returnMessage)
	if err != nil {
		log.Printf("Could not marshal return message %s: %v", gameId, err)
		return nil
	}

	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: returnMessageB,
	})

	return nil
}
