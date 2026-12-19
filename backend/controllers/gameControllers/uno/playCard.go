package uno

import (
	"context"
	"log"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"
	"strings"

	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
	"github.com/thoas/go-funk"
	"google.golang.org/protobuf/proto"
)

func PlayCard(c *websocket.Conn, message *pb.Message) error {
	ctx := context.Background()

	gameId := c.Params("id")

	h := hub.GetHub()

	redisClient := config.GetRedisClient()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("Could not get game %s: %v", gameId, err)
		return nil
	}

	var gameInfo pb.GameInfo

	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		log.Printf("Could not unmarshal game %s: %v", gameId, err)
		return nil
	}

	playerUid := c.Locals("user").(models.User).UID
	playedCard := message.GetUno().GetPlayedCard()
	chosenColor := message.GetUno().GetCurrentColor()

	return PlayCardCore(ctx, h, redisClient, gameId, playerUid, playedCard, chosenColor, &gameInfo)
}

func PlayCardCore(ctx context.Context, h *hub.Hub, redisClient *redis.Client, gameId string, playerUid string, playedCard string, chosenColor string, gameInfo *pb.GameInfo) error {

	if playerUid != *gameInfo.CurrentPlayer {
		errorMessage := helpers.ErrorHelper("Not your turn", "It's not your turn to play")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			log.Printf("Could not marshal return message %s: %v", gameId, err)
			return nil
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: playerUid,
		})
		return nil
	}

	isAggregateCard := false

	if strings.Contains(playedCard, "13") && len(playedCard) == 4 {
		isAggregateCard = true
	}

	if helpers.IsPlusTwo(playedCard) {
		isAggregateCard = true
	}

	isPlusTwo := helpers.IsPlusTwo(gameInfo.TopCard)

	if isPlusTwo && *gameInfo.LastDrawnPlayer != playerUid && gameInfo.PlusAggregate > 0 {

		if !helpers.IsPlusTwo(playedCard) {
			errorMessage := helpers.ErrorHelper("Error", "You need to draw cards first")
			returnMessage := &pb.Message{
				Payload: &pb.Message_Error{
					Error: errorMessage,
				},
			}
			returnMessageB, err := helpers.MarshalProto(returnMessage)
			if err != nil {
				log.Printf("Could not marshal return message %s: %v", gameId, err)
				return nil
			}
			h.Broadcast(ctx, hub.BroadcastRequest{
				GameID:    gameId,
				Payload:   returnMessageB,
				TargetUID: playerUid,
			})
			return nil
		}
	}

	if helpers.IsPlusFour(gameInfo.TopCard) && helpers.IsColorChangeCard(playedCard) && gameInfo.LastDrawnPlayer != gameInfo.CurrentPlayer && helpers.UnoPreviousPlayer(gameInfo.Players, *gameInfo.CurrentPlayer, *gameInfo.ClockWise) != *gameInfo.LastDrawnPlayer {
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: helpers.ErrorHelper("Error", "Invalid Card"),
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			log.Printf("Could not marshal return message %s: %v", gameId, err)
			return nil
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: playerUid,
		})
		return nil
	}

	if !isAggregateCard && gameInfo.PlusAggregate > 1 {
		errorMessage := helpers.ErrorHelper("Error", "You need to draw cards first bruh lol")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			log.Printf("Could not marshal return message %s: %v", gameId, err)
			return nil
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: playerUid,
		})
		return nil
	}

	for i := range gameInfo.UnoPlayers {
		player := gameInfo.UnoPlayers[i]
		if player.PlayerId == playerUid {
			for j, card := range player.Hand {
				if card == playedCard {
					player.Hand = append(player.Hand[:j], player.Hand[j+1:]...)

					// If they have more than 1 card left (e.g. somehow), they shouldn't be in SaidUnoPlayers
					// If they have 1 card left, they need to say Uno (or have said it).
					// We only strictly remove if they sort of "gained" cards which happens in Draw.
					// But for safety:
					if len(player.Hand) > 1 && funk.Contains(gameInfo.SaidUnoPlayers, player.PlayerId) {
						var newSaidUnoPlayers []string
						for _, p := range gameInfo.SaidUnoPlayers {
							if p != player.PlayerId {
								newSaidUnoPlayers = append(newSaidUnoPlayers, p)
							}
						}
						gameInfo.SaidUnoPlayers = newSaidUnoPlayers
					}
					break
				}
			}
		}

		if player.PlayerId == "draw" {
			player.Hand = append(player.Hand, gameInfo.TopCard)
		}

	}

	gameInfo.TopCard = playedCard

	topCardColor := helpers.FetchCardColor(gameInfo.TopCard)

	currentColorUpdated := false

	if topCardColor != "black" && topCardColor != "unknown" {
		if *gameInfo.CurrentColor != topCardColor {
			*gameInfo.CurrentColor = topCardColor
			currentColorUpdated = true
		}
	} else if topCardColor == "black" {
		// Handle Wild card color change
		if chosenColor != "" {
			*gameInfo.CurrentColor = chosenColor
			currentColorUpdated = true
		}
	}

	rotationRequired := false

	//ROTATION LOGIC

	if strings.Contains(playedCard, "10") && len(playedCard) == 4 {
		rotationRequired = true
	}

	if rotationRequired {
		if gameInfo.ClockWise != nil {
			val := !*gameInfo.ClockWise
			gameInfo.ClockWise = &val
		}
	}

	//AGGREGATE LOGIC
	if helpers.IsPlusTwo(playedCard) {
		gameInfo.PlusAggregate += 2
	}

	if strings.Contains(playedCard, "13") && len(playedCard) == 4 && !strings.Contains(playedCard, "11") {
		gameInfo.PlusAggregate += 4
	}

	//SKIP LOGIC

	if strings.Contains(playedCard, "14") && len(playedCard) == 4 {
		nextPlayer, _ := helpers.UnoNextPlayer(gameInfo.Players, gameInfo.SkippedPlayers, playerUid, *gameInfo.ClockWise, gameInfo.WinnerList)
		gameInfo.SkippedPlayers = append(gameInfo.SkippedPlayers, nextPlayer)
	}

	// --- NEW LOGIC START ---

	shouldEndTurn := true

	if strings.Contains(playedCard, "11") && len(playedCard) == 4 {
		shouldEndTurn = false
		gameInfo.ShowColorGrid = true
	}

	if strings.Contains(playedCard, "13") && len(playedCard) == 4 {
		shouldEndTurn = false
		gameInfo.ShowColorGrid = true
	}

	nextPlayerRef := ""

	if shouldEndTurn {
		nextPlayer, skippedPlayersList := helpers.UnoNextPlayer(gameInfo.Players, gameInfo.SkippedPlayers, *gameInfo.CurrentPlayer, *gameInfo.ClockWise, gameInfo.WinnerList)

		if len(skippedPlayersList) > 0 {
			filteredPlayers := funk.Filter(gameInfo.SkippedPlayers, func(s string) bool {
				return !funk.Contains(skippedPlayersList, s)
			})
			gameInfo.SkippedPlayers = filteredPlayers.([]string)
		}

		gameInfo.CurrentPlayer = &nextPlayer
		nextPlayerRef = nextPlayer
	}
	// --- NEW LOGIC END ---

	//WIN DETECTION: player emptied their hand

	didWin := false

	for _, player := range gameInfo.UnoPlayers {
		if player.PlayerId == playerUid && len(player.Hand) == 0 && !funk.Contains(gameInfo.WinnerList, playerUid) {
			didWin = true
			gameInfo.WinnerList = append(gameInfo.WinnerList, player.PlayerId)

			// Count players who still have cards (not won, not kicked).
			unfinished := 0
			for _, p := range gameInfo.Players {
				if !p.IsKicked && !funk.Contains(gameInfo.WinnerList, p.Uid) {
					unfinished++
				}
			}

			// Bot mode: end as soon as the human host wins, or as soon as a bot wins (show results; no bot-only playout).
			hostWonInBotMode := gameInfo.IsBotMode && playerUid == gameInfo.Host
			botWonInBotMode := gameInfo.IsBotMode && helpers.PlayerIsBot(gameInfo.Players, playerUid)
			autoFinishBots := helpers.TryApplyAutoFinishWhenOnlyBotsRemain(gameInfo)

			if autoFinishBots || unfinished <= 1 || hostWonInBotMode || botWonInBotMode {
				if !autoFinishBots {
					gameInfo.DidEnd = true
				}
			} else {
				// Multiple players still in: pause and ask winner/host to continue or end.
				gameInfo.DidWin = true
			}
			break
		}
	}

	returnMessage := &pb.Message{
		Payload: &pb.Message_Uno{
			Uno: &pb.Uno{
				ActionType: "PLAY_CARD_RESPONSE",
				PlayedCard: playedCard,
				PlayerUid:  playerUid,
			},
		},
	}

	if didWin {
		returnMessage.GetUno().UnoWin = &pb.Win{
			PlayerUid:  playerUid,
			WinnerList: gameInfo.WinnerList,
		}
	}

	// Include saidUno so frontend can show "X said Uno!" (for humans and bots)
	if funk.Contains(gameInfo.SaidUnoPlayers, playerUid) {
		returnMessage.GetUno().SaidUnoPlayerUid = proto.String(playerUid)
	}

	if currentColorUpdated {
		returnMessage.GetUno().CurrentColor = gameInfo.CurrentColor
	}

	if rotationRequired {
		returnMessage.GetUno().RotationRequired = gameInfo.ClockWise
	}

	returnMessage.GetUno().Aggregate = &gameInfo.PlusAggregate

	gameInfo.LastPlayedPlayer = proto.String(playerUid)

	returnMessageB, err := helpers.MarshalProto(returnMessage)
	if err != nil {
		log.Printf("Could not marshal return message %s: %v", gameId, err)
		return nil
	}

	raw, err := helpers.MarshalProto(gameInfo)
	if err != nil {
		log.Printf("Could not marshal game %s: %v", gameId, err)
		return nil
	}

	err = redisClient.Set(ctx, gameId, string(raw), 0).Err()
	if err != nil {
		log.Printf("Could not set game %s: %v", gameId, err)
		return nil
	}

	// Broadcast PLAY_CARD_RESPONSE (always — includes UnoWin payload when someone won).
	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: returnMessageB,
	})

	if didWin {
		if gameInfo.DidEnd {
			// Auto-end: save result and broadcast END_GAME_RESPONSE directly.
			helpers.SaveGameResult(ctx, gameId, gameInfo)
			endGameMsg := &pb.Message{
				Payload: &pb.Message_Uno{
					Uno: &pb.Uno{ActionType: "END_GAME_RESPONSE"},
				},
			}
			endGameMsgB, err := helpers.MarshalProto(endGameMsg)
			if err != nil {
				log.Printf("Could not marshal end game message %s: %v", gameId, err)
				return nil
			}
			h.Broadcast(ctx, hub.BroadcastRequest{GameID: gameId, Payload: endGameMsgB})
		}
		// Pause state (DidWin=true, DidEnd=false): no END_TURN_RESPONSE — wait for CONTINUE_PLAYING_REQUEST.
		redisClient.Del(ctx, "drawn:"+gameId+":"+playerUid)
		return nil
	}

	// Normal play (no win): broadcast END_TURN_RESPONSE and schedule next bot turn.
	endTurnMessage := &pb.Message{
		Payload: &pb.Message_Uno{
			Uno: &pb.Uno{
				ActionType: "END_TURN_RESPONSE",
				NextPlayer: &nextPlayerRef,
			},
		},
	}

	endTurnMessageB, err := helpers.MarshalProto(endTurnMessage)
	if err != nil {
		log.Printf("Could not marshal end turn message %s: %v", gameId, err)
		return nil
	}

	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: endTurnMessageB,
	})

	redisClient.Del(ctx, "drawn:"+gameId+":"+playerUid)
	MaybeScheduleUnoBotPlay(gameId, gameInfo)
	return nil
}
