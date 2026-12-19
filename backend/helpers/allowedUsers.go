package helpers

import (
	"context"
	"encoding/json"
	"roule/config"
	"time"
)

type GameData struct {
	ID           string    `json:"id"`
	Host         string    `json:"creator"`
	CreatedAt    time.Time `json:"created_at"`
	AllowedUsers []string  `json:"allowedUsers"`
}

func AddAllowedUser(gameId string, userId string) error {
	redisClient := config.GetRedisClient()
	game, err := redisClient.Get(context.Background(), gameId).Result()
	if err != nil {
		return err
	}

	var gameData GameData
	err = json.Unmarshal([]byte(game), &gameData)
	if err != nil {
		return err
	}

	gameData.AllowedUsers = append(gameData.AllowedUsers, userId)

	b, err := json.Marshal(gameData)
	if err != nil {
		return err
	}

	err = redisClient.Set(context.Background(), gameId, b, 4*time.Hour).Err()
	if err != nil {
		return err
	}

	return nil
}
