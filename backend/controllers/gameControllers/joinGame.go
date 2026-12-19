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

	"google.golang.org/protobuf/proto"

	"github.com/gofiber/websocket/v2"
)

func JoinGame(c *websocket.Conn, joinRequest *pb.Message) error {
	ctx := context.Background()
	h := hub.GetHub()

	redisClient := config.GetRedisClient()

	gameId := joinRequest.GetGameInfo().GameId

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	gameDetails, err := redisClient.Get(ctx, gameId).Result()

	if err != nil {
		return err
	}

	var g pb.GameInfo
	err = helpers.UnmarshalProto([]byte(gameDetails), &g)
	if err != nil {
		return err
	}

	metrics.RecordGameJoinAttempt(ctx, gameId, &g)

	if g.DidStart {
		var msg pb.Message
		msg.Payload = &pb.Message_Error{
			Error: &pb.Error{
				Message: "Game has already started",
				Title:   "Game Already Started",
			},
		}
		metrics.RecordGameJoinFailed(ctx, gameId, &g, "already_started")
		b, err := helpers.MarshalProto(&msg)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:  gameId,
			Payload: b,
		})
		return nil
	}

	// Bot mode: only the host can join (no other players)
	newPlayer := joinRequest.GetGameInfo().JoinedPlayer
	if g.IsBotMode && newPlayer.Uid != g.Host {
		var msg pb.Message
		msg.Payload = &pb.Message_Error{
			Error: &pb.Error{
				Message: "This is a bot game. Only the host can play.",
				Title:   "Bot Game",
			},
		}
		metrics.RecordGameJoinFailed(ctx, gameId, &g, "bot_only_host")
		b, err := helpers.MarshalProto(&msg)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   b,
			TargetUID: newPlayer.Uid,
		})
		return nil
	}

	//MAX PLAYER CHECK
	if *g.RemainingPlayers <= 0 {
		var msg pb.Message

		msg.Payload = &pb.Message_Error{
			Error: &pb.Error{
				Message: "Game is full",
				Title:   "Game Full",
			},
		}
		metrics.RecordGameJoinFailed(ctx, gameId, &g, "game_full")
		b, err := helpers.MarshalProto(&msg)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   b,
			TargetUID: newPlayer.Uid,
		})
		return nil
	}

	assignedColor := newPlayer.Color

	taken := make(map[string]bool)
	for _, p := range g.Players {
		taken[p.Color] = true
	}

	if g.GameType == "ludo" {
		validColors := []string{"red", "blue", "green", "yellow"}

		// If requested color is invalid or taken, find a free one
		if !helpers.Contains(validColors, assignedColor) || taken[assignedColor] {
			assignedColor = "" // reset invalid choice
			for _, c := range validColors {
				if !taken[c] {
					assignedColor = c
					break
				}
			}
		}
	} else {
		// For non-ludo games, ensure color is unique
		// If taken or empty, generate a random one
		for taken[assignedColor] || assignedColor == "" {
			assignedColor = helpers.RandomHexColor()
		}
	}

	resolvedToken, tokErr := helpers.ResolvePlayerToken(ctx, newPlayer.Uid, newPlayer.Token, false)
	if tokErr != nil {
		log.Printf("JoinGame token resolve unexpected error for %s: %v", newPlayer.Uid, tokErr)
		resolvedToken = "pawn"
	}

	initPlayer := &pb.Player{
		Name:     newPlayer.Name,
		Uid:      newPlayer.Uid,
		Image:    newPlayer.Image,
		Color:    assignedColor,
		Score:    0,
		IsOnline: true,
		Token:    resolvedToken,
	}

	for _, player := range g.Players {
		if player.Uid == newPlayer.Uid {
			var msg pb.Message
			msg.Payload = &pb.Message_Error{
				Error: &pb.Error{
					Message: "You are already in this game",
					Title:   "Already in Game",
				},
			}
			metrics.RecordGameJoinFailed(ctx, gameId, &g, "already_in_game")
			b, err := proto.Marshal(&msg)
			if err != nil {
				return err
			}
			h.Broadcast(ctx, hub.BroadcastRequest{
				GameID:    gameId,
				Payload:   b,
				TargetUID: newPlayer.Uid,
			})
			return nil
		}
	}

	g.Players = append(g.Players, initPlayer)

	if g.RemainingPlayers != nil {
		*g.RemainingPlayers--
	}

	b, err := helpers.MarshalProto(&g)
	if err != nil {
		return err
	}

	// Store updated game and maintain indices
	if err := redisClient.Set(ctx, gameId, string(b), 4*time.Hour).Err(); err != nil {
		return err
	}

	// Update indices for efficient searching
	if err := helpers.MaintainGameIndices(ctx, redisClient, gameId, &g); err != nil {
		log.Printf("Warning: Failed to maintain indices for game %s: %v", gameId, err)
		// Continue even if index maintenance fails
	}

	metrics.RecordGameJoinSuccess(ctx, gameId, &g)
	var gameResponse pb.Message
	gameResponse.Payload = &pb.Message_GameInfo{
		GameInfo: &pb.GameInfo{
			MessageType:  "JOIN_GAME_RESPONSE",
			Players:      g.Players,
			JoinedPlayer: initPlayer,
			Host:         g.Host,
		},
	}

	b, err = helpers.MarshalProto(&gameResponse)

	if err != nil {
		return err
	}

	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: b,
	})

	return nil
}

func UpdateMaxPlayers(c *websocket.Conn, message *pb.Message) error {
	redisClient := config.GetRedisClient()
	ctx := context.Background()
	h := hub.GetHub()

	gameId := c.Params("id")

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	gameDetails, err := redisClient.Get(ctx, gameId).Result()

	if err != nil {
		return err
	}

	var g pb.GameInfo
	err = helpers.UnmarshalProto([]byte(gameDetails), &g)
	if err != nil {
		return err
	}

	if g.Host != c.Locals("user").(models.User).UID {

		var msg pb.Message

		msg.Payload = &pb.Message_Error{
			Error: &pb.Error{
				Message: "You are not the host of this game",
				Title:   "Not Host",
			},
		}
		b, err := helpers.MarshalProto(&msg)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   b,
			TargetUID: c.Locals("user").(models.User).UID,
		})
		return nil
	}

	g.MaxPlayers = message.GetGameInfo().MaxPlayers
	*g.RemainingPlayers = g.MaxPlayers - int32(len(g.Players))

	b, err := helpers.MarshalProto(&g)
	if err != nil {
		return err
	}

	redisClient.Set(ctx, gameId, string(b), 4*time.Hour)
	return nil
}

func HandleBotJoin(c *websocket.Conn, message *pb.Message) error {

	gameID := c.Params("id")

	playerData := message.GetGameInfo().JoinedPlayer

	playerId, err := helpers.RandomAlphaNum(6)
	if err != nil {
		return err
	}

	playerName := playerData.Name

	playerColor := playerData.Color

	redisClient := config.GetRedisClient()

	h := hub.GetHub()

	ctx := context.Background()

	lock, err := helpers.Lock(ctx, redisClient, gameID)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameID, err)
		return nil
	}
	defer lock.Unlock(ctx)

	gameInfo, err := redisClient.Get(ctx, gameID).Result()
	if err != nil {
		return err
	}

	var g pb.GameInfo
	err = helpers.UnmarshalProto([]byte(gameInfo), &g)
	if err != nil {
		return err
	}

	if c.Locals("user").(models.User).UID != g.Host {
		errMessage := helpers.ErrorHelper("Not Host", "Only the host can add bots to the game")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMessage,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:  gameID,
			Payload: returnMessageB,
		})
		return nil
	}

	if g.DidStart {
		var msg pb.Message
		msg.Payload = &pb.Message_Error{
			Error: &pb.Error{
				Message: "Game has already started",
				Title:   "Game Already Started",
			},
		}
		b, err := helpers.MarshalProto(&msg)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:  gameID,
			Payload: b,
		})
		return nil
	}

	// Bot mode: maximum 3 bots
	if g.IsBotMode {
		botCount := 0
		for _, p := range g.Players {
			if p.GetIsBot() {
				botCount++
			}
		}
		if botCount >= 3 {
			var msg pb.Message
			msg.Payload = &pb.Message_Error{
				Error: &pb.Error{
					Message: "Maximum 3 bots allowed in bot mode",
					Title:   "Max Bots Reached",
				},
			}
			b, err := helpers.MarshalProto(&msg)
			if err != nil {
				return err
			}
			h.Broadcast(ctx, hub.BroadcastRequest{
				GameID:    gameID,
				Payload:   b,
				TargetUID: g.Host,
			})
			return nil
		}
	}

	hostId := g.Host

	if *g.RemainingPlayers <= 0 {
		var msg pb.Message

		msg.Payload = &pb.Message_Error{
			Error: &pb.Error{
				Message: "Game is full",
				Title:   "Game Full",
			},
		}
		b, err := helpers.MarshalProto(&msg)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameID,
			Payload:   b,
			TargetUID: hostId,
		})
		return nil
	}

	taken := make(map[string]bool)
	for _, p := range g.Players {
		taken[p.Color] = true
	}

	if g.GameType == "ludo" {
		validColors := []string{"red", "blue", "green", "yellow"}
		if !helpers.Contains(validColors, playerColor) || taken[playerColor] {
			playerColor = ""
			for _, c := range validColors {
				if !taken[c] {
					playerColor = c
					break
				}
			}
		}
	} else {
		for taken[playerColor] || playerColor == "" {
			playerColor = helpers.RandomHexColor()
		}
	}

	botToken := playerData.Token
	if botToken == "" {
		botToken = "pawn"
	}

	g.Players = append(g.Players, &pb.Player{
		Uid:      playerId,
		Name:     playerName,
		Color:    playerColor,
		IsBot:    true,
		IsOnline: true,
		Token:    botToken,
	})

	helpers.SetRedis(ctx, gameID, &g)

	var msg pb.Message

	msg.Payload = &pb.Message_GameInfo{
		GameInfo: &pb.GameInfo{
			MessageType: "BOT_JOIN_RESPONSE",
			Players:     g.Players,
			JoinedPlayer: &pb.Player{
				Uid:      playerId,
				Name:     playerName,
				Color:    playerColor,
				IsBot:    true,
				IsOnline: true,
				Token:    botToken,
			},
			Host: g.Host,
		},
	}

	b, err := helpers.MarshalProto(&msg)
	if err != nil {
		return err
	}

	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameID,
		Payload: b,
	})

	return nil
}
