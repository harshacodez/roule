package ludo

import (
	"context"
	"log"
	"roule/helpers"
	"roule/hub"
	pb "roule/proto"

	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
)

func LudoEndTurnWithGameId(c *websocket.Conn, gameId string, ctx context.Context, redisClient *redis.Client, isKick bool) error {
	_ = c
	h := hub.GetHub()

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("LudoEndTurn: Could not get game %s: %v", gameId, err)
		return err
	}

	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		log.Printf("LudoEndTurn: Could not unmarshal game %s: %v", gameId, err)
		return err
	}

	// Reset all turn-specific counters so the next player starts with a clean slate.
	// This is especially critical after a kick: the kicked player may have already
	// rolled (CurrentStage = "MOVE"), and without resetting, the next player's dice
	// button stays disabled on the frontend (it checks currentStage === "ROLL").
	*gameInfo.RollCount = 0
	*gameInfo.MoveCount = 0
	if gameInfo.TurnAggregate != nil {
		*gameInfo.TurnAggregate = 0
	}
	if gameInfo.SixAggregate != nil {
		*gameInfo.SixAggregate = 0
	}
	if gameInfo.LastPlayedPlayer != nil {
		*gameInfo.LastPlayedPlayer = ""
	}
	gameInfo.FirstSixState = nil
	gameInfo.CurrentStage = "ROLL"

	// Clean up previous turn (cancel timers, clear votes)
	CleanUpTurn(&gameInfo, gameId)

	// Find next player (skip kicked, bankrupt, and already-won players)
	nextPlayer := helpers.LudoNextPlayer(gameInfo.Players, *gameInfo.CurrentPlayer, gameInfo.WinnerList)
	gameInfo.CurrentPlayer = &nextPlayer

	err = helpers.SetRedis(ctx, gameId, &gameInfo)
	if err != nil {
		log.Printf("LudoEndTurn: Could not set redis %s: %v", gameId, err)
		return err
	}

	msg := &pb.Message{
		Payload: &pb.Message_Ludo{
			Ludo: &pb.Ludo{
				ActionType:    "END_TURN_RESPONSE",
				CurrentPlayer: nextPlayer,
				// Include CurrentStage so the frontend resets its stage to ROLL,
				// enabling the next player's dice button immediately.
				CurrentStage: "ROLL",
			},
		},
	}

	msgB, err := helpers.MarshalProto(msg)
	if err != nil {
		log.Printf("LudoEndTurn: Could not marshal message %s: %v", gameId, err)
		return err
	}

	// Broadcast
	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: msgB,
	})

	if helpers.TryApplyAutoFinishWhenOnlyBotsRemain(&gameInfo) {
		if err := helpers.SetRedis(ctx, gameId, &gameInfo); err != nil {
			log.Printf("LudoEndTurn: Could not set redis after auto-finish %s: %v", gameId, err)
			return err
		}
		helpers.SaveGameResult(ctx, gameId, &gameInfo)
		endMsg := &pb.Message{
			Payload: &pb.Message_Ludo{
				Ludo: &pb.Ludo{ActionType: "END_GAME_RESPONSE"},
			},
		}
		if endB, mErr := helpers.MarshalProto(endMsg); mErr == nil {
			h.Broadcast(ctx, hub.BroadcastRequest{GameID: gameId, Payload: endB})
		}
		return nil
	}

	// If the next player is a bot, schedule the backend-driven roll.
	// Without this, a kick that lands on a bot player leaves the game permanently stuck.
	MaybeScheduleLudoBotRoll(gameId, &gameInfo)

	return nil
}

func CleanUpTurn(gameInfo *pb.GameInfo, gameId string) {
	// Cancel any active kick timers for this game; if the current player
	// actually completed their turn, they should not be removed.
	helpers.Timers().CancelByGameAndType(gameId, "kick")

	// Clear votes for current player
	if gameInfo.CurrentPlayer != nil {
		for i, player := range gameInfo.Players {
			if player.Uid == *gameInfo.CurrentPlayer {
				gameInfo.Players[i].VotedPlayers = []string{}
				break
			}
		}
	}
}
