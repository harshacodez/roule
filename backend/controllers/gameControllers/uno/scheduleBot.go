package uno

import (
	"context"
	"log"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	pb "roule/proto"
	"roule/recovery"
	"time"
)

const unoBotPlayDelay = 1500 * time.Millisecond

// ScheduleUnoBotPlay runs after a delay and performs the bot's turn from the backend.
// Called when the turn advances to a bot (or when the first player is a bot at game start).
func ScheduleUnoBotPlay(gameId string) {
	defer recovery.RecoverPanicWithLabel("ScheduleUnoBotPlay")()
	time.Sleep(unoBotPlayDelay)

	ctx := context.Background()
	redisClient := config.GetRedisClient()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s (uno bot play): %v", gameId, err)
		return
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("Could not get game %s (uno bot play): %v", gameId, err)
		return
	}

	var gameInfo pb.GameInfo
	if err = helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("Could not unmarshal game %s (uno bot play): %v", gameId, err)
		return
	}

	if gameInfo.CurrentPlayer == nil || gameInfo.DidWin {
		return
	}

	var isBot bool
	for _, p := range gameInfo.Players {
		if p.Uid == *gameInfo.CurrentPlayer {
			isBot = p.IsBot
			break
		}
	}
	if !isBot {
		return
	}

	h := hub.GetHub()
	runUnoBotTurnBody(ctx, h, redisClient, gameId, &gameInfo)
}

// MaybeScheduleUnoBotPlay schedules a bot turn if the current player in gameInfo is a bot.
// Call after advancing the turn (e.g. from EndTurnCore, PlayCardCore, ColorChange, CardDrawerCore, or game start).
func MaybeScheduleUnoBotPlay(gameId string, gameInfo *pb.GameInfo) {
	if gameInfo == nil || gameInfo.CurrentPlayer == nil || gameInfo.DidWin {
		return
	}
	for _, p := range gameInfo.Players {
		if p.Uid == *gameInfo.CurrentPlayer && p.IsBot {
			go ScheduleUnoBotPlay(gameId)
			return
		}
	}
}
