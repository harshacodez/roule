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

// ApplyBankruptcy applies bankruptcy for requestPlayerId to gameInfo, persists to Redis, and broadcasts.
// Caller must hold the game lock (e.g. when called from MonopolyBotBrain). Do not call from handlers that need to acquire the lock.
func ApplyBankruptcy(ctx context.Context, redisClient *redis.Client, gameId string, gameInfo *pb.GameInfo, requestPlayerId string, conn *websocket.Conn) error {
	h := hub.GetHub()
	var newHost string

	for i, player := range gameInfo.Players {
		if player.Uid == requestPlayerId {
			// CLEAR PROPERTIES LOGIC
			ownedProperties := player.Owns
			gameInfo.Players[i].Owns = []int32{}

			// Filter out position status for owned properties
			gameInfo.PositionStatus = funk.Filter(gameInfo.PositionStatus, func(ps *pb.PositionStatus) bool {
				return !funk.Contains(ownedProperties, *ps.Position)
			}).([]*pb.PositionStatus)

			gameInfo.Players[i].IsBankrupt = true
			if player.Uid == gameInfo.Host {

				for _, p := range gameInfo.Players {
					if p.Uid != requestPlayerId && !p.IsBankrupt && !p.IsBot {
						newHost = p.Uid
						break
					}
				}

				if newHost != "" {
					gameInfo.Host = newHost
				}

			}
			break
		}
	}

	var endTurnMessage *pb.Message

	if gameInfo.CurrentPlayer != nil && *gameInfo.CurrentPlayer == requestPlayerId {

		currentPlayerUid := *gameInfo.CurrentPlayer
		nextPlayer, skippedVacationPlayers := helpers.MonopolyNextPlayer(gameInfo.Players, currentPlayerUid, gameInfo.VacationPlayers)

		if len(skippedVacationPlayers) > 0 {
			filteredVacationPlayers := funk.Filter(gameInfo.VacationPlayers, func(vp string) bool {
				return !funk.Contains(skippedVacationPlayers, vp)
			}).([]string)
			gameInfo.VacationPlayers = filteredVacationPlayers
		}

		if nextPlayer != "" {
			gameInfo.CurrentPlayer = &nextPlayer
		}
		gameInfo.CurrentStage = "BEGIN"

		endTurnMessage = &pb.Message{
			Payload: &pb.Message_Monopoly{
				Monopoly: &pb.Monopoly{
					ActionType:    "END_TURN_RESPONSE",
					CurrentPlayer: *gameInfo.CurrentPlayer,
					CurrentStage:  gameInfo.CurrentStage,
				},
			},
		}
	}

	var nonBankruptPlayers []string

	for _, player := range gameInfo.Players {
		if !player.IsBankrupt {
			nonBankruptPlayers = append(nonBankruptPlayers, player.Uid)
		}
	}

	// End immediately when every human is out and only bots (or nobody) remain — no bot-vs-bot simulation.
	if !ApplyMonopolyAutoFinishWhenAllHumansGone(gameInfo) && len(nonBankruptPlayers) == 1 {
		winnerUid := nonBankruptPlayers[0]
		gameInfo.WinnerList = append(gameInfo.WinnerList, winnerUid)
		gameInfo.DidWin = true
		// One solvent player left: game is over for everyone (including bot winner — must broadcast END_GAME).
		gameInfo.DidEnd = true
	}

	err := helpers.SetRedis(ctx, gameId, gameInfo)
	if err != nil {
		log.Printf("Could not update game %s: %v", gameId, err)
		return nil
	}
	if gameInfo.DidEnd {
		helpers.SaveGameResult(ctx, gameId, gameInfo)
	}
	if helpers.MoneyTraceEnabled() {
		helpers.LogMoneyTransaction(gameId, "BANKRUPTCY", gameInfo, &helpers.MoneyTraceLogParams{
			FromUid: requestPlayerId,
			Details: "player bankrupt; properties cleared",
		})
	}
	monopolyPayload := &pb.Monopoly{
		ActionType: "BANKRUPTCY_RESPONSE",
		Bankruptcy: &pb.Bankruptcy{
			PlayerUid:  requestPlayerId,
			IsBankrupt: true,
		},
	}

	if len(gameInfo.WinnerList) > 0 {
		monopolyPayload.Winner = gameInfo.WinnerList[0]
	}

	returnMessage := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: monopolyPayload,
		},
	}

	if newHost != "" {

		hostUpdate := &pb.GameInfo{
			Host: newHost,
		}

		hostUpdateB, err := helpers.MarshalProto(hostUpdate)
		if err != nil {
			log.Printf("Could not marshal host update %s: %v", gameId, err)
			return nil
		}

		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:  gameId,
			Payload: hostUpdateB,
		})

	}

	if conn != nil {
		MonopolySender(conn, returnMessage, h, "", "")
		if endTurnMessage != nil {
			MonopolySender(conn, endTurnMessage, h, "", "")
		}
	} else {
		MonopolyBroadcast(gameId, returnMessage, h, "", "")
		if endTurnMessage != nil {
			MonopolyBroadcast(gameId, endTurnMessage, h, "", "")
		}
	}

	// When the game ended, send END_GAME_RESPONSE so the frontend redirects to the result screen.
	if gameInfo.DidEnd {
		endGameMsg := &pb.Message{
			Payload: &pb.Message_Monopoly{
				Monopoly: &pb.Monopoly{
					ActionType: "END_GAME_RESPONSE",
				},
			},
		}
		endGameMsgB, err := helpers.MarshalProto(endGameMsg)
		if err == nil {
			h.Broadcast(ctx, hub.BroadcastRequest{
				GameID:  gameId,
				Payload: endGameMsgB,
			})
		}
	}

	// If the next player is a bot and the game did not end, schedule bot turn (same as endTurn).
	if !gameInfo.DidEnd && gameInfo.CurrentPlayer != nil {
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

func BankruptcyHandler(c *websocket.Conn, message *pb.Message, redisClient *redis.Client, ctx context.Context, gameId string, playerUid string) error {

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

	requestPlayerId := playerUid
	if requestPlayerId == "" && c != nil {
		requestPlayerId = c.Locals("user").(models.User).UID
	}

	return ApplyBankruptcy(ctx, redisClient, gameId, &gameInfo, requestPlayerId, c)
}
