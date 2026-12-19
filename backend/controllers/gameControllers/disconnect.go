package gameControllers

import (
	"context"
	"crypto/rand"
	"log"
	"time"

	"roule/config"
	"roule/helpers"
	"roule/hub"
	"roule/metrics"
	pb "roule/proto"

	"github.com/gofiber/fiber/v2"
)

func NotifyDisconnect(h *hub.Hub, client *hub.Client) {
	if h == nil || client == nil || client.GameID == "" || client.UID == "" {
		return
	}

	// Guard against the reconnect race: when a player opens a new WebSocket
	// connection, the hub closes the old one and registers the new one.  The
	// old goroutine's defer then fires NotifyDisconnect – but by that point the
	// new client is already active in the hub under the same UID.  If we let
	// this run it would overwrite the reconnected IsOnline=true back to false
	// and broadcast a spurious DISCONNECT_RESPONSE after the RECONNECT_RESPONSE.
	//
	// IsActiveClient returns true only when this exact client pointer is still
	// the registered connection for the UID.  If a new connection has replaced
	// it, IsActiveClient returns false and we bail out.
	if !h.IsActiveClient(client.UID, client) {
		log.Printf("[disconnect] Skipping stale disconnect for uid=%s game=%s: a newer connection is already active", client.UID, client.GameID)
		return
	}

	redisClient := config.GetRedisClient()
	ctx := context.Background()

	lock, err := helpers.Lock(ctx, redisClient, client.GameID)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", client.GameID, err)
		return
	}
	defer lock.Unlock(ctx)

	// Get the game from redis
	gameJSON, err := redisClient.Get(ctx, client.GameID).Bytes()

	var gameInfo pb.GameInfo
	hostUpdate := ""
	if err != nil {
		log.Printf("error getting game state from redis: %v", err)
	} else {
		if err := helpers.UnmarshalProto(gameJSON, &gameInfo); err != nil {
			log.Printf("error unmarshalling game state: %v", err)
		} else {
			playerUpdated := false

			// If game hasn't started, handle player leaving
			if !gameInfo.DidStart {
				// If the host is disconnecting, check for other players first
				if gameInfo.Host == client.UID {
					// Find other connected players (excluding the disconnecting host)
					var otherPlayers []*pb.Player
					for _, player := range gameInfo.Players {
						if player.GetUid() != client.UID {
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
							hostUpdate = newHostUid
							log.Printf("Host transferred from %s to %s (pre-game disconnect)", client.UID, newHostUid)

							// Remove the disconnecting host from players list
							gameInfo.Players = otherPlayers
							playerUpdated = true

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

							log.Printf("Host %s removed from lobby, new host is %s for game %s", client.UID, newHostUid, client.GameID)
						} else {
							// No human players left - delete the game
							log.Printf("Host %s disconnected and no other human players - deleting game %s", client.UID, client.GameID)

							// Delete the game from Redis
							metrics.RecordGameTermination(ctx, client.GameID, &gameInfo, "disconnect")
							if err := redisClient.Del(ctx, client.GameID).Err(); err != nil {
								log.Printf("error deleting game from redis: %v", err)
							}

							// Remove from indices
							helpers.RemoveGameFromIndices(ctx, redisClient, client.GameID, &gameInfo)

							// Notify all players that the game was deleted
							deleteResponse := &pb.Message{
								Payload: &pb.Message_GameInfo{
									GameInfo: &pb.GameInfo{
										MessageType: "GAME_DELETED_RESPONSE",
										GameId:      client.GameID,
									},
								},
							}

							deleteMsg, err := helpers.MarshalProto(deleteResponse)
							if err != nil {
								log.Printf("error marshalling game deleted response: %v", err)
							} else {
								h.Broadcast(ctx, hub.BroadcastRequest{
									GameID:  client.GameID,
									Payload: deleteMsg,
								})
							}

							return // Exit early, game is deleted
						}
					} else {
						// No other players - delete the entire game
						log.Printf("Host %s disconnected and no other players - deleting game %s", client.UID, client.GameID)

						// Delete the game from Redis
						metrics.RecordGameTermination(ctx, client.GameID, &gameInfo, "disconnect")
						if err := redisClient.Del(ctx, client.GameID).Err(); err != nil {
							log.Printf("error deleting game from redis: %v", err)
						}

						// Remove from indices
						helpers.RemoveGameFromIndices(ctx, redisClient, client.GameID, &gameInfo)

						// Notify all players that the game was deleted
						deleteResponse := &pb.Message{
							Payload: &pb.Message_GameInfo{
								GameInfo: &pb.GameInfo{
									MessageType: "GAME_DELETED_RESPONSE",
									GameId:      client.GameID,
								},
							},
						}

						deleteMsg, err := helpers.MarshalProto(deleteResponse)
						if err != nil {
							log.Printf("error marshalling game deleted response: %v", err)
						} else {
							h.Broadcast(ctx, hub.BroadcastRequest{
								GameID:  client.GameID,
								Payload: deleteMsg,
							})
						}

						return // Exit early, game is deleted
					}
				} else {
					// Non-host player disconnecting - remove them from the players list
					var newPlayers []*pb.Player
					for _, player := range gameInfo.Players {
						if player.GetUid() == client.UID {
							playerUpdated = true
							continue // Skip this player (remove them)
						}
						newPlayers = append(newPlayers, player)
					}

					if playerUpdated {
						gameInfo.Players = newPlayers

						// Check if any real (non-bot) players remain; if not, delete the game
						hasRealPlayer := false
						for _, p := range newPlayers {
							if !p.IsBot {
								hasRealPlayer = true
								break
							}
						}

						if !hasRealPlayer {
							// No real players left - delete the game
							log.Printf("Last real player %s disconnected from game %s - deleting game (only bots remain)", client.UID, client.GameID)

							metrics.RecordGameTermination(ctx, client.GameID, &gameInfo, "disconnect")
							if err := redisClient.Del(ctx, client.GameID).Err(); err != nil {
								log.Printf("error deleting game from redis: %v", err)
							}

							helpers.RemoveGameFromIndices(ctx, redisClient, client.GameID, &gameInfo)

							deleteResponse := &pb.Message{
								Payload: &pb.Message_GameInfo{
									GameInfo: &pb.GameInfo{
										MessageType: "GAME_DELETED_RESPONSE",
										GameId:      client.GameID,
									},
								},
							}

							deleteMsg, err := helpers.MarshalProto(deleteResponse)
							if err != nil {
								log.Printf("error marshalling game deleted response: %v", err)
							} else {
								h.Broadcast(ctx, hub.BroadcastRequest{
									GameID:  client.GameID,
									Payload: deleteMsg,
								})
							}

							return // Exit early, game is deleted
						}

						// Update remaining players count
						if gameInfo.RemainingPlayers != nil {
							remaining := *gameInfo.RemainingPlayers + 1
							gameInfo.RemainingPlayers = &remaining
						} else {
							remaining := gameInfo.MaxPlayers - int32(len(newPlayers))
							if remaining < 0 {
								remaining = 0
							}
							gameInfo.RemainingPlayers = &remaining
						}

						log.Printf("Player %s removed from lobby (pre-game disconnect) for game %s", client.UID, client.GameID)
					}
				}
			} else {
				// Game has started - just mark player as offline
				for _, player := range gameInfo.Players {
					if player.GetUid() == client.UID {
						player.IsOnline = false
						if gameInfo.Host == client.UID {
							// Collect all online players (excluding the disconnecting player AND bots)
							var onlinePlayers []*pb.Player
							for _, p := range gameInfo.Players {
								if p.GetUid() != client.UID && p.IsOnline && !p.IsBot {
									onlinePlayers = append(onlinePlayers, p)
								}
							}

							// Only assign a new host if there are online players available
							if len(onlinePlayers) > 0 {
								randomBytes := make([]byte, 1)
								_, err := rand.Read(randomBytes)
								if err != nil {
									log.Printf("error generating random number: %v", err)
									// Fallback to first online player if random fails
									gameInfo.Host = onlinePlayers[0].GetUid()
								} else {
									randomIndex := int(randomBytes[0]) % len(onlinePlayers)
									gameInfo.Host = onlinePlayers[randomIndex].GetUid()
								}
								hostUpdate = gameInfo.Host
								log.Printf("Host transferred from %s to %s", client.UID, hostUpdate)
							} else {
								helpers.Timers().Start(client.GameID, "termination", 8*time.Minute)

								// No online players left - keep the host as-is (game is effectively paused)
								log.Printf("No online players available to become host for game %s", client.GameID)
							}
						}
						playerUpdated = true
						break
					}
				}
			}

			if playerUpdated {
				// Save the updated game state back to redis
				updatedGameJSON, err := helpers.MarshalProto(&gameInfo)
				if err != nil {
					log.Printf("error marshalling updated game state: %v", err)
				} else {
					err := redisClient.Set(ctx, client.GameID, updatedGameJSON, 4*time.Hour).Err()
					if err != nil {
						log.Printf("error setting updated game state in redis: %v", err)
					} else {
						// Update indices for efficient searching
						helpers.MaintainGameIndices(ctx, redisClient, client.GameID, &gameInfo)
					}
				}
			}
		}
	}

	// Prepare the response message
	var responseMsg pb.Message

	if !gameInfo.DidStart {
		// Game hasn't started - send LEAVE_LOBBY_RESPONSE with updated players list
		responseMsg.Payload = &pb.Message_GameInfo{
			GameInfo: &pb.GameInfo{
				MessageType:        "LEAVE_LOBBY_RESPONSE",
				DisconnectedPlayer: client.UID,
				Players:            gameInfo.Players, // Send updated players list
				Host:               gameInfo.Host,    // Send potential new host
			},
		}
	} else {
		// Game started - send DISCONNECT_RESPONSE
		responseMsg.Payload = &pb.Message_GameInfo{
			GameInfo: &pb.GameInfo{
				MessageType:        "DISCONNECT_RESPONSE",
				DisconnectedPlayer: client.UID,
				Host:               gameInfo.Host, // Send potential new host
			},
		}
	}

	msg, err := helpers.MarshalProto(&responseMsg)
	if err != nil {
		log.Printf("error marshalling disconnect response: %v", err)
		return
	}

	h.Broadcast(context.Background(), hub.BroadcastRequest{
		GameID:  client.GameID,
		Payload: msg,
	})
}

func CheckConnection(c *fiber.Ctx) bool {

	return false
}

func GameTermination(gameId string) error {
	redisClient := config.GetRedisClient()
	ctx := context.Background()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return err
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("Could not get game %s: %v", gameId, err)
		return err
	}

	var gameInfo pb.GameInfo

	if err := helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("error unmarshalling game state: %v", err)
		return err
	}

	metrics.RecordGameTermination(ctx, gameId, &gameInfo, "timer_termination")

	err = redisClient.Del(ctx, gameId).Err()

	if err != nil {
		log.Print("Could not delete game")
	}

	helpers.RemoveGameFromIndices(ctx, redisClient, gameId, &gameInfo)

	return nil
}
