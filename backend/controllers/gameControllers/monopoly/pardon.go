package monopoly

import (
	"context"
	"log"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"

	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
	"github.com/thoas/go-funk"
)

func Pardon(c *websocket.Conn, message *pb.Message, ctx context.Context, redisClient *redis.Client) error {
	gameId := c.Params("id")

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

	currentPlayer := gameInfo.CurrentPlayer
	if currentPlayer != nil && *currentPlayer != c.Locals("user").(models.User).UID {
		errorMessage := helpers.ErrorHelper("Error", "It's not your turn to pardon")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: c.Locals("user").(models.User).UID,
		})
		return nil
	}

	var pardonCardCheck bool

	for _, player := range gameInfo.Players {
		if player.Uid == *currentPlayer {
			pardonCardCheck = funk.Contains(player.Owns, 420)
			break
		}
	}

	if !pardonCardCheck {
		errorMessage := helpers.ErrorHelper("Error", "You don't have the pardon card")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: c.Locals("user").(models.User).UID,
		})
		return nil
	}

	// Remove pardon card from player's inventory
	for _, player := range gameInfo.Players {
		if player.Uid == *currentPlayer {
			player.Owns = funk.Filter(player.Owns, func(o int32) bool {
				return o != 420
			}).([]int32)
		}
	}

	// Reset jail aggregate
	for _, JA := range gameInfo.JailAggregate {
		if JA.PlayerUid == *currentPlayer {
			JA.Aggregate = 0
			break
		}
	}

	// Remove player from jailed players list
	gameInfo.JailedPlayers = funk.Filter(gameInfo.JailedPlayers, func(jp string) bool {
		return jp != *currentPlayer
	}).([]string)

	helpers.SetRedis(ctx, gameId, &gameInfo)

	returnMessage := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "PARDON_RESPONSE",
			},
		},
	}
	returnMessageB, err := helpers.MarshalProto(returnMessage)
	if err != nil {
		return err
	}
	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:    gameId,
		Payload:   returnMessageB,
		TargetUID: c.Locals("user").(models.User).UID,
	})
	return nil
}

func PayForPardon(c *websocket.Conn, message *pb.Message) error {
	return nil
}
