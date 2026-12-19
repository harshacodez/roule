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
	"github.com/redis/go-redis/v9"
	"github.com/thoas/go-funk"
	"google.golang.org/protobuf/proto"
)

func EndTurn(c *websocket.Conn) error {
	ctx := context.Background()

	gameId := c.Params("id")

	redisClient := config.GetRedisClient()

	h := hub.GetHub()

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

	playerUid := c.Locals("user").(models.User).UID

	return EndTurnCore(ctx, h, redisClient, gameId, playerUid, &gameInfo)
}

func EndTurnCore(ctx context.Context, h *hub.Hub, redisClient *redis.Client, gameId string, playerUid string, gameInfo *pb.GameInfo) error {
	// Only the current player can end their turn.
	if gameInfo.GetCurrentPlayer() != playerUid {
		errorMessage := helpers.ErrorHelper("Error", "It's not your turn to end")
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
			TargetUID: playerUid,
		})
		return nil
	}

	// Guard against nil pointers for LastPlayedPlayer / LastDrawnPlayer.
	if gameInfo.LastPlayedPlayer == nil {
		gameInfo.LastPlayedPlayer = proto.String("")
	}
	if gameInfo.LastDrawnPlayer == nil {
		gameInfo.LastDrawnPlayer = proto.String("")
	}

	// Require that the player has either played or drawn this turn.
	if *gameInfo.LastPlayedPlayer != playerUid {
		if *gameInfo.LastDrawnPlayer != playerUid {
			errorMessage := helpers.ErrorHelper("Error", "You need to play a card first")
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
				TargetUID: playerUid,
			})
			return nil
		}
	}

	if gameInfo.PlusAggregate > 0 && *gameInfo.LastPlayedPlayer != playerUid {
		errorMessage := helpers.ErrorHelper("Error", "You need to draw cards first")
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
			TargetUID: playerUid,
		})
		return nil
	}

	// At this point the current player is legitimately ending their turn.
	// If there was an active vote to kick them, cancel the kick timer and
	// clear any votes targeting this player to prevent abuse.
	helpers.Timers().CancelByGameAndType(gameId, "kick")
	for i := range gameInfo.Players {
		if gameInfo.Players[i].Uid == playerUid {
			gameInfo.Players[i].VotedPlayers = []string{}
			break
		}
	}

	//SKIP LOGIC

	nextPlayer, skippedPlayersList := helpers.UnoNextPlayer(gameInfo.Players, gameInfo.SkippedPlayers, gameInfo.GetCurrentPlayer(), *gameInfo.ClockWise, gameInfo.WinnerList)

	if len(skippedPlayersList) > 0 {
		filteredPlayers := funk.Filter(gameInfo.SkippedPlayers, func(s string) bool {
			return !funk.Contains(skippedPlayersList, s)
		})
		gameInfo.SkippedPlayers = filteredPlayers.([]string)
	}

	gameInfo.CurrentPlayer = &nextPlayer

	// New turn is starting: reset turn-scoped markers so they don't leak across turns.
	gameInfo.LastPlayedPlayer = proto.String("")
	gameInfo.LastDrawnPlayer = proto.String("")
	redisClient.Del(ctx, "drawn:"+gameId+":"+playerUid)

	updatedGame, err := helpers.MarshalProto(gameInfo)
	if err != nil {
		log.Printf("Could not marshal game %s: %v", gameId, err)
		return nil
	}

	err = redisClient.Set(ctx, gameId, updatedGame, 0).Err()
	if err != nil {
		log.Printf("Could not set game %s: %v", gameId, err)
		return nil
	}

	returnMessage := &pb.Message{
		Payload: &pb.Message_Uno{
			Uno: &pb.Uno{
				ActionType: "END_TURN_RESPONSE",
				NextPlayer: &nextPlayer,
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

	if helpers.TryApplyAutoFinishWhenOnlyBotsRemain(gameInfo) {
		updatedGame2, mErr := helpers.MarshalProto(gameInfo)
		if mErr != nil {
			log.Printf("EndTurnCore: Could not marshal game %s: %v", gameId, mErr)
			return nil
		}
		if err := redisClient.Set(ctx, gameId, updatedGame2, 0).Err(); err != nil {
			log.Printf("EndTurnCore: Could not set redis after auto-finish %s: %v", gameId, err)
			return nil
		}
		helpers.SaveGameResult(ctx, gameId, gameInfo)
		endGameMsg := &pb.Message{
			Payload: &pb.Message_Uno{
				Uno: &pb.Uno{ActionType: "END_GAME_RESPONSE"},
			},
		}
		if endB, eErr := helpers.MarshalProto(endGameMsg); eErr == nil {
			h.Broadcast(ctx, hub.BroadcastRequest{GameID: gameId, Payload: endB})
		}
		return nil
	}

	MaybeScheduleUnoBotPlay(gameId, gameInfo)
	return nil
}

func UnoEndTurnWithGameId(c *websocket.Conn, gameId string, ctx context.Context, redisClient *redis.Client, fromKick bool) error {
	h := hub.GetHub()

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

	nextPlayer, skippedPlayersList := helpers.UnoNextPlayer(gameInfo.Players, gameInfo.SkippedPlayers, gameInfo.GetCurrentPlayer(), *gameInfo.ClockWise, gameInfo.WinnerList)

	if len(skippedPlayersList) > 0 {
		filteredPlayers := funk.Filter(gameInfo.SkippedPlayers, func(s string) bool {
			return !funk.Contains(skippedPlayersList, s)
		})
		gameInfo.SkippedPlayers = filteredPlayers.([]string)
	}

	gameInfo.CurrentPlayer = &nextPlayer

	// Clears votes inside gameInfo
	for i := range gameInfo.Players {
		gameInfo.Players[i].VotedPlayers = []string{}
	}

	gameInfo.LastPlayedPlayer = proto.String("")
	gameInfo.LastDrawnPlayer = proto.String("")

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

	returnMessage := &pb.Message{
		Payload: &pb.Message_Uno{
			Uno: &pb.Uno{
				ActionType: "END_TURN_RESPONSE",
				NextPlayer: &nextPlayer,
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

	if helpers.TryApplyAutoFinishWhenOnlyBotsRemain(&gameInfo) {
		updatedGame, mErr := helpers.MarshalProto(&gameInfo)
		if mErr != nil {
			log.Printf("UnoEndTurnWithGameId: Could not marshal game %s: %v", gameId, mErr)
			return nil
		}
		if err := redisClient.Set(ctx, gameId, updatedGame, 0).Err(); err != nil {
			log.Printf("UnoEndTurnWithGameId: Could not set redis after auto-finish %s: %v", gameId, err)
			return nil
		}
		helpers.SaveGameResult(ctx, gameId, &gameInfo)
		endGameMsg := &pb.Message{
			Payload: &pb.Message_Uno{
				Uno: &pb.Uno{ActionType: "END_GAME_RESPONSE"},
			},
		}
		if endB, eErr := helpers.MarshalProto(endGameMsg); eErr == nil {
			h.Broadcast(ctx, hub.BroadcastRequest{GameID: gameId, Payload: endB})
		}
		return nil
	}

	MaybeScheduleUnoBotPlay(gameId, &gameInfo)
	return nil
}
