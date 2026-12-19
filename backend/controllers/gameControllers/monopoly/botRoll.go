package monopoly

import (
	"context"
	"log"
	"math/rand"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	pb "roule/proto"
	"roule/recovery"
	"time"
)

const botRollDelay = 1500 * time.Millisecond

// ScheduleMonopolyBotRoll is called when the turn advances to a bot. It runs after a delay
// and triggers the dice roll entirely from the backend (no frontend needed).
func ScheduleMonopolyBotRoll(gameId string) {
	defer recovery.RecoverPanicWithLabel("ScheduleMonopolyBotRoll")()
	time.Sleep(botRollDelay)

	ctx := context.Background()
	redisClient := config.GetRedisClient()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s (bot roll): %v", gameId, err)
		return
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("Could not get game %s (bot roll): %v", gameId, err)
		return
	}

	var gameInfo pb.GameInfo
	if err = helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("Could not unmarshal game %s (bot roll): %v", gameId, err)
		return
	}

	if gameInfo.CurrentPlayer == nil {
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

	if gameInfo.CurrentStage != "BEGIN" && gameInfo.CurrentStage != "" {
		if gameInfo.DoubleAggregate > 0 {
			// Bot has an extra roll (e.g. after double + Surprise / movement card). Do buy/skip first, then BotBrain will schedule the roll.
			curPlayer := *gameInfo.CurrentPlayer
			go func() {
				defer recovery.RecoverPanicWithLabel("BotBrainFromBotRoll")()
				time.Sleep(500 * time.Millisecond)
				MonopolyBotBrain(gameId, curPlayer)
			}()
			return
		}
		return
	}

	dice1 := int32(rand.Intn(6) + 1)
	dice2 := int32(rand.Intn(6) + 1)
	dicePair := &pb.DicePair{Dice1: dice1, Dice2: dice2}

	message := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				DicePair:   dicePair,
				ActionType: "DICE_RESPONSE",
			},
		},
	}

	h := hub.GetHub()
	sendFn := func(m *pb.Message) { MonopolyBroadcast(gameId, m, h, "", "") }
	endTurnFn := func(m *pb.Message, fromKick bool) {
		monopolyEndTurnLogic(ctx, redisClient, gameId, m, fromKick, "")
	}

	ApplyDiceRoll(ctx, redisClient, gameId, &gameInfo, dicePair, true, message, sendFn, endTurnFn)
}
