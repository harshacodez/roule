package gameControllers

import (
	"context"
	"log"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	"roule/metrics"
	"roule/models"
	pb "roule/proto"
	"time"

	"github.com/gofiber/websocket/v2"
)

// LeaveLobby handles a player voluntarily leaving the lobby before the game starts
func LeaveLobby(c *websocket.Conn, message *pb.Message) error {
	ctx := context.Background()
	h := hub.GetHub()
	redisClient := config.GetRedisClient()
	gameId := c.Params("id")

	// Acquire lock
	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("LeaveLobby: Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	// Get game from Redis
	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("LeaveLobby: Could not get game %s: %v", gameId, err)
		return nil
	}

	var gameInfo pb.GameInfo
	if err := helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("LeaveLobby: Could not unmarshal game %s: %v", gameId, err)
		return nil
	}

	metrics.RecordGameLeaveAttempt(ctx, gameId, &gameInfo)

	// Get the user making the request
	user, ok := c.Locals("user").(models.User)
	if !ok {
		log.Printf("LeaveLobby: User not found in context")
		return nil
	}

	// Check if game has already started
	if gameInfo.DidStart {
		errorMessage := helpers.ErrorHelper("Cannot leave", "Cannot leave the lobby after the game has started")
		metrics.RecordGameLeaveFailed(ctx, gameId, &gameInfo, "game_already_started")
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

	// If the host is leaving, check for other players first
	if gameInfo.Host == user.UID {
		// Find other connected players (excluding the leaving host)
		var otherPlayers []*pb.Player
		for _, player := range gameInfo.Players {
			if player.GetUid() != user.UID {
				otherPlayers = append(otherPlayers, player)
			}
		}

		if len(otherPlayers) > 0 {
			// Transfer host to the first available non-bot player
			var newHostUid string
			for _, p := range otherPlayers {
				if !p.IsBot {
					newHostUid = p.GetUid()
					break
				}
			}

			if newHostUid != "" {
				gameInfo.Host = newHostUid
				log.Printf("LeaveLobby: Host transferred from %s to %s", user.UID, newHostUid)

				// Update the players list (remove leaving host)
				gameInfo.Players = otherPlayers

				// Update remaining players count
				if gameInfo.RemainingPlayers != nil {
					remaining := *gameInfo.RemainingPlayers + 1
					gameInfo.RemainingPlayers = &remaining
				} else {
					remaining := gameInfo.MaxPlayers - int32(len(otherPlayers))
					if remaining < 0 {
						remaining = 0
					}
					gameInfo.RemainingPlayers = &remaining
				}

				// Save updated game state to Redis
				gameBytes, err := helpers.MarshalProto(&gameInfo)
				if err != nil {
					log.Printf("LeaveLobby: Could not marshal game %s: %v", gameId, err)
					return nil
				}

				if err := redisClient.Set(ctx, gameId, gameBytes, 4*time.Hour).Err(); err != nil {
					log.Printf("LeaveLobby: Could not save game %s: %v", gameId, err)
					return nil
				}

				// Broadcast leave response with new host info
				leaveResponse := &pb.Message{
					Payload: &pb.Message_GameInfo{
						GameInfo: &pb.GameInfo{
							MessageType:        "LEAVE_LOBBY_RESPONSE",
							DisconnectedPlayer: user.UID,
							Players:            gameInfo.Players,
							Host:               gameInfo.Host,
						},
					},
				}

				msgB, err := helpers.MarshalProto(leaveResponse)
				if err != nil {
					log.Printf("LeaveLobby: Could not marshal leave response: %v", err)
					return nil
				}

				h.Broadcast(ctx, hub.BroadcastRequest{
					GameID:  gameId,
					Payload: msgB,
				})

				log.Printf("LeaveLobby: Host %s left game %s lobby, new host: %s", user.UID, gameId, newHostUid)
				metrics.RecordGameLeaveSuccess(ctx, gameId, &gameInfo)
				return nil

			}
		}

		// No other human players - delete the entire game
		log.Printf("LeaveLobby: Host %s leaving and no other human players - deleting game %s", user.UID, gameId)

		// Delete the game from Redis
		metrics.RecordGameTermination(ctx, gameId, &gameInfo, "leave_lobby_host_delete")
		if err := redisClient.Del(ctx, gameId).Err(); err != nil {
			log.Printf("LeaveLobby: error deleting game from redis: %v", err)
		}

		// Remove from indices
		helpers.RemoveGameFromIndices(ctx, redisClient, gameId, &gameInfo)

		// Notify all players that the game was deleted
		deleteResponse := &pb.Message{
			Payload: &pb.Message_GameInfo{
				GameInfo: &pb.GameInfo{
					MessageType: "GAME_DELETED_RESPONSE",
					GameId:      gameId,
				},
			},
		}

		deleteMsg, err := helpers.MarshalProto(deleteResponse)
		if err != nil {
			log.Printf("LeaveLobby: error marshalling game deleted response: %v", err)
		} else {
			h.Broadcast(ctx, hub.BroadcastRequest{
				GameID:  gameId,
				Payload: deleteMsg,
			})
		}

		return nil
	}

	// Non-host player leaving - find and remove them from the players list
	var newPlayers []*pb.Player
	var playerFound bool
	for _, player := range gameInfo.Players {
		if player.Uid == user.UID {
			playerFound = true
			continue // Skip this player (remove them)
		}
		newPlayers = append(newPlayers, player)
	}

	if !playerFound {
		// Player wasn't in the lobby anyway
		log.Printf("LeaveLobby: Player %s was not in the lobby for game %s", user.UID, gameId)
		return nil
	}

	// Update the players list
	gameInfo.Players = newPlayers

	// Check if any real (non-bot) players remain; if not, delete the game
	hasRealPlayer := false
	for _, p := range gameInfo.Players {
		if !p.IsBot {
			hasRealPlayer = true
			break
		}
	}

	if !hasRealPlayer {
		// No real players left - delete the game
		log.Printf("LeaveLobby: Last real player %s left game %s - deleting game (only bots remain)", user.UID, gameId)

		metrics.RecordGameTermination(ctx, gameId, &gameInfo, "leave_lobby_last_real_player_delete")
		if err := redisClient.Del(ctx, gameId).Err(); err != nil {
			log.Printf("LeaveLobby: error deleting game from redis: %v", err)
		}

		helpers.RemoveGameFromIndices(ctx, redisClient, gameId, &gameInfo)

		deleteResponse := &pb.Message{
			Payload: &pb.Message_GameInfo{
				GameInfo: &pb.GameInfo{
					MessageType: "GAME_DELETED_RESPONSE",
					GameId:      gameId,
				},
			},
		}

		deleteMsg, err := helpers.MarshalProto(deleteResponse)
		if err != nil {
			log.Printf("LeaveLobby: error marshalling game deleted response: %v", err)
		} else {
			h.Broadcast(ctx, hub.BroadcastRequest{
				GameID:  gameId,
				Payload: deleteMsg,
			})
		}

		return nil
	}

	// Update remaining players count
	if gameInfo.RemainingPlayers != nil {
		remaining := *gameInfo.RemainingPlayers + 1
		gameInfo.RemainingPlayers = &remaining
	}

	// Save updated game state to Redis
	gameBytes, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		log.Printf("LeaveLobby: Could not marshal game %s: %v", gameId, err)
		return nil
	}

	if err := redisClient.Set(ctx, gameId, gameBytes, 4*time.Hour).Err(); err != nil {
		log.Printf("LeaveLobby: Could not save game %s: %v", gameId, err)
		return nil
	}

	// Update indices for efficient searching
	if err := helpers.MaintainGameIndices(ctx, redisClient, gameId, &gameInfo); err != nil {
		log.Printf("LeaveLobby: Warning: Failed to maintain indices for game %s: %v", gameId, err)
	}

	// Broadcast the leave to all players
	leaveResponse := &pb.Message{
		Payload: &pb.Message_GameInfo{
			GameInfo: &pb.GameInfo{
				MessageType:        "LEAVE_LOBBY_RESPONSE",
				DisconnectedPlayer: user.UID,
				Players:            gameInfo.Players,
				Host:               gameInfo.Host,
			},
		},
	}

	msgB, err := helpers.MarshalProto(leaveResponse)
	if err != nil {
		log.Printf("LeaveLobby: Could not marshal leave response: %v", err)
		return nil
	}

	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: msgB,
	})

	log.Printf("LeaveLobby: Player %s left game %s lobby", user.UID, gameId)
	metrics.RecordGameLeaveSuccess(ctx, gameId, &gameInfo)

	return nil
}
