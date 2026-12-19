package helpers

import (
	"context"
	"errors"
	"log"
	pb "roule/proto"

	"github.com/redis/go-redis/v9"
)

// OptimisticUpdate runs a Redis WATCH transaction.
// During mutate(gameInfo), DO NOT broadcast to the hub directly and DO NOT call redisClient.Set().
// Instead, return any broadcasts you wish to make from mutate(), and OptimisticUpdate will execute
// the broadcasts ONLY after successfully committing the state.
func OptimisticUpdate(ctx context.Context, client *redis.Client, gameId string, mutate func(*pb.GameInfo) error) (*pb.GameInfo, error) {
	key := gameId
	maxRetries := 5

	var gameInfo pb.GameInfo

	for i := 0; i < maxRetries; i++ {
		err := client.Watch(ctx, func(tx *redis.Tx) error {
			gameData, err := tx.Get(ctx, key).Result()
			if err != nil && err != redis.Nil {
				return err
			}

			if err != redis.Nil {
				// Clear out previous state before unmarshal, just in case
				gameInfo = pb.GameInfo{}
				err = UnmarshalProto([]byte(gameData), &gameInfo)
				if err != nil {
					return err
				}
			} else {
				// If Game didn't exist, we might be creating it.
				gameInfo = pb.GameInfo{}
			}

			// Mutate state logic
			err = mutate(&gameInfo)
			if err != nil {
				// Abort transaction
				return err
			}

			raw, err := MarshalProto(&gameInfo)
			if err != nil {
				return err
			}

			// Execute Transaction Pipeline
			_, err = tx.TxPipelined(ctx, func(pipe redis.Pipeliner) error {
				pipe.Set(ctx, key, string(raw), 0)
				return nil
			})
			return err
		}, key)

		if errors.Is(err, redis.TxFailedErr) {
			// Optimistic lock lost. Retry!
			log.Printf("Collision detected for game %s. Retrying... (%d/%d)", gameId, i+1, maxRetries)
			continue
		} else if err != nil {
			return nil, err
		}

		// Success
		return &gameInfo, nil
	}

	return nil, errors.New("optimistic update failed for " + gameId + " after multiple retries")
}
