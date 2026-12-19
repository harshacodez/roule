package ludo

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

// EndGameHandler handles END_GAME_REQUEST for Ludo.
// Only the first winner can end the game; if the first winner is a bot, the host can end it.
// Acquires its own lock (must not be called while LudoHandler holds the game lock).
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
	if err := helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("Could not unmarshal game %s: %v", gameId, err)
		return nil
	}

	// Require at least one winner before ending.
	if len(gameInfo.WinnerList) == 0 {
		errorMessage := helpers.ErrorHelper("Error", "Game cannot be ended before a winner is decided")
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

	firstWinnerUid := gameInfo.WinnerList[0]

	// Check if the first winner is a bot.
	winnerIsBot := false
	for _, p := range gameInfo.Players {
		if p.Uid == firstWinnerUid {
			winnerIsBot = p.IsBot
			break
		}
	}

	// Host can always end (they are prompted for all wins after the first).
	// First winner (if human) can also end (they are prompted for the very first win).
	allowedToEnd := currentUser.UID == gameInfo.Host ||
		(!winnerIsBot && currentUser.UID == firstWinnerUid)

	if !allowedToEnd {
		errorMessage := helpers.ErrorHelper("Error", "You cannot end the game")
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

	if err := redisClient.Set(ctx, gameId, updatedGame, 0).Err(); err != nil {
		log.Printf("Could not set game %s: %v", gameId, err)
		return nil
	}

	helpers.SaveGameResult(ctx, gameId, &gameInfo)

	returnMessage := &pb.Message{
		Payload: &pb.Message_Ludo{
			Ludo: &pb.Ludo{
				ActionType: "END_GAME_RESPONSE",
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
