package monopoly

import (
	"context"
	"log"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"
	"time"

	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
	"github.com/thoas/go-funk"
)

func MonopolyEndTurn(c *websocket.Conn, message *pb.Message, ctx context.Context, redisClient *redis.Client, fromKick bool) error {

	lock, err := helpers.Lock(ctx, redisClient, c.Params("id"))
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", c.Params("id"), err)
		return nil
	}
	defer lock.Unlock(ctx)

	requestingUID := c.Locals("user").(models.User).UID
	return monopolyEndTurnLogic(ctx, redisClient, c.Params("id"), message, fromKick, requestingUID)
}

// MonopolyEndTurnByGameId is used when there is no conn (e.g. backend-triggered bot). It advances the turn without a requesting user.
func MonopolyEndTurnByGameId(ctx context.Context, redisClient *redis.Client, gameId string, message *pb.Message, fromKick bool) error {
	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)
	return monopolyEndTurnLogic(ctx, redisClient, gameId, message, fromKick, "")
}

// monopolyEndTurnLogic does end-turn state update and broadcast. Caller must hold the game lock when calling (e.g. from ApplyDiceRoll bot path).
// requestingUID empty means system-triggered (e.g. bot); validation errors are skipped.
func monopolyEndTurnLogic(ctx context.Context, redisClient *redis.Client, gameId string, message *pb.Message, fromKick bool, requestingUID string) error {

	h := hub.GetHub()

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("Could not get game %s: %v", gameId, err)
		return nil
	}

	var gameInfo pb.GameInfo

	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		log.Printf("Could not unmarshal game %s: %v", gameId, err)
	}

	// Every turn: remove trades that are no longer possible (insufficient money or missing properties).
	removedTrades := RemoveStaleTrades(&gameInfo)
	for _, t := range removedTrades {
		expiredMsg := &pb.Message{
			Payload: &pb.Message_Monopoly{
				Monopoly: &pb.Monopoly{
					ActionType: "TRADE_EXPIRED_RESPONSE",
					Trade:      t,
				},
			},
		}
		expiredB, _ := helpers.MarshalProto(expiredMsg)
		if expiredB != nil {
			h.Broadcast(context.Background(), hub.BroadcastRequest{GameID: gameId, Payload: expiredB})
		}
	}

	isBot := false
	var playerMoney int32

	if requestingUID != "" {
		for _, player := range gameInfo.Players {
			if player.Uid == requestingUID {
				isBot = player.IsBot
				playerMoney = *player.Money
				break
			}
		}
	}

	if requestingUID != "" && !fromKick {
		if gameInfo.CurrentStage == "BEGIN" {
			if !isBot {
				errMsg := helpers.ErrorHelper("Roll the dice first", "Roll the dice first")
				returnMessage := &pb.Message{
					Payload: &pb.Message_Error{
						Error: errMsg,
					},
				}
				returnMessageB, err := helpers.MarshalProto(returnMessage)
				if err != nil {
					return err
				}
				h.Broadcast(context.Background(), hub.BroadcastRequest{
					GameID:    gameId,
					Payload:   returnMessageB,
					TargetUID: requestingUID,
				})
			}
			return nil
		}

		// Guard: player rolled a double and must roll again; do not allow ending turn until they use or lose the extra roll
		if gameInfo.DoubleAggregate > 0 {
			if !isBot {
				errMsg := helpers.ErrorHelper("Roll again — it's your turn!", "Roll again — it's your turn!")
				returnMessage := &pb.Message{
					Payload: &pb.Message_Error{
						Error: errMsg,
					},
				}
				returnMessageB, err := helpers.MarshalProto(returnMessage)
				if err != nil {
					return err
				}
				h.Broadcast(context.Background(), hub.BroadcastRequest{
					GameID:    gameId,
					Payload:   returnMessageB,
					TargetUID: requestingUID,
				})
			}
			return nil
		}
	}

	if requestingUID != "" && playerMoney < 0 {
		errMsg := helpers.ErrorHelper("You cannot end your turn with a negative balance. Clear your debt first (e.g. mortgage or sell).", "Negative balance")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMsg,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			return err
		}
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: requestingUID,
		})
		return nil
	}

	// A real (non-kick) player is about to successfully end their turn.
	// If there was an active vote to kick them, cancel the kick timer and
	// clear any votes targeting this player.
	if requestingUID != "" && !fromKick {
		helpers.Timers().CancelByGameAndType(gameId, "kick")
		for i := range gameInfo.Players {
			if gameInfo.Players[i].Uid == requestingUID {
				gameInfo.Players[i].VotedPlayers = []string{}
				break
			}
		}
	}

	currentPlayerUid := ""
	if gameInfo.CurrentPlayer != nil {
		currentPlayerUid = *gameInfo.CurrentPlayer
	}
	nextPlayer, skippedVacationPlayers := helpers.MonopolyNextPlayer(gameInfo.Players, currentPlayerUid, gameInfo.VacationPlayers)

	if len(skippedVacationPlayers) > 0 {
		filteredVacationPlayers := funk.Filter(gameInfo.VacationPlayers, func(vp string) bool {
			return !funk.Contains(skippedVacationPlayers, vp)
		}).([]string)
		gameInfo.VacationPlayers = filteredVacationPlayers
	}

	// Never set CurrentPlayer to "" (e.g. when current not in list or all others bankrupt/vacation)
	if nextPlayer != "" {
		gameInfo.CurrentPlayer = &nextPlayer
	} else if gameInfo.CurrentPlayer == nil || *gameInfo.CurrentPlayer == "" {
		// Recover corrupted state: set to first non-bankrupt player
		for _, p := range gameInfo.Players {
			if !p.IsBankrupt {
				gameInfo.CurrentPlayer = &p.Uid
				break
			}
		}
	}

	gameInfo.CurrentStage = "BEGIN"

	for _, player := range gameInfo.Players {
		player.VotedPlayers = []string{}
	}

	err = helpers.SetRedis(ctx, gameId, &gameInfo)
	if err != nil {
		log.Printf("Could not set game %s: %v", gameId, err)
		return nil
	}

	currentForResponse := ""
	if gameInfo.CurrentPlayer != nil {
		currentForResponse = *gameInfo.CurrentPlayer
	}
	returnMessage := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType:    "END_TURN_RESPONSE",
				CurrentPlayer: currentForResponse,
				CurrentStage:  gameInfo.CurrentStage,
			},
		},
	}

	err = MonopolyBroadcast(gameId, returnMessage, h, "", "")
	if err != nil {
		log.Printf("Could not send return message %s: %v", gameId, err)
		return nil
	}

	if ApplyMonopolyAutoFinishWhenAllHumansGone(&gameInfo) {
		if err := helpers.SetRedis(ctx, gameId, &gameInfo); err != nil {
			log.Printf("Could not set redis after monopoly auto-finish %s: %v", gameId, err)
			return nil
		}
		if gameInfo.DidEnd {
			helpers.SaveGameResult(ctx, gameId, &gameInfo)
			endGameMsg := &pb.Message{
				Payload: &pb.Message_Monopoly{
					Monopoly: &pb.Monopoly{
						ActionType: "END_GAME_RESPONSE",
					},
				},
			}
			if endGameMsgB, mErr := helpers.MarshalProto(endGameMsg); mErr == nil {
				h.Broadcast(ctx, hub.BroadcastRequest{
					GameID:  gameId,
					Payload: endGameMsgB,
				})
			}
		}
		return nil
	}

	// If the next player is a bot, schedule backend-triggered roll (no frontend needed).
	// When someone just went to jail, add 5s delay so the jail animation can complete before the bot rolls.
	if gameInfo.CurrentPlayer != nil {
		for _, p := range gameInfo.Players {
			if p.Uid == *gameInfo.CurrentPlayer && p.IsBot {
				key := gameId + redisKeyJustWentToJailSuffix
				_, err := redisClient.Get(ctx, key).Result()
				if err == nil {
					_ = redisClient.Del(ctx, key).Err()
					go func() {
						time.Sleep(5 * time.Second)
						TryBotOutOfJailOrScheduleRoll(gameId)
					}()
				} else {
					go TryBotOutOfJailOrScheduleRoll(gameId)
				}
				break
			}
		}
	}

	return nil
}

// monopolyEndTurnLockedWithGameId acquires the lock then runs monopolyEndTurnLogic. Use when no lock is held.
func monopolyEndTurnLockedWithGameId(ctx context.Context, redisClient *redis.Client, gameId string, message *pb.Message, fromKick bool, requestingUID string) error {
	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)
	return monopolyEndTurnLogic(ctx, redisClient, gameId, message, fromKick, requestingUID)
}

// monopolyEndTurnLocked performs end-turn logic assuming the caller already holds the game lock.
// Use MonopolyEndTurn for normal request handling; use this internal helper for call chains that
// already acquired the lock (to avoid deadlocking on a second Lock call).
func monopolyEndTurnLocked(c *websocket.Conn, message *pb.Message, ctx context.Context, redisClient *redis.Client, fromKick bool) error {
	gameId := c.Params("id")
	requestingUID := c.Locals("user").(models.User).UID
	return monopolyEndTurnLogic(ctx, redisClient, gameId, message, fromKick, requestingUID)
}
