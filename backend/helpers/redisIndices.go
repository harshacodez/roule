package helpers

import (
	"context"
	pb "roule/proto"
	"time"

	"github.com/redis/go-redis/v9"
)

// MaintainGameIndices updates Redis indices for efficient game searching
func MaintainGameIndices(ctx context.Context, client *redis.Client, gameID string, gameInfo *pb.GameInfo) error {
	pipeline := client.Pipeline()

	// Add to game type index
	gameTypeKey := "index:gameType:" + gameInfo.GameType
	pipeline.SAdd(ctx, gameTypeKey, gameID)

	// Add to appropriate didStart index
	if gameInfo.DidStart {
		pipeline.SRem(ctx, "index:didStart:false", gameID)
		pipeline.SAdd(ctx, "index:didStart:true", gameID)
	} else {
		pipeline.SRem(ctx, "index:didStart:true", gameID)
		pipeline.SAdd(ctx, "index:didStart:false", gameID)
	}

	// Add to isPrivate index (bot mode games are never in the public pool)
	if gameInfo.IsPrivate {
		pipeline.SRem(ctx, "index:isPrivate:false", gameID)
		pipeline.SAdd(ctx, "index:isPrivate:true", gameID)
	} else if !gameInfo.IsBotMode {
		pipeline.SRem(ctx, "index:isPrivate:true", gameID)
		pipeline.SAdd(ctx, "index:isPrivate:false", gameID)
	} else {
		pipeline.SRem(ctx, "index:isPrivate:true", gameID)
		pipeline.SRem(ctx, "index:isPrivate:false", gameID)
	}

	// Add to isBotMode index (so we can exclude bot games from public matchmaking)
	if gameInfo.IsBotMode {
		pipeline.SAdd(ctx, "index:isBotMode:true", gameID)
		pipeline.SRem(ctx, "index:isBotMode:false", gameID)
	} else {
		pipeline.SRem(ctx, "index:isBotMode:true", gameID)
		pipeline.SAdd(ctx, "index:isBotMode:false", gameID)
	}

	// Optionally add index for games with available slots
	if !gameInfo.DidStart {
		// Calculate remaining slots
		remainingSlots := int32(0)
		if gameInfo.RemainingPlayers != nil {
			remainingSlots = *gameInfo.RemainingPlayers
		} else {
			remainingSlots = gameInfo.MaxPlayers - int32(len(gameInfo.Players))
		}

		if remainingSlots > 0 {
			pipeline.SAdd(ctx, "index:hasSlots:true", gameID)
			pipeline.SRem(ctx, "index:hasSlots:false", gameID)
		} else {
			pipeline.SRem(ctx, "index:hasSlots:true", gameID)
			pipeline.SAdd(ctx, "index:hasSlots:false", gameID)
		}
	}

	// Set expiration on all indices to match game expiration
	pipeline.Expire(ctx, gameTypeKey, 4*time.Hour)
	pipeline.Expire(ctx, "index:didStart:true", 4*time.Hour)
	pipeline.Expire(ctx, "index:didStart:false", 4*time.Hour)
	pipeline.Expire(ctx, "index:isPrivate:true", 4*time.Hour)
	pipeline.Expire(ctx, "index:isPrivate:false", 4*time.Hour)
	pipeline.Expire(ctx, "index:isBotMode:true", 4*time.Hour)
	pipeline.Expire(ctx, "index:isBotMode:false", 4*time.Hour)
	pipeline.Expire(ctx, "index:hasSlots:true", 4*time.Hour)
	pipeline.Expire(ctx, "index:hasSlots:false", 4*time.Hour)

	// Execute pipeline
	_, err := pipeline.Exec(ctx)
	return err
}

// RemoveGameFromIndices removes a game from all indices (used during game termination)
func RemoveGameFromIndices(ctx context.Context, client *redis.Client, gameID string, gameInfo *pb.GameInfo) error {
	pipeline := client.Pipeline()

	// Remove from game type index
	gameTypeKey := "index:gameType:" + gameInfo.GameType
	pipeline.SRem(ctx, gameTypeKey, gameID)

	// Remove from didStart indices
	pipeline.SRem(ctx, "index:didStart:true", gameID)
	pipeline.SRem(ctx, "index:didStart:false", gameID)

	// Remove from isPrivate indices
	pipeline.SRem(ctx, "index:isPrivate:true", gameID)
	pipeline.SRem(ctx, "index:isPrivate:false", gameID)

	// Remove from isBotMode indices
	pipeline.SRem(ctx, "index:isBotMode:true", gameID)
	pipeline.SRem(ctx, "index:isBotMode:false", gameID)

	// Remove from hasSlots indices
	pipeline.SRem(ctx, "index:hasSlots:true", gameID)
	pipeline.SRem(ctx, "index:hasSlots:false", gameID)

	_, err := pipeline.Exec(ctx)
	return err
}

// UpdateRemainingPlayers recalculates and updates remaining player slots
func UpdateRemainingPlayers(ctx context.Context, client *redis.Client, gameID string) error {
	// Get the game data
	gameData, err := client.Get(ctx, gameID).Result()
	if err != nil {
		return err
	}

	// Unmarshal the protobuf data
	var gameInfo pb.GameInfo
	if err := UnmarshalProto([]byte(gameData), &gameInfo); err != nil {
		return err
	}

	// Calculate remaining slots with safety check
	remainingSlots := gameInfo.MaxPlayers - int32(len(gameInfo.Players))
	if remainingSlots < 0 {
		remainingSlots = 0 // Safety check
	}

	// Update the field
	gameInfo.RemainingPlayers = &remainingSlots

	// Marshal the updated game info
	updatedData, err := MarshalProto(&gameInfo)
	if err != nil {
		return err
	}

	// Update game data and indices
	pipeline := client.Pipeline()
	pipeline.Set(ctx, gameID, updatedData, 4*time.Hour)

	// Call MaintainGameIndices to update the indices
	err = MaintainGameIndices(ctx, client, gameID, &gameInfo)

	return err
}
