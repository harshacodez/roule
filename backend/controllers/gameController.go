package controllers

import (
	"context"
	"log"
	"roule/controllers/gameControllers"
	"roule/controllers/gameControllers/ludo"
	"roule/controllers/gameControllers/monopoly"
	"roule/controllers/gameControllers/uno"
	"runtime/debug"
	"time"

	"roule/helpers"
	"roule/hub"
	"roule/metrics"
	pb "roule/proto"

	"roule/config"
	"roule/models"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"

	"google.golang.org/protobuf/proto"
)

func GameController(c *websocket.Conn) {
	log.Println("New WebSocket connection:", c.Params("id"))

	client := config.GetRedisClient()
	ctx := context.Background()
	gameID := c.Params("id")
	h := hub.GetHub()

	u, ok := c.Locals("user").(models.User)
	if !ok {
		log.Println("Error: user not found in context")
		c.Close()
		return
	}

	game, err := client.Get(ctx, gameID).Result()
	if err != nil {
		log.Println("Error getting game:", err)
		return
	}

	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		log.Printf("Error unmarshalling game: %v", err)
		return
	}

	// Check if connecting user is a player in this game
	isPlayer := false
	for _, player := range gameInfo.Players {
		if player.GetUid() == u.UID {
			isPlayer = true
			break
		}
	}

	// Check connection limit (max 15 connections per game room)
	const maxConnectionsPerRoom = 15
	currentConnections := h.GetRoomClientCount(gameID)
	log.Printf("Connection check for game %s: current=%d, max=%d, user=%s, isPlayer=%v", gameID, currentConnections, maxConnectionsPerRoom, u.UID, isPlayer)

	if currentConnections >= maxConnectionsPerRoom {
		if isPlayer {
			// Player needs to connect - kick a spectator to make room
			playerUIDs := make(map[string]bool)
			for _, player := range gameInfo.Players {
				playerUIDs[player.GetUid()] = true
			}
			kicked := h.KickSpectator(gameID, playerUIDs)
			if kicked {
				log.Printf("✅ Kicked a spectator to make room for player %s in game %s", u.UID, gameID)
			} else {
				log.Printf("⚠️ Could not kick spectator (room may be full of players only) for game %s", gameID)
			}
		} else {
			// Spectator trying to join full room - reject
			log.Printf("🚫 Spectator connection REJECTED for game %s (current: %d, max: %d)", gameID, currentConnections, maxConnectionsPerRoom)
			c.Close()
			return
		}
	}

	// Handle player reconnection
	for _, player := range gameInfo.Players {
		if player.GetUid() == u.UID && !player.IsOnline {
			player.IsOnline = true

			// Cancel termination timer immediately when any player reconnects
			helpers.Timers().CancelByGameAndType(gameID, "termination")

			// Update host if current host is offline
			var hostUpdated bool

			for _, p := range gameInfo.Players {
				if p.Uid == gameInfo.Host && !p.IsOnline {
					gameInfo.Host = u.UID
					hostUpdated = true
					break
				}
			}

			// Save updated game state to Redis
			updatedGameJSON, err := helpers.MarshalProto(&gameInfo)
			if err != nil {
				log.Printf("error marshalling updated game state for reconnect: %v", err)
			} else {
				if err := client.Set(ctx, gameID, updatedGameJSON, 0).Err(); err != nil {
					log.Printf("error setting updated game state in redis for reconnect: %v", err)
				} else {
					// Broadcast reconnection to all clients
					var reconnectResponse pb.Message
					reconnectResponse.Payload = &pb.Message_GameInfo{
						GameInfo: &pb.GameInfo{
							MessageType:       "RECONNECT_RESPONSE",
							ReconnectedPlayer: u.UID,
						},
					}

					if hostUpdated {
						reconnectResponse.GetGameInfo().Host = u.UID
					}

					msg, marshalErr := helpers.MarshalProto(&reconnectResponse)
					if marshalErr != nil {
						log.Printf("error marshalling reconnect response: %v", marshalErr)
					} else {
						h.Broadcast(ctx, hub.BroadcastRequest{
							GameID:  gameID,
							Payload: msg,
						})
					}
				}
			}
			break
		}
	}

	hubClient := &hub.Client{
		Conn:   c,
		Send:   make(chan []byte, 64),
		GameID: c.Params("id"),
		UID:    u.UID,
	}

	h.Register(hubClient)
	// Recover any stale bot roll: if it's a Monopoly game in progress and the current player is a bot, trigger roll/out-of-jail so the game doesn't stay stuck.
	if gameInfo.GetDidStart() && (gameInfo.GetGameType() == "monopoly" || gameInfo.GetGameType() == "tycoon") && gameInfo.CurrentPlayer != nil {
		for _, p := range gameInfo.Players {
			if p.Uid == *gameInfo.CurrentPlayer && p.IsBot {
				go func(gid string) {
					time.Sleep(500 * time.Millisecond)
					monopoly.TryBotOutOfJailOrScheduleRoll(gid)
				}(gameID)
				break
			}
		}
	}
	defer func() {
		gameControllers.NotifyDisconnect(h, hubClient) // Notify others about the disconnect
		h.Unregister(hubClient)
		c.Close()
	}()

	go func() {
		defer func() {
			if r := recover(); r != nil {
				stack := debug.Stack()
				log.Printf("[CRASH PROTECTION] WebSocket write: %v\nStack Trace:\n%s", r, stack)
			}
			c.Close() // Force read loop to fail and cleanup if write loop exits
		}()
		for msg := range hubClient.Send {
			_ = c.SetWriteDeadline(time.Now().Add(10 * time.Second))
			if err := c.WriteMessage(websocket.BinaryMessage, msg); err != nil {
				log.Println("write:", err)
				break
			}
		}
	}()

	for {
		_, msgData, err := c.ReadMessage()
		if err != nil {
			log.Println("read:", err)
			break
		}

		var message pb.Message
		if err := proto.Unmarshal(msgData, &message); err != nil {
			log.Println("Error unmarshalling message:", err)
			continue
		}
		switch x := message.Payload.(type) {
		case *pb.Message_GameInfo:
			switch x.GameInfo.MessageType {
			case "START_GAME_REQUEST":
				gameControllers.StartGame(c, &message)
			case "JOIN_GAME_REQUEST":
				gameControllers.JoinGame(c, &message)
			case "UPDATE_MAX_PLAYERS":
				gameControllers.UpdateMaxPlayers(c, &message)
			case "KICK_PLAYER_REQUEST":
				gameControllers.KickPlayerFromLobby(c, &message)
			case "LEAVE_LOBBY_REQUEST":
				gameControllers.LeaveLobby(c, &message)
			case "BOT_JOIN_REQUEST":
				gameControllers.HandleBotJoin(c, &message)
			}

		case *pb.Message_Chat:
			gameControllers.ChatHandler(c, &message)
		case *pb.Message_Monopoly:
			monopoly.MonopolyHandler(c, &message)
		case *pb.Message_Uno:
			uno.UnoHandler(c, &message)
		case *pb.Message_Ludo:
			ludo.LudoHandler(c, &message)
		case *pb.Message_Kick:
			gameControllers.VoteKickPlayer(c, &message, ctx, client, gameID)
		case *pb.Message_Customization:
			gameControllers.CustomizationHandler(c, &message, ctx, client, gameID)
		default:
			log.Println("⚠️  Unknown message type received")
		}
	}
}

func CreateGame(c *fiber.Ctx) error {
	redisClient := config.GetRedisClient()

	u, ok := c.Locals("user").(models.User)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
			"error": "unauthorized",
		})
	}

	// Expect a protobuf-encoded message wrapper with GameInfo payload
	var wrapper pb.Message
	if err := proto.Unmarshal(c.Body(), &wrapper); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "invalid request body",
		})
	}

	req := wrapper.GetGameInfo()
	if req == nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "missing gameInfo",
		})
	}

	ctx := context.Background()

	// If the game is not private and not bot mode, try to find an existing game for matchmaking
	if !req.IsPrivate && !req.IsBotMode {
		boardConditions := BoardConditions{
			MaxPlayers: int(req.MaxPlayers),
			GameType:   req.GameType,
		}

		matchedGameID, err := findGameWithAvailableSlots(ctx, redisClient, boardConditions)
		if err != nil {
			log.Printf("Error searching for existing game: %v", err)
			// Continue to create a new game if search fails
		} else if matchedGameID != "" {
			metrics.RecordGameCreated(ctx, matchedGameID, req, false)
			return c.Status(fiber.StatusOK).JSON(fiber.Map{
				"gameId": matchedGameID,
			})
		}
	}

	const maxAttempts = 3

	for i := 0; i < maxAttempts; i++ {
		gameID, err := helpers.RandomAlphaNum(9)
		if err != nil {
			log.Printf("CreateGame: id gen error: %v", err)
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "failed to generate game id",
			})
		}
		// Try to use an image from the incoming request if provided
		var hostImage string
		if len(req.Players) > 0 && req.Players[0] != nil {
			hostImage = req.Players[0].GetImage()
			// Use hostImage in the game creation or log it
			log.Printf("Using host image: %s", hostImage)
		}

		// Default to 4 players if not specified
		if req.MaxPlayers == 0 {
			req.MaxPlayers = 4
		}

		// Set initial remainingPlayers (maxPlayers - 1 for the host)
		remainingPlayers := req.MaxPlayers

		game := pb.GameInfo{
			GameId:           gameID,
			Host:             u.UID,
			MaxPlayers:       req.MaxPlayers,
			MessageType:      req.MessageType,
			GameType:         req.GameType,
			DidStart:         false,
			RemainingPlayers: &remainingPlayers,
			IsPrivate:        req.IsPrivate,
			IsBotMode:        req.IsBotMode,
		}

		b, err := helpers.MarshalProto(&game)
		if err != nil {
			log.Printf("CreateGame: json marshal error: %v", err)
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "failed to marshal game data",
			})
		}

		// Use the game ID itself as the Redis key
		key := gameID
		created, err := redisClient.SetNX(ctx, key, string(b), time.Hour*4).Result()
		if err != nil {
			log.Printf("CreateGame: redis error: %v", err)
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "failed to create game",
			})
		}
		if created {
			metrics.RecordGameCreated(ctx, gameID, &game, true)
			// Create indices for efficient searching
			if err := helpers.MaintainGameIndices(ctx, redisClient, gameID, &game); err != nil {
				log.Printf("Warning: Failed to maintain indices for game %s: %v", gameID, err)
				// Don't fail the request if indices fail; they're for optimization
			}

			return c.Status(fiber.StatusCreated).JSON(fiber.Map{
				"gameId": gameID,
			})
		}
	}

	log.Printf("CreateGame: exhausted attempts generating unique game id")
	return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
		"error": "failed to create unique game id",
	})
}
func GetPlayers(c *fiber.Ctx) error {
	gameId := c.Params("id")

	redisClient := config.GetRedisClient()

	raw, err := redisClient.Get(context.Background(), gameId).Result()

	if err == redis.Nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Game not found",
		})
	} else if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to get game",
		})
	}

	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(raw), &gameInfo)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to unmarshal game",
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"host":          gameInfo.Host,
		"players":       gameInfo.Players,
		"currentPlayer": gameInfo.CurrentPlayer,
	})
}

func GetResults(c *fiber.Ctx) error {
	gameId := c.Params("gameId")

	fireStore := config.GetFirestoreClient()
	if fireStore == nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Firestore not configured",
		})
	}

	ctx := context.Background()

	doc, err := fireStore.Collection("results").Doc(gameId).Get(ctx)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to get game result",
		})
	}

	if !doc.Exists() {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Game result not found",
		})
	}

	data := doc.Data()
	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"game": data,
	})
}
