package monopoly

import (
	"context"
	"roule/config"
	"roule/helpers"
	pb "roule/proto"

	"github.com/gofiber/websocket/v2"
)

func UpgradeCard(c *websocket.Conn, message *pb.Message) error {

	redisClient := config.GetRedisClient()

	gameId := c.Params("id")

	game, err := redisClient.Get(context.Background(), gameId).Result()
	if err != nil {
		return err
	}

	var gameInfo pb.GameInfo

	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		return err
	}

	return nil
}
