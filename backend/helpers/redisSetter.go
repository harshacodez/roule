package helpers

import (
	"context"
	"roule/config"
	pb "roule/proto"
	"time"
)

func SetRedis(ctx context.Context, gameId string, gameInfo *pb.GameInfo) error {
	redisClient := config.GetRedisClient()
	gameInfoB, err := MarshalProto(gameInfo)
	if err != nil {
		return err
	}
	return redisClient.Set(ctx, gameId, string(gameInfoB), 4*time.Hour).Err()
}
