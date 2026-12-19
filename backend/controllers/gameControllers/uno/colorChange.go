package uno

import (
	"context"
	"log"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	pb "roule/proto"

	"github.com/gofiber/websocket/v2"
	"github.com/thoas/go-funk"
	"google.golang.org/protobuf/proto"
)

func ColorChange(c *websocket.Conn, message *pb.Message) error {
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

	currentColor := message.GetUno().GetCurrentColor()

	gameInfo.CurrentColor = proto.String(currentColor)

	nextPlayer, skippedPlayersList := helpers.UnoNextPlayer(gameInfo.Players, gameInfo.SkippedPlayers, *gameInfo.CurrentPlayer, *gameInfo.ClockWise, gameInfo.WinnerList)
	if len(skippedPlayersList) > 0 {
		filteredPlayers := funk.Filter(gameInfo.SkippedPlayers, func(s string) bool {
			return !funk.Contains(skippedPlayersList, s)
		})
		gameInfo.SkippedPlayers = filteredPlayers.([]string)
	}
	gameInfo.CurrentPlayer = &nextPlayer

	gameInfo.ShowColorGrid = false

	raw, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		log.Printf("Could not marshal game %s: %v", gameId, err)
		return nil
	}
	err = redisClient.Set(ctx, gameId, string(raw), 0).Err()
	if err != nil {
		log.Printf("Could not set game %s: %v", gameId, err)
		return nil
	}

	returnMessage := &pb.Message{
		Payload: &pb.Message_Uno{
			Uno: &pb.Uno{
				ActionType:   "COLOR_CHANGE_RESPONSE",
				CurrentColor: &currentColor,
				NextPlayer:   gameInfo.CurrentPlayer,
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

	MaybeScheduleUnoBotPlay(gameId, &gameInfo)
	return nil
}
