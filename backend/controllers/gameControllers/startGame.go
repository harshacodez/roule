package gameControllers

import (
	"context"
	"fmt"
	"log"
	"roule/config"
	"roule/controllers/gameControllers/ludo"
	"roule/controllers/gameControllers/monopoly"
	"roule/controllers/gameControllers/uno"
	"roule/data"
	"roule/helpers"
	"roule/hub"
	"roule/metrics"
	"roule/models"
	pb "roule/proto"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
	"google.golang.org/protobuf/proto"
)

func StartGame(c *websocket.Conn, message *pb.Message) error {

	h := hub.GetHub()

	ctx := context.Background()

	gameInfo := message.GetGameInfo()

	redisClient := config.GetRedisClient()
	gameID := c.Params("id")

	// 1. A single line to lock
	lock, err := helpers.Lock(ctx, redisClient, gameID)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameID, err)
		// Optionally, you can send a "server busy" message to the user here.
		return nil
	}
	// 2. A single line to unlock (guaranteed to run at the end)
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(context.Background(), c.Params("id")).Result()

	if err == redis.Nil {
		// Count as a failed start attempt (we don't have server-side game state).
		metrics.RecordGameStartAttempt(ctx, gameID, gameInfo)
		errMessage := helpers.ErrorHelper("Game not found", "Game not found")
		msg := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMessage,
			},
		}
		msgb, err := helpers.MarshalProto(msg)

		if err != nil {
			return err
		}
		user, ok := c.Locals("user").(models.User)
		if !ok {
			// Handle the case where the user is not in locals, maybe return an error
			return fmt.Errorf("user not found in locals")
		}

		metrics.RecordGameStartFailed(ctx, gameID, gameInfo, "game_not_found")
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:    c.Params("id"),
			Payload:   msgb,
			TargetUID: user.UID,
		})
		return nil
	}

	var gameProto pb.GameInfo

	if err := helpers.UnmarshalProto([]byte(game), &gameProto); err != nil {
		return err
	}

	metrics.RecordGameStartAttempt(ctx, gameID, &gameProto)

	if gameProto.DidStart {
		errMessage := helpers.ErrorHelper("Game already started", "Game already started")
		msg := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMessage,
			},
		}
		msgb, err := helpers.MarshalProto(msg)

		if err != nil {
			return err
		}
		user, ok := c.Locals("user").(models.User)
		if !ok {
			return fmt.Errorf("user not found in locals")
		}

		metrics.RecordGameStartFailed(ctx, gameID, &gameProto, "already_started")
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:    c.Params("id"),
			Payload:   msgb,
			TargetUID: user.UID,
		})
		return nil
	}

	if len(gameProto.Players) < 1 {
		var msg pb.Message
		msg.Payload = &pb.Message_Error{
			Error: helpers.ErrorHelper("Not enough players", "At least 1 player is required to start a game"),
		}
		metrics.RecordGameStartFailed(ctx, gameID, &gameProto, "not_enough_players")
		msgb, err := helpers.MarshalProto(&msg)
		if err != nil {
			return err
		}
		user, ok := c.Locals("user").(models.User)
		if !ok {
			return fmt.Errorf("user not found in locals")
		}
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:    c.Params("id"),
			Payload:   msgb,
			TargetUID: user.UID,
		})
		return nil
	}

	var hostJoined bool

	for _, player := range gameProto.Players {
		if player.Uid == gameProto.Host {
			hostJoined = true
			break
		}
	}

	var botCount int

	for _, player := range gameProto.Players {
		if player.IsBot {
			botCount++
		}
	}

	realCount := len(gameProto.Players) - botCount
	if gameProto.IsBotMode {
		if realCount < 1 {
			errMsg := helpers.ErrorHelper("Not enough real players", "At least 1 real player is required to start a game")
			msg := &pb.Message{
				Payload: &pb.Message_Error{
					Error: errMsg,
				},
			}
			metrics.RecordGameStartFailed(ctx, gameID, &gameProto, "not_enough_real_players_bot")
			msgb, err := helpers.MarshalProto(msg)
			if err != nil {
				return err
			}
			h.Broadcast(context.Background(), hub.BroadcastRequest{
				GameID:    c.Params("id"),
				Payload:   msgb,
				TargetUID: gameInfo.Host,
			})
			return nil
		}
	} else {
		// Public or private: require at least 2 real (non-bot) players
		if realCount < 2 {
			errMsg := helpers.ErrorHelper("Not enough players", "At least 2 real players are required to start a public or private game")
			msg := &pb.Message{
				Payload: &pb.Message_Error{
					Error: errMsg,
				},
			}
			metrics.RecordGameStartFailed(ctx, gameID, &gameProto, "not_enough_real_players_public")
			msgb, err := helpers.MarshalProto(msg)
			if err != nil {
				return err
			}
			h.Broadcast(context.Background(), hub.BroadcastRequest{
				GameID:    c.Params("id"),
				Payload:   msgb,
				TargetUID: gameInfo.Host,
			})
			return nil
		}
	}

	if !hostJoined {
		errMsg := helpers.ErrorHelper("Host error", "Host needs to join the game to start the game")
		msg := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMsg,
			},
		}
		metrics.RecordGameStartFailed(ctx, gameID, &gameProto, "host_not_joined")
		msgb, err := helpers.MarshalProto(msg)
		if err != nil {
			return err
		}
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:    c.Params("id"),
			Payload:   msgb,
			TargetUID: gameInfo.Host,
		})
		return nil
	}

	// Set didStart to true

	gameProto.DidStart = true
	firstPlayerUid := gameProto.Players[0].Uid
	gameProto.CurrentPlayer = &firstPlayerUid

	if gameProto.GameType == "monopoly" {
		for _, player := range gameProto.Players {
			// Handle optional money field (pointer)
			initialMoney := *gameInfo.Money
			player.Money = &initialMoney
		}

		gameProto.Money = gameInfo.Money
		// Default all optional Monopoly settings to false when nil
		if gameInfo.HolidayCash != nil {
			gameProto.HolidayCash = gameInfo.HolidayCash
		} else {
			gameProto.HolidayCash = proto.Bool(false)
		}
		if gameInfo.Mortgage != nil {
			gameProto.Mortgage = gameInfo.Mortgage
		} else {
			gameProto.Mortgage = proto.Bool(false)
		}
		if gameInfo.Auction != nil {
			gameProto.Auction = gameInfo.Auction
		} else {
			gameProto.Auction = proto.Bool(false)
		}
		if gameInfo.EvenBuild != nil {
			gameProto.EvenBuild = gameInfo.EvenBuild
		} else {
			gameProto.EvenBuild = proto.Bool(false)
		}
		gameProto.GameType = gameInfo.GameType
		gameProto.Dice = gameInfo.Dice
		gameProto.AuctionStatus = &pb.AuctionStatus{
			IsActive:         false,
			CurrentBidPlayer: "",
			CurrentBid:       0,
			BidPosition:      0,
		}

		if gameInfo.MonopolyBoardTheme == "" {
			gameProto.MonopolyBoardTheme = "default"
			gameProto.TotalCards = 40
		} else {
			gameProto.MonopolyBoardTheme = gameInfo.MonopolyBoardTheme
			// Derive total cards from the selected theme so modulo operations are safe
			gameProto.TotalCards = int32(len(data.PositionArranger(gameProto.MonopolyBoardTheme)))
		}

	}

	if gameProto.GameType == "ludo" {

		if len(gameProto.Players) > 4 {
			errMessage := helpers.ErrorHelper("Too many players", "Ludo can only have 4 players")
			msg := &pb.Message{
				Payload: &pb.Message_Error{
					Error: errMessage,
				},
			}
			metrics.RecordGameStartFailed(ctx, gameID, &gameProto, "too_many_players_ludo")
			msgb, err := helpers.MarshalProto(msg)
			if err != nil {
				return err
			}
			user, ok := c.Locals("user").(models.User)
			if !ok {
				return fmt.Errorf("user not found in locals")
			}
			h.Broadcast(context.Background(), hub.BroadcastRequest{
				GameID:    c.Params("id"),
				Payload:   msgb,
				TargetUID: user.UID,
			})
			return nil
		}

		if gameInfo.Theme != "" {
			gameProto.Theme = gameInfo.Theme
		} else {
			gameProto.Theme = "default"
		}

		gameProto.LudoPlayers, gameProto.Players = helpers.SetPlayerColors(gameProto.Players)
		// First player is always index 0 after reorder (blue → yellow → green → red)
		firstPlayerUid = gameProto.Players[0].Uid
		gameProto.CurrentPlayer = &firstPlayerUid
		tokens := []*pb.LudoToken{
			{
				TokenId:  "red-1",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "red-2",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "red-3",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "red-4",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "blue-1",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "blue-2",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "blue-3",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "blue-4",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "green-1",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "green-2",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "green-3",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "green-4",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "yellow-1",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "yellow-2",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "yellow-3",
				Position: proto.Int32(-1),
			},
			{
				TokenId:  "yellow-4",
				Position: proto.Int32(-1),
			},
		}
		gameProto.LudoTokens = tokens
		gameProto.SixAggregate = proto.Int32(0)
		gameProto.TurnAggregate = proto.Int32(0)
		gameProto.LastPlayedPlayer = proto.String("")
		gameProto.RollCount = proto.Int32(0)
		gameProto.MoveCount = proto.Int32(0)
	}

	if gameProto.GameType == "uno" {
		if gameInfo.HandSize == nil {
			errMessage := helpers.ErrorHelper("Hand size missing", "HandSize must be provided to start a UNO game")
			msg := &pb.Message{
				Payload: &pb.Message_Error{
					Error: errMessage,
				},
			}
			metrics.RecordGameStartFailed(ctx, gameID, &gameProto, "hand_size_missing_uno")
			msgb, err := helpers.MarshalProto(msg)
			if err != nil {
				return err
			}
			user, ok := c.Locals("user").(models.User)
			if !ok {
				return fmt.Errorf("user not found in locals")
			}
			h.Broadcast(context.Background(), hub.BroadcastRequest{
				GameID:    c.Params("id"),
				Payload:   msgb,
				TargetUID: user.UID,
			})
			return nil
		}
		gameProto.HandSize = gameInfo.HandSize
		handSize := gameProto.HandSize
		playerIds := []string{}

		for _, player := range gameProto.Players {
			playerIds = append(playerIds, player.Uid)
		}

		//SHUFFLE LOGIC
		unohands := helpers.UnoShuffler(len(gameProto.Players), int(*handSize), playerIds)

		for _, hand := range unohands {
			if hand.PlayerId != "draw" {
				gameProto.UnoPlayers = append(gameProto.UnoPlayers, &pb.UnoPlayer{
					PlayerId: hand.PlayerId,
					Hand:     hand.Hand,
				})
			} else {
				topCard, drawPile := helpers.UnoTopCard(hand.Hand)
				gameProto.TopCard = topCard
				gameProto.DrawPile = drawPile
				currColor := helpers.FetchCardColor(topCard)

				if currColor != "black" && currColor != "unknown" {
					gameProto.CurrentColor = proto.String(currColor)
				}
			}
		}
		gameProto.ClockWise = proto.Bool(true)
		gameProto.PlusAggregate = 0
		gameProto.ShowColorGrid = false
		gameProto.LastDrawnPlayer = proto.String("")
		if helpers.IsPlusTwo(gameProto.TopCard) {
			gameProto.PlusAggregate = 2
		}
		gameProto.LastPlayedPlayer = proto.String("")

	}

	// Save updated game state with all changes
	raw, err := helpers.MarshalProto(&gameProto)
	if err != nil {
		return err
	}

	// Update the game in Redis
	if err := redisClient.Set(ctx, c.Params("id"), string(raw), 4*time.Hour).Err(); err != nil {
		return err
	}

	// Update indices for efficient searching
	if err := helpers.MaintainGameIndices(ctx, redisClient, c.Params("id"), &gameProto); err != nil {
		log.Printf("Warning: Failed to maintain indices for game %s: %v", c.Params("id"), err)
		// Continue even if index maintenance fails
	}

	metrics.RecordGameStarted(ctx, c.Params("id"), &gameProto)

	var returnMessage pb.Message

	returnMessage.Payload = &pb.Message_GameInfo{
		GameInfo: &pb.GameInfo{
			GameType:           gameProto.GameType,
			MessageType:        "START_GAME_RESPONSE",
			CurrentPlayer:      &firstPlayerUid,
			Theme:              gameProto.Theme,
			MonopolyBoardTheme: gameProto.MonopolyBoardTheme,
			HolidayCash:        gameProto.HolidayCash,
			Mortgage:           gameProto.Mortgage,
			Auction:            gameProto.Auction,
			Money:              gameProto.Money,
			Players:            gameProto.Players,
		},
	}

	if gameProto.GameType == "uno" {
		returnMessage.GetGameInfo().CurrentColor = gameProto.CurrentColor
	}

	msgb, err := proto.Marshal(&returnMessage)

	if err != nil {
		fmt.Print(err.Error())
	}

	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  c.Params("id"),
		Payload: msgb,
	})

	// If Monopoly and first player is a bot, trigger backend roll (no frontend needed).
	if gameProto.GameType == "monopoly" {
		for _, p := range gameProto.Players {
			if p.Uid == firstPlayerUid && p.IsBot {
				go monopoly.TryBotOutOfJailOrScheduleRoll(c.Params("id"))
				break
			}
		}
	}

	// If Ludo and first player is a bot, trigger backend roll (no frontend needed).
	if gameProto.GameType == "ludo" {
		for _, p := range gameProto.Players {
			if p.Uid == firstPlayerUid && p.IsBot {
				go ludo.ScheduleLudoBotRoll(c.Params("id"))
				break
			}
		}
	}

	// If Uno and first player is a bot, trigger backend bot turn (no frontend needed).
	if gameProto.GameType == "uno" {
		for _, p := range gameProto.Players {
			if p.Uid == firstPlayerUid && p.IsBot {
				go uno.ScheduleUnoBotPlay(c.Params("id"))
				break
			}
		}
	}

	return nil
}

func CheckStarted(c *fiber.Ctx) error {
	ctx := context.Background()

	gameId := c.Params("gameId")

	redisClient := config.GetRedisClient()

	raw, err := redisClient.Get(ctx, gameId).Result()

	if err == redis.Nil {
		return c.JSON(fiber.Map{
			"error": "Game not found",
		})
	}

	if err != nil {
		return err
	}

	var gameInfo pb.GameInfo

	if err := helpers.UnmarshalProto([]byte(raw), &gameInfo); err != nil {
		return err
	}

	// Create a response struct that always includes money fields
	type PlayerResponse struct {
		Name       string  `json:"name"`
		Uid        string  `json:"uid"`
		Image      string  `json:"image,omitempty"`
		Color      string  `json:"color"`
		Money      int32   `json:"money"` // Always include money field
		Owns       []int32 `json:"owns"`
		Position   int32   `json:"position"`
		IsOnline   bool    `json:"isOnline"`
		IsBankrupt bool    `json:"isBankrupt"`
		IsKicked   bool    `json:"isKicked"`
		IsBot      bool    `json:"isBot"`
		Token      string  `json:"token"`
		Deck       string  `json:"deck,omitempty"` // Uno deck/theme per player
	}

	// Convert players to response format, ensuring money is always set
	playerResponses := make([]PlayerResponse, len(gameInfo.Players))
	for i, player := range gameInfo.Players {
		money := int32(0) // Default to 0
		if player.Money != nil {
			money = *player.Money
		}

		playerResponses[i] = PlayerResponse{
			Name:       player.Name,
			Uid:        player.Uid,
			Image:      player.Image,
			Color:      player.Color,
			Money:      money, // Always set
			Owns:       player.Owns,
			Position:   player.Position,
			IsOnline:   player.IsOnline,
			IsBankrupt: player.IsBankrupt,
			IsKicked:   player.IsKicked,
			IsBot:      player.IsBot,
			Token:      player.Token,
			Deck:       player.Deck,
		}
	}

	currentPlayer := ""
	if gameInfo.CurrentPlayer != nil {
		currentPlayer = *gameInfo.CurrentPlayer
	}

	response := fiber.Map{
		"gameId":         gameId,
		"didStart":       gameInfo.DidStart,
		"host":           gameInfo.Host,
		"isBotMode":      gameInfo.IsBotMode,
		"winnerList":     gameInfo.WinnerList,
		"players":        playerResponses, // Use our custom response
		"currentPlayer":  currentPlayer,
		"trades":         gameInfo.Trades,
		"positionStatus": gameInfo.PositionStatus,
		"startMoney":     gameInfo.GetMoney(), // Always send a number (0 if unset) so frontend never gets null
		"dice":           gameInfo.Dice,
		"didEnd":         gameInfo.DidEnd,
	}

	if gameInfo.GameType == "uno" {

		playerInfo := make([]fiber.Map, 0, len(gameInfo.UnoPlayers))

		for _, player := range gameInfo.UnoPlayers {
			if player.PlayerId != "draw" && player.PlayerId == c.Locals("user").(models.User).UID {
				playerInfo = append(playerInfo, fiber.Map{
					"playerId": player.PlayerId,
					"hand":     player.Hand,
				})
			}
		}
		response["topCard"] = gameInfo.TopCard

		response["unoPlayer"] = playerInfo

		// Properly dereference currentColor pointer
		currentColor := ""
		if gameInfo.CurrentColor != nil {
			currentColor = *gameInfo.CurrentColor
		}

		fmt.Println("Game Started:", gameInfo.DidStart, "| Current color is:", currentColor)
		response["currentColor"] = currentColor
		response["clockWise"] = gameInfo.ClockWise
		response["aggregate"] = gameInfo.PlusAggregate
		response["lastDrawnPlayer"] = gameInfo.LastDrawnPlayer
		response["showColorGrid"] = gameInfo.ShowColorGrid

		type otherUnoPlayer struct {
			PlayerId   string `json:"playerId"`
			HandLength int    `json:"handLength"`
			Deck       string `json:"deck"`
		}

		otherPlayers := make([]otherUnoPlayer, 0)

		// Build a map of uid -> deck from gameInfo.Players for reverse card theme
		uidToDeck := make(map[string]string)
		for _, p := range gameInfo.Players {
			if p.Deck != "" {
				uidToDeck[p.Uid] = p.Deck
			} else {
				uidToDeck[p.Uid] = "classic"
			}
		}

		for _, player := range gameInfo.UnoPlayers {
			if player.PlayerId != c.Locals("user").(models.User).UID {
				deck := uidToDeck[player.PlayerId]
				if deck == "" {
					deck = "classic"
				}
				otherPlayers = append(otherPlayers, otherUnoPlayer{
					PlayerId:   player.PlayerId,
					HandLength: len(player.Hand),
					Deck:       deck,
				})
			}
		}

		response["otherPlayers"] = otherPlayers
		if gameInfo.LastPlayedPlayer != nil {
			response["lastPlayedPlayer"] = *gameInfo.LastPlayedPlayer
		} else {
			response["lastPlayedPlayer"] = ""
		}

	}

	isMonopoly := gameInfo.GameType == "monopoly" || gameInfo.GameType == "tycoon"
	if isMonopoly {
		response["currentStage"] = gameInfo.CurrentStage

		// Send current dice pair so frontend shows correct dice after refresh
		dice1, dice2 := int32(0), int32(0)
		if gameInfo.DicePair != nil {
			dice1 = gameInfo.DicePair.Dice1
			dice2 = gameInfo.DicePair.Dice2
		}
		response["dicePair"] = fiber.Map{"dice1": dice1, "dice2": dice2}

		if gameInfo.GetHolidayCash() {
			response["vacationCash"] = monopoly.GetVacationPot(ctx, redisClient, gameId)
		} else {
			response["vacationCash"] = 0
		}
		// Always send host-option booleans so the Game Details popover can show correct state (never omit).
		response["mortgage"] = gameInfo.GetMortgage()
		response["holidayCash"] = gameInfo.GetHolidayCash()
		response["auction"] = gameInfo.GetAuction()
		response["evenBuild"] = gameInfo.GetEvenBuild()

		auctionStatus := fiber.Map{
			"isActive":         false,
			"currentBidPlayer": "",
			"currentBid":       0,
			"bidPosition":      0,
		}

		response["jailAggregate"] = gameInfo.JailAggregate

		if gameInfo.AuctionStatus != nil {
			auctionStatus["isActive"] = gameInfo.AuctionStatus.IsActive
			auctionStatus["currentBidPlayer"] = gameInfo.AuctionStatus.CurrentBidPlayer
			auctionStatus["currentBid"] = gameInfo.AuctionStatus.CurrentBid
			auctionStatus["bidPosition"] = gameInfo.AuctionStatus.BidPosition
		}

		response["auctionStatus"] = auctionStatus

		response["monopolyTheme"] = gameInfo.MonopolyBoardTheme
		response["doubleAggregate"] = gameInfo.DoubleAggregate
	}

	if gameInfo.GameType == "ludo" {
		response["ludoPlayers"] = gameInfo.LudoPlayers
		response["ludoTokens"] = gameInfo.LudoTokens
		response["diceValue"] = gameInfo.DiceValue
		response["ludoTheme"] = gameInfo.Theme
		response["currentStage"] = gameInfo.CurrentStage
		if gameInfo.RollCount != nil {
			response["rollCount"] = *gameInfo.RollCount
		} else {
			response["rollCount"] = 0
		}
		if gameInfo.MoveCount != nil {
			response["moveCount"] = *gameInfo.MoveCount
		} else {
			response["moveCount"] = 0
		}
	}

	response["gameType"] = gameInfo.GameType

	return c.JSON(response)

}
