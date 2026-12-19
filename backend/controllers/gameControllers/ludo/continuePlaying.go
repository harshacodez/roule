package ludo

import (
	"context"
	"log"
	"roule/config"
	"roule/helpers"
	pb "roule/proto"

	"github.com/gofiber/websocket/v2"
)

// ContinuePlayingHandler handles CONTINUE_PLAYING_REQUEST for Ludo.
// Called when the winner/host clicks "Continue Playing" after a win. Schedules the next player's
// turn (e.g. bot roll) without any polling or timers — compute-friendly.
// Acquires and releases the game lock here; MaybeScheduleLudoBotRoll only starts a goroutine
// that will acquire the lock later, so no nested lock.
func ContinuePlayingHandler(c *websocket.Conn) error {
	ctx := context.Background()
	gameId := c.Params("id")
	redisClient := config.GetRedisClient()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s (continue playing): %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("Could not get game %s (continue playing): %v", gameId, err)
		return nil
	}

	var gameInfo pb.GameInfo
	if err := helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("Could not unmarshal game %s (continue playing): %v", gameId, err)
		return nil
	}

	// Only act when we are in "waiting for continue/end" state (someone won, game not ended).
	if !gameInfo.DidWin || gameInfo.DidEnd {
		return nil
	}

	// Kick off the next turn: if current player is a bot, schedule bot roll; otherwise human will roll from UI.
	MaybeScheduleLudoBotRoll(gameId, &gameInfo)
	return nil
}
