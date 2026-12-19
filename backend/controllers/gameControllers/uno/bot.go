package uno

import (
	"context"
	"errors"
	"log"
	"math/rand"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	pb "roule/proto"
	"time"

	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
	"github.com/thoas/go-funk"
)

// botActionDelay returns a random duration between min and max ms for natural-feeling delays.
func botActionDelay(minMs, maxMs int) {
	if minMs >= maxMs {
		time.Sleep(time.Duration(minMs) * time.Millisecond)
		return
	}
	d := minMs + rand.Intn(maxMs-minMs+1)
	time.Sleep(time.Duration(d) * time.Millisecond)
}

// botHandleColorChange handles the color change step after a bot plays a wild card.
// PlayCardCore sets shouldEndTurn=false for wilds, expecting a human COLOR_REQUEST.
// Since the bot already chose a color, we advance the turn ourselves.
func botHandleColorChange(ctx context.Context, h *hub.Hub, redisClient *redis.Client, gameId string, gameInfo *pb.GameInfo) {
	if !gameInfo.ShowColorGrid {
		return
	}

	// Brief pause so the wild card is visible before color grid closes
	botActionDelay(500, 900)

	log.Printf("[BOT] Wild card played, handling color change. Color: %s", *gameInfo.CurrentColor)

	// Advance to next player (same logic as ColorChange handler)
	nextPlayer, skippedPlayersList := helpers.UnoNextPlayer(gameInfo.Players, gameInfo.SkippedPlayers, *gameInfo.CurrentPlayer, *gameInfo.ClockWise, gameInfo.WinnerList)

	if len(skippedPlayersList) > 0 {
		var filtered []string
		for _, s := range gameInfo.SkippedPlayers {
			skip := false
			for _, sk := range skippedPlayersList {
				if s == sk {
					skip = true
					break
				}
			}
			if !skip {
				filtered = append(filtered, s)
			}
		}
		gameInfo.SkippedPlayers = filtered
	}

	gameInfo.CurrentPlayer = &nextPlayer
	gameInfo.ShowColorGrid = false

	log.Printf("[BOT] Turn advanced to %s after wild card", nextPlayer)

	// Save updated state to Redis
	raw, err := helpers.MarshalProto(gameInfo)
	if err != nil {
		log.Printf("[BOT] color change marshal error: %v", err)
		return
	}
	err = redisClient.Set(ctx, gameId, string(raw), 0).Err()
	if err != nil {
		log.Printf("[BOT] color change Redis set error: %v", err)
		return
	}

	// Broadcast COLOR_CHANGE_RESPONSE so frontend closes the color grid and advances turn
	colorChangeMsg := &pb.Message{
		Payload: &pb.Message_Uno{
			Uno: &pb.Uno{
				ActionType:   "COLOR_CHANGE_RESPONSE",
				CurrentColor: gameInfo.CurrentColor,
				NextPlayer:   &nextPlayer,
			},
		},
	}
	colorChangeMsgB, err := helpers.MarshalProto(colorChangeMsg)
	if err != nil {
		log.Printf("[BOT] color change broadcast marshal error: %v", err)
		return
	}
	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: colorChangeMsgB,
	})
}

func botDrawHelper(drawPile []string, noOfCards int) ([]string, []string, error) {
	var drawnCards []string
	var remainingCards []string
	drawPileSize := len(drawPile)

	if drawPileSize < noOfCards {
		// Handle empty draw pile? For now, just return what we have or error
		// Ideally we should reshuffle discard pile, but simpler logic here:
		return nil, nil, errors.New("Not enough cards in draw pile")
	}

	startIndex := drawPileSize - noOfCards

	drawnCards = drawPile[startIndex:]
	remainingCards = drawPile[:startIndex]

	return drawnCards, remainingCards, nil
}

func botCatchPlayer(ctx context.Context, h *hub.Hub, redisClient *redis.Client, gameId string, gameInfo *pb.GameInfo) {
	if gameInfo.LastPlayedPlayer == nil {
		return
	}

	lastPlayerID := *gameInfo.LastPlayedPlayer

	// Check if last player has 1 card
	for i, player := range gameInfo.UnoPlayers {
		if player.PlayerId == lastPlayerID {
			if len(player.Hand) == 1 {
				// Check if they said Uno
				if !funk.Contains(gameInfo.SaidUnoPlayers, lastPlayerID) {
					// 30% chance to catch
					if rand.Float32() < 0.3 {
						log.Printf("[BOT] Catching player %s for not saying Uno!", lastPlayerID)

						botActionDelay(400, 800) // Pause before revealing the catch

						// Penalize: Draw 2 cards
						drawnCards, remainingCards, err := botDrawHelper(gameInfo.DrawPile, 2)
						if err != nil {
							log.Printf("[BOT] Could not draw cards for penalty: %v", err)
							return
						}

						gameInfo.DrawPile = remainingCards
						gameInfo.UnoPlayers[i].Hand = append(gameInfo.UnoPlayers[i].Hand, drawnCards...)

						// Save game state
						raw, err := helpers.MarshalProto(gameInfo)
						if err == nil {
							redisClient.Set(ctx, gameId, string(raw), 0)
						}

						// Broadcast Caught Messages
						// To Victim
						victimMsg := &pb.Message{
							Payload: &pb.Message_Uno{
								Uno: &pb.Uno{
									ActionType: "CAUGHT_PLAYER",
									CardDraw: &pb.CardDraw{
										PlayerId:   lastPlayerID,
										DrawnCards: drawnCards,
										Penalty:    true,
									},
								},
							},
						}
						victimMsgB, _ := helpers.MarshalProto(victimMsg)
						h.Broadcast(ctx, hub.BroadcastRequest{
							GameID:    gameId,
							Payload:   victimMsgB,
							TargetUID: lastPlayerID,
						})

						// To Others
						othersMsg := &pb.Message{
							Payload: &pb.Message_Uno{
								Uno: &pb.Uno{
									ActionType: "CAUGHT_PLAYER_RESPONSE",
									CardDraw: &pb.CardDraw{
										PlayerId:  lastPlayerID,
										NoOfCards: 2,
										Penalty:   true,
									},
								},
							},
						}
						othersMsgB, _ := helpers.MarshalProto(othersMsg)
						h.Broadcast(ctx, hub.BroadcastRequest{
							GameID:     gameId,
							Payload:    othersMsgB,
							ExcludeUID: lastPlayerID,
						})
					}
				}
			}
			break
		}
	}
}

func UnoBotBrain(c *websocket.Conn, message *pb.Message) error {

	ctx := context.Background()

	gameId := c.Params("id")

	redisClient := config.GetRedisClient()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("[BOT] Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()

	h := hub.GetHub()

	if err != nil {
		log.Printf("[BOT] Could not get game %s: %v", gameId, err)
		return nil
	}

	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		log.Printf("[BOT] Could not unmarshal game %s: %v", gameId, err)
		return nil
	}

	botUid := *gameInfo.CurrentPlayer
	isItBot := false

	for _, player := range gameInfo.Players {
		if player.Uid == botUid {
			if player.IsBot {
				isItBot = true
			}
			break
		}
	}

	if !isItBot {
		log.Printf("[BOT] UnoBotBrain called but CurrentPlayer %s is not a bot", botUid)
		return nil
	}

	runUnoBotTurnBody(ctx, h, redisClient, gameId, &gameInfo)
	return nil
}

// runUnoBotTurnBody runs the bot's turn (catch player, play or draw, handle wild). Caller must hold lock and have verified current player is a bot.
func runUnoBotTurnBody(ctx context.Context, h *hub.Hub, redisClient *redis.Client, gameId string, gameInfo *pb.GameInfo) {
	botUid := *gameInfo.CurrentPlayer

	// Try to catch the previous player if they forgot to say Uno
	// botCatchPlayer(ctx, h, redisClient, gameId, gameInfo)

	//Play the bot's turn

	botHand := []string{}

	for _, player := range gameInfo.UnoPlayers {
		if player.PlayerId == botUid {
			botHand = player.Hand
			break
		}
	}

	// Pause so the bot doesn't react instantly (thinking / looking at cards)
	botActionDelay(500, 1100)

	log.Printf("[BOT] Bot %s turn. Hand size: %d, TopCard: %s, Color: %s, Aggregate: %d",
		botUid, len(botHand), gameInfo.TopCard, *gameInfo.CurrentColor, gameInfo.PlusAggregate)

	// Use updated BotAI with CurrentColor and PlusAggregate
	bestCard := BotAI(gameInfo.TopCard, botHand, *gameInfo.CurrentColor, gameInfo.PlusAggregate)

	log.Printf("[BOT] BotAI chose card: '%s'", bestCard)

	if bestCard != "" {
		// Play the card
		chosenColor := ""
		if helpers.FetchCardColor(bestCard) == "black" {
			chosenColor = PickBestColor(botHand)
			log.Printf("[BOT] Wild card detected, chose color: %s", chosenColor)
		}

		// SAY UNO Logic: If we have 2 cards and play 1, we will have 1 left. We must say Uno now.
		if len(botHand) == 2 {
			log.Printf("[BOT] Bot saying Uno!")
			if !funk.Contains(gameInfo.SaidUnoPlayers, botUid) {
				gameInfo.SaidUnoPlayers = append(gameInfo.SaidUnoPlayers, botUid)
				// We don't need to save explicitly here because PlayCardCore saves gameInfo
			}
		}

		err := PlayCardCore(ctx, h, redisClient, gameId, botUid, bestCard, chosenColor, gameInfo)
		if err != nil {
			log.Printf("[BOT] PlayCard error: %v", err)
		}

		// Let the played card be visible before advancing (e.g. color picker or next turn)
		botActionDelay(700, 1200)

		// If a wild card was played, PlayCardCore sets ShowColorGrid=true and does NOT
		// advance the turn (it expects a human COLOR_REQUEST). Handle that for the bot.
		botHandleColorChange(ctx, h, redisClient, gameId, gameInfo)

	} else {
		// Draw the card
		log.Printf("[BOT] No valid card, drawing...")
		botActionDelay(400, 700) // Brief pause before drawing
		err := CardDrawerCore(ctx, h, redisClient, gameId, botUid, gameInfo)
		if err != nil {
			log.Printf("[BOT] CardDrawer error: %v", err)
			return
		}

		// Pause so the draw and new card are visible before playing or passing
		botActionDelay(600, 1000)

		// Check if we can play now
		// We need to re-evaluate based on updated gameInfo (CardDrawerCore updates it in place)

		if *gameInfo.CurrentPlayer == botUid {
			// Get updated hand
			for _, player := range gameInfo.UnoPlayers {
				if player.PlayerId == botUid {
					botHand = player.Hand
					break
				}
			}

			log.Printf("[BOT] After draw, hand size: %d. Trying to play again...", len(botHand))

			// Short delay before playing the drawn card (so it's clear they drew then played)
			botActionDelay(400, 800)

			// Try to find a move again
			newBestCard := BotAI(gameInfo.TopCard, botHand, *gameInfo.CurrentColor, gameInfo.PlusAggregate)
			log.Printf("[BOT] BotAI (after draw) chose card: '%s'", newBestCard)

			if newBestCard != "" {
				chosenColor := ""
				if helpers.FetchCardColor(newBestCard) == "black" {
					chosenColor = PickBestColor(botHand)
					log.Printf("[BOT] Wild card after draw, chose color: %s", chosenColor)
				}

				// SAY UNO Logic check again after draw (unlikely to have 2 cards after draw unless started with 1?, but safe to check)
				// If we drew, hand size increased. If we play, it decreases.
				// If we have 2 cards now, and play 1, say Uno.
				if len(botHand) == 2 {
					log.Printf("[BOT] Bot saying Uno (after draw)!")
					if !funk.Contains(gameInfo.SaidUnoPlayers, botUid) {
						gameInfo.SaidUnoPlayers = append(gameInfo.SaidUnoPlayers, botUid)
					}
				}

				err := PlayCardCore(ctx, h, redisClient, gameId, botUid, newBestCard, chosenColor, gameInfo)
				if err != nil {
					log.Printf("[BOT] PlayCard (after draw) error: %v", err)
				}

				// Let the played card be visible before advancing
				botActionDelay(600, 1000)

				// Handle wild card color change after draw+play too
				botHandleColorChange(ctx, h, redisClient, gameId, gameInfo)
			} else {
				// Pass turn
				log.Printf("[BOT] Cannot play after draw, ending turn")
				botActionDelay(300, 600) // Brief pause before passing
				err := EndTurnCore(ctx, h, redisClient, gameId, botUid, gameInfo)
				if err != nil {
					log.Printf("[BOT] EndTurn error: %v", err)
				}
			}
		} else {
			log.Printf("[BOT] After draw, turn moved to %s (aggregate draw)", *gameInfo.CurrentPlayer)
		}
	}

	log.Printf("[BOT] Bot %s turn complete. Next player: %s", botUid, *gameInfo.CurrentPlayer)
	MaybeScheduleUnoBotPlay(gameId, gameInfo)
}
