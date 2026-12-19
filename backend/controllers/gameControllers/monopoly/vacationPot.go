package monopoly

import (
	"context"
	"roule/config"
	"strconv"
	"time"

	"github.com/redis/go-redis/v9"
)

const redisKeyVacationPotSuffix = ":vacationPot"

// GetVacationPot returns the current vacation pot amount for the game. Returns 0 if key is missing.
func GetVacationPot(ctx context.Context, redisClient *redis.Client, gameId string) int32 {
	key := gameId + redisKeyVacationPotSuffix
	val, err := redisClient.Get(ctx, key).Result()
	if err == redis.Nil {
		return 0
	}
	if err != nil {
		return 0
	}
	n, _ := strconv.ParseInt(val, 10, 32)
	return int32(n)
}

// AddToVacationPot adds amount to the game's vacation pot (e.g. tax, jail fine, card fines). Uses INCRBY so the key is created as 0 if missing.
func AddToVacationPot(ctx context.Context, redisClient *redis.Client, gameId string, amount int) {
	if amount <= 0 {
		return
	}
	key := gameId + redisKeyVacationPotSuffix
	redisClient.IncrBy(ctx, key, int64(amount))
	redisClient.Expire(ctx, key, 4*time.Hour)
}

// ResetVacationPot sets the vacation pot to 0 (e.g. when a player collects it by landing on Vacation).
func ResetVacationPot(ctx context.Context, redisClient *redis.Client, gameId string) {
	key := gameId + redisKeyVacationPotSuffix
	redisClient.Set(ctx, key, "0", 4*time.Hour)
}

func getVacationPotForBroadcast(gameId string) int32 {
	ctx := context.Background()
	redisClient := config.GetRedisClient()
	return GetVacationPot(ctx, redisClient, gameId)
}
