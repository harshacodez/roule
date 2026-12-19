package uno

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

// UnoContinePlayingHandler handles CONTINUE_PLAYING_REQUEST for Uno.
// Called when the winner (1st win) or host (subsequent wins) clicks "Continue Playing".
// It clears the pause state and broadcasts END_TURN_RESPONSE so the next player can act.
// Acquires its own lock.
func UnoContinePlayingHandler(c *websocket.Conn) error {
	ctx := context.Background()
	gameId := c.Params("id")
	redisClient := config.GetRedisClient()
	h := hub.GetHub()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s (uno continue playing): %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("Could not get game %s (uno continue playing): %v", gameId, err)
		return nil
	}

	var gameInfo pb.GameInfo
	if err := helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("Could not unmarshal game %s (uno continue playing): %v", gameId, err)
		return nil
	}

	// Only act when in the pause state: a win happened but the game has not ended.
	if !gameInfo.DidWin || gameInfo.DidEnd {
		return nil
	}

	// Clear the pause flag — the game continues for remaining players.
	gameInfo.DidWin = false

	raw, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		log.Printf("Could not marshal game %s (uno continue playing): %v", gameId, err)
		return nil
	}
	if err := redisClient.Set(ctx, gameId, string(raw), 0).Err(); err != nil {
		log.Printf("Could not save game %s (uno continue playing): %v", gameId, err)
		return nil
	}

	// Broadcast END_TURN_RESPONSE with the next active player
	// (CurrentPlayer was already advanced to the next non-winner when the win was detected).
	nextPlayer := gameInfo.GetCurrentPlayer()
	endTurnMsg := &pb.Message{
		Payload: &pb.Message_Uno{
			Uno: &pb.Uno{
				ActionType: "END_TURN_RESPONSE",
				NextPlayer: proto.String(nextPlayer),
			},
		},
	}
	endTurnMsgB, err := helpers.MarshalProto(endTurnMsg)
	if err != nil {
		log.Printf("Could not marshal end turn message %s (uno continue playing): %v", gameId, err)
		return nil
	}
	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: endTurnMsgB,
	})

	// If the next player is a bot, schedule their turn automatically.
	MaybeScheduleUnoBotPlay(gameId, &gameInfo)
	return nil
}
