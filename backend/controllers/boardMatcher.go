package controllers

import (
	"context"
	"log"
	"roule/config"
	"roule/helpers"
	pb "roule/proto"

	"github.com/gofiber/fiber/v2"
	"github.com/redis/go-redis/v9"
)

type BoardConditions struct {
	MaxPlayers int    `json:"max_players"`
	GameType   string `json:"game_type"`
	BoardType  string `json:"board_type"`
}

// MatchBoard finds a suitable game board based on the provided conditions
func MatchBoard(c *fiber.Ctx) error {
	ctx := context.Background()
	boardConditions := BoardConditions{}
	if err := c.BodyParser(&boardConditions); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	redisClient := config.GetRedisClient()

	// Find an unstarted game that matches the conditions
	matchedGameID, err := findGameWithAvailableSlots(ctx, redisClient, boardConditions)
	if err != nil {
		log.Printf("Error finding unstarted game: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to find matching game",
		})
	}

	// Use empty JSON instead of 404 error if no game found - this tells frontend "no match, create new one"
	if matchedGameID == "" {
		return c.Status(fiber.StatusOK).JSON(fiber.Map{
			"gameId": "",
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"gameId": matchedGameID,
	})
}

// findGameWithAvailableSlots finds games that match criteria and have available player slots
func findGameWithAvailableSlots(ctx context.Context, client *redis.Client, conditions BoardConditions) (string, error) {
	// Use Redis set operations for efficient search
	// First check if we can do a direct intersection
	gameTypeKey := "index:gameType:" + conditions.GameType
	gameStatusKey := "index:didStart:false"
	hasSlotsKey := "index:hasSlots:true"
	isPrivateKey := "index:isPrivate:false"
	isBotModeFalseKey := "index:isBotMode:false"

	// Use SINTER to find games that meet all criteria (exclude private and bot-mode games)
	matchingGames, err := client.SInter(ctx, gameTypeKey, gameStatusKey, hasSlotsKey, isPrivateKey, isBotModeFalseKey).Result()
	if err != nil {
		// If indices don't exist yet or there's another error, fall back to scanning
		return fallbackGameSearch(ctx, client, conditions)
	}

	if len(matchingGames) == 0 {
		return "", nil
	}

	// Check each game for maxPlayers condition
	for _, gameID := range matchingGames {
		// Get the game data
		gameData, err := client.Get(ctx, gameID).Result()
		if err != nil {
			log.Printf("Error getting game %s: %v", gameID, err)
			continue
		}

		// Unmarshal the protobuf data
		var gameInfo pb.GameInfo
		if err := helpers.UnmarshalProto([]byte(gameData), &gameInfo); err != nil {
			log.Printf("Error unmarshalling game %s: %v", gameID, err)
			continue
		}

		// Check maxPlayers if specified
		if conditions.MaxPlayers > 0 && gameInfo.MaxPlayers != int32(conditions.MaxPlayers) {
			continue
		}

		// Verify available slots
		remainingSlots := int32(0)
		if gameInfo.RemainingPlayers != nil {
			remainingSlots = *gameInfo.RemainingPlayers
		} else {
			remainingSlots = gameInfo.MaxPlayers - int32(len(gameInfo.Players))
		}

		if remainingSlots > 0 {
			return gameID, nil
		}
	}

	// No matching game found
	return "", nil
}

// Fallback method if Redis indices are not available
func fallbackGameSearch(ctx context.Context, client *redis.Client, conditions BoardConditions) (string, error) {
	var cursor uint64
	var matchedGameID string

	// Use Redis SCAN to efficiently iterate through keys
	for {
		// Get a batch of keys
		keys, nextCursor, err := client.Scan(ctx, cursor, "", 100).Result()
		if err != nil {
			return "", err
		}

		// Process this batch of keys
		for _, key := range keys {
			// Get the game data
			gameData, err := client.Get(ctx, key).Result()
			if err != nil {
				log.Printf("Error getting game %s: %v", key, err)
				continue
			}

			// Unmarshal the protobuf data
			var gameInfo pb.GameInfo
			if err := helpers.UnmarshalProto([]byte(gameData), &gameInfo); err != nil {
				log.Printf("Error unmarshalling game %s: %v", key, err)
				continue
			}

			// Check if the game meets all criteria (exclude private and bot-mode)
			if !gameInfo.DidStart &&
				!gameInfo.IsPrivate &&
				!gameInfo.IsBotMode &&
				gameInfo.GameType == conditions.GameType &&
				(conditions.MaxPlayers == 0 || gameInfo.MaxPlayers == int32(conditions.MaxPlayers)) {

				// Check if there are available slots
				remainingSlots := int32(0)
				if gameInfo.RemainingPlayers != nil {
					remainingSlots = *gameInfo.RemainingPlayers
				} else {
					remainingSlots = gameInfo.MaxPlayers - int32(len(gameInfo.Players))
				}

				if remainingSlots > 0 {
					// Update indices while we're here
					helpers.MaintainGameIndices(ctx, client, key, &gameInfo)

					matchedGameID = key
					break
				}
			}
		}

		// Exit loop if we found a match or finished scanning
		if matchedGameID != "" || nextCursor == 0 {
			break
		}

		// Update cursor for next iteration
		cursor = nextCursor
	}

	return matchedGameID, nil
}
