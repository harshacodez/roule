package gameControllers

import (
	"context"
	"log"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"
	"time"

	"github.com/gofiber/websocket/v2"
)

// KickPlayerFromLobby lets the host remove a player from the lobby before the game starts.
// Lobby kick only: host action, no timer, no voting. For in-game removal (votekick, timer),
// see kick.go — VoteKickPlayer and KickTimerHandler.
func KickPlayerFromLobby(c *websocket.Conn, message *pb.Message) error {
	ctx := context.Background()
	h := hub.GetHub()
	redisClient := config.GetRedisClient()
	gameId := c.Params("id")

	// Acquire lock
	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("KickPlayerFromLobby: Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	// Get game from Redis
	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("KickPlayerFromLobby: Could not get game %s: %v", gameId, err)
		return nil
	}

	var gameInfo pb.GameInfo
	if err := helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("KickPlayerFromLobby: Could not unmarshal game %s: %v", gameId, err)
		return nil
	}

	// Get the user making the request
	user, ok := c.Locals("user").(models.User)
	if !ok {
		log.Printf("KickPlayerFromLobby: User not found in context")
		return nil
	}

	// Check if game has already started
	if gameInfo.DidStart {
		errorMessage := helpers.ErrorHelper("Cannot kick", "Cannot kick players after the game has started")
		msg := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}
		msgB, _ := helpers.MarshalProto(msg)
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   msgB,
			TargetUID: user.UID,
		})
		return nil
	}

	// Check if the user is the host
	if gameInfo.Host != user.UID {
		errorMessage := helpers.ErrorHelper("Not authorized", "Only the host can kick players from the lobby")
		msg := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}
		msgB, _ := helpers.MarshalProto(msg)
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   msgB,
			TargetUID: user.UID,
		})
		return nil
	}

	// Get the player to kick from the message
	kickedPlayerUid := message.GetGameInfo().GetDisconnectedPlayer()
	if kickedPlayerUid == "" {
		log.Printf("KickPlayerFromLobby: No player specified to kick")
		return nil
	}

	// Cannot kick yourself (the host)
	if kickedPlayerUid == user.UID {
		errorMessage := helpers.ErrorHelper("Invalid action", "You cannot kick yourself from the game")
		msg := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}
		msgB, _ := helpers.MarshalProto(msg)
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   msgB,
			TargetUID: user.UID,
		})
		return nil
	}

	// Find and remove the player from the players list
	var newPlayers []*pb.Player
	var playerFound bool
	for _, player := range gameInfo.Players {
		if player.Uid == kickedPlayerUid {
			playerFound = true
			continue // Skip this player (remove them)
		}
		newPlayers = append(newPlayers, player)
	}

	if !playerFound {
		errorMessage := helpers.ErrorHelper("Player not found", "The player you are trying to kick is not in the lobby")
		msg := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}
		msgB, _ := helpers.MarshalProto(msg)
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   msgB,
			TargetUID: user.UID,
		})
		return nil
	}

	// Update the players list
	gameInfo.Players = newPlayers

	// Update remaining players count
	if gameInfo.RemainingPlayers != nil {
		remaining := *gameInfo.RemainingPlayers + 1
		gameInfo.RemainingPlayers = &remaining
	}

	// Save updated game state to Redis
	gameBytes, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		log.Printf("KickPlayerFromLobby: Could not marshal game %s: %v", gameId, err)
		return nil
	}

	if err := redisClient.Set(ctx, gameId, gameBytes, 4*time.Hour).Err(); err != nil {
		log.Printf("KickPlayerFromLobby: Could not save game %s: %v", gameId, err)
		return nil
	}

	// Update indices for efficient searching
	if err := helpers.MaintainGameIndices(ctx, redisClient, gameId, &gameInfo); err != nil {
		log.Printf("KickPlayerFromLobby: Warning: Failed to maintain indices for game %s: %v", gameId, err)
	}

	// Broadcast the kick to all players
	kickResponse := &pb.Message{
		Payload: &pb.Message_GameInfo{
			GameInfo: &pb.GameInfo{
				MessageType:        "KICK_PLAYER_RESPONSE",
				DisconnectedPlayer: kickedPlayerUid,
				Players:            gameInfo.Players,
				Host:               gameInfo.Host,
			},
		},
	}

	msgB, err := helpers.MarshalProto(kickResponse)
	if err != nil {
		log.Printf("KickPlayerFromLobby: Could not marshal kick response: %v", err)
		return nil
	}

	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: msgB,
	})

	log.Printf("KickPlayerFromLobby: Player %s was kicked from game %s by host %s", kickedPlayerUid, gameId, user.UID)

	return nil
}
