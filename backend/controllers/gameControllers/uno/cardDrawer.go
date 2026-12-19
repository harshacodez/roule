package uno

import (
	"context"
	"errors"
	"log"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"

	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
	"github.com/thoas/go-funk"
	"google.golang.org/protobuf/proto"
)

func CardDrawer(c *websocket.Conn) error {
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

	return CardDrawerCore(ctx, h, redisClient, gameId, playerUid, &gameInfo)
}

func CardDrawerCore(ctx context.Context, h *hub.Hub, redisClient *redis.Client, gameId string, playerUid string, gameInfo *pb.GameInfo) error {

	// Only the current player is allowed to draw cards.
	if playerUid != gameInfo.GetCurrentPlayer() {
		errorMessage := helpers.ErrorHelper("Not your turn", "It's not your turn to draw")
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

	hasDrawn, _ := redisClient.Get(ctx, "drawn:"+gameId+":"+playerUid).Result()
	if hasDrawn == "1" {
		errorMessage := helpers.ErrorHelper("Error", "You already drew cards")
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

	var cardsToDraw int32 = 1
	currentPlusAggregate := gameInfo.PlusAggregate

	if currentPlusAggregate < 2 {
		cardsToDraw = 1
	} else {
		cardsToDraw = currentPlusAggregate
	}

	drawnCards, remainingCards, err := drawHelper(gameInfo.DrawPile, int(cardsToDraw))

	if err != nil {
		log.Printf("Could not draw cards %s: %v", gameId, err)
		return nil
	}

	redisClient.Set(ctx, "drawn:"+gameId+":"+playerUid, "1", 0)

	gameInfo.DrawPile = remainingCards

	for _, player := range gameInfo.UnoPlayers {
		if player.PlayerId == "draw" {
			player.Hand = remainingCards
		}

		if player.PlayerId == playerUid {
			player.Hand = append(player.Hand, drawnCards...)

			// Remove from SaidUnoPlayers if they have more than 1 card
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

	if cardsToDraw > 1 {
		if gameInfo.LastDrawnPlayer == nil {
			gameInfo.LastDrawnPlayer = proto.String(playerUid)
		} else {
			*gameInfo.LastDrawnPlayer = playerUid
		}
	}

	if gameInfo.LastDrawnPlayer == nil {
		gameInfo.LastDrawnPlayer = proto.String(playerUid)
	} else {
		*gameInfo.LastDrawnPlayer = playerUid
	}

	changeCurrentPlayer := false

	if cardsToDraw >= 2 {
		changeCurrentPlayer = true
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

	//RESET PLUS AGGREGATE
	gameInfo.PlusAggregate = 0

	returnMessage := &pb.Message{
		Payload: &pb.Message_Uno{
			Uno: &pb.Uno{
				ActionType: "CARD_DRAW_RESPONSE",
				Aggregate:  &gameInfo.PlusAggregate,
				CardDraw: &pb.CardDraw{
					PlayerId:  playerUid,
					NoOfCards: int32(len(drawnCards)), // number of cards drawn (for sound: single vs multiple)
				},
			},
		},
	}

	if changeCurrentPlayer {
		nextPlayer, skippedPlayersList := helpers.UnoNextPlayer(gameInfo.Players, gameInfo.SkippedPlayers, *gameInfo.CurrentPlayer, *gameInfo.ClockWise, gameInfo.WinnerList)

		if len(skippedPlayersList) > 0 {
			filteredPlayers := funk.Filter(gameInfo.SkippedPlayers, func(s string) bool {
				return !funk.Contains(skippedPlayersList, s)
			})
			gameInfo.SkippedPlayers = filteredPlayers.([]string)
		}

		gameInfo.CurrentPlayer = &nextPlayer
		gameInfo.LastPlayedPlayer = proto.String(playerUid)

		redisClient.Del(ctx, "drawn:"+gameId+":"+playerUid)

		returnMessage.GetUno().NextPlayer = proto.String(nextPlayer)
		returnMessage.GetUno().Aggregate = proto.Int32(1)
	}

	returnMessageB, err := helpers.MarshalProto(returnMessage)
	if err != nil {
		log.Printf("Could not marshal return message %s: %v", gameId, err)
		return nil
	}

	drawSender(h, gameId, returnMessageB, playerUid, false)
	returnMessage.GetUno().CardDraw.DrawnCards = drawnCards
	returnMessageOwner, err := helpers.MarshalProto(returnMessage)
	if err != nil {
		log.Printf("Could not marshal return message %s: %v", gameId, err)
		return nil
	}
	drawSender(h, gameId, returnMessageOwner, playerUid, true)

	raw, err = helpers.MarshalProto(gameInfo)
	if err != nil {
		log.Printf("Could not marshal game %s: %v", gameId, err)
		return nil
	}
	err = redisClient.Set(ctx, gameId, string(raw), 0).Err()
	if err != nil {
		log.Printf("Could not set game %s: %v", gameId, err)
		return nil
	}

	MaybeScheduleUnoBotPlay(gameId, gameInfo)
	return nil
}

func drawHelper(drawPile []string, noOfCards int) ([]string, []string, error) {
	var drawnCards []string
	var remainingCards []string
	drawPileSize := len(drawPile)

	if drawPileSize < noOfCards {
		return nil, nil, errors.New("not enough cards in draw pile")
	}

	startIndex := drawPileSize - noOfCards

	drawnCards = drawPile[startIndex:]
	remainingCards = drawPile[:startIndex]

	return drawnCards, remainingCards, nil
}

func drawSender(h *hub.Hub, gameId string, payload []byte, playerUid string, isOwner bool) {
	if isOwner {
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   payload,
			TargetUID: playerUid,
		})
	} else {
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:     gameId,
			Payload:    payload,
			ExcludeUID: playerUid,
		})
	}
}

func ForgotToSayUno(c *websocket.Conn, message *pb.Message) error {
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

	singleCardPlayers := []string{}

	for _, player := range gameInfo.UnoPlayers {
		if len(player.Hand) == 1 {
			singleCardPlayers = append(singleCardPlayers, player.PlayerId)
		}
	}

	caughtPlayer := ""

	if len(singleCardPlayers) > 0 {
		for _, player := range singleCardPlayers {
			if player == *gameInfo.LastPlayedPlayer {
				caughtPlayer = player

				if funk.Contains(gameInfo.SaidUnoPlayers, player) {
					errMsg := helpers.ErrorHelper("Error", "The player has already said uno")

					returnMessage := &pb.Message{
						Payload: &pb.Message_Error{
							Error: errMsg,
						},
					}

					returnMessageB, err := helpers.MarshalProto(returnMessage)
					if err != nil {
						log.Printf("Could not marshal return message %s: %v", gameId, err)
						return nil
					}

					h.Broadcast(context.Background(), hub.BroadcastRequest{
						GameID:  gameId,
						Payload: returnMessageB,
					})

					return nil
				}

				drawnCards, remainingCards, err := drawHelper(gameInfo.DrawPile, 2)
				if err != nil {
					log.Printf("Could not draw cards %s: %v", gameId, err)
					return nil
				}

				gameInfo.DrawPile = remainingCards

				for _, player := range gameInfo.UnoPlayers {
					if player.PlayerId == caughtPlayer {
						player.Hand = append(player.Hand, drawnCards...)
						break
					}
				}

				raw, err := helpers.MarshalProto(&gameInfo)
				if err != nil {
					log.Printf("Could not marshal game %s: %v", gameId, err)
					return nil
				}
				err = redisClient.Set(ctx, gameId, string(raw), 0).Err()
				if err != nil {
					log.Printf("Could not set game %s: %v", gameId, err)
					return nil
				}

				returnMesageOwner := &pb.Message{
					Payload: &pb.Message_Uno{
						Uno: &pb.Uno{
							ActionType: "CAUGHT_PLAYER",
							CardDraw: &pb.CardDraw{
								PlayerId:   caughtPlayer,
								DrawnCards: drawnCards,
								Penalty:    true,
							},
						},
					},
				}

				returnMessageOwnerB, err := helpers.MarshalProto(returnMesageOwner)
				if err != nil {
					log.Printf("Could not marshal return message %s: %v", gameId, err)
					return nil
				}
				// Send to the caught player
				h.Broadcast(context.Background(), hub.BroadcastRequest{
					GameID:    gameId,
					Payload:   returnMessageOwnerB,
					TargetUID: caughtPlayer,
				})

				returnMessageOthers := &pb.Message{
					Payload: &pb.Message_Uno{
						Uno: &pb.Uno{
							ActionType: "CAUGHT_PLAYER_RESPONSE",
							CardDraw: &pb.CardDraw{
								PlayerId:  caughtPlayer,
								NoOfCards: 2,
								Penalty:   true,
							},
						},
					},
				}
				returnMessageOthersB, err := helpers.MarshalProto(returnMessageOthers)
				if err != nil {
					log.Printf("Could not marshal return message %s: %v", gameId, err)
					return nil
				}
				// Send to everyone else
				h.Broadcast(context.Background(), hub.BroadcastRequest{
					GameID:     gameId,
					Payload:    returnMessageOthersB,
					ExcludeUID: caughtPlayer,
				})
			}

		}
	}

	return nil
}
