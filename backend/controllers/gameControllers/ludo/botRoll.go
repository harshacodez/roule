package ludo

import (
	"context"
	"log"
	"math/rand"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	pb "roule/proto"
	"roule/recovery"
	"strings"
	"time"
)

const (
	ludoBotRollDelay = 1200 * time.Millisecond // Delay before bot rolls so it feels natural
	ludoBotMoveDelay = 2400 * time.Millisecond // Delay after dice shows before bot moves
)

// ScheduleLudoBotRoll is called when the turn advances to a bot (or when the first player is a bot at game start).
// It runs after a delay and performs the dice roll and any auto-move entirely from the backend.
func ScheduleLudoBotRoll(gameId string) {
	defer recovery.RecoverPanicWithLabel("ScheduleLudoBotRoll")()
	time.Sleep(ludoBotRollDelay)

	ctx := context.Background()
	redisClient := config.GetRedisClient()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s (ludo bot roll): %v", gameId, err)
		return
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("Could not get game %s (ludo bot roll): %v", gameId, err)
		return
	}

	var gameInfo pb.GameInfo
	if err = helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("Could not unmarshal game %s (ludo bot roll): %v", gameId, err)
		return
	}

	if gameInfo.CurrentPlayer == nil {
		return
	}

	if gameInfo.DidEnd {
		return
	}

	var isBot bool
	for _, p := range gameInfo.Players {
		if p.Uid == *gameInfo.CurrentPlayer {
			isBot = p.IsBot
			break
		}
	}
	if !isBot {
		return
	}

	diceValue := int32(rand.Intn(6) + 1)
	gameInfo.DiceValue = diceValue

	if gameInfo.RollCount == nil {
		gameInfo.RollCount = new(int32)
	}
	*gameInfo.RollCount++

	if gameInfo.LastPlayedPlayer == nil {
		gameInfo.LastPlayedPlayer = new(string)
	}
	*gameInfo.LastPlayedPlayer = *gameInfo.CurrentPlayer

	if gameInfo.TurnAggregate == nil {
		gameInfo.TurnAggregate = new(int32)
	}
	if gameInfo.SixAggregate == nil {
		gameInfo.SixAggregate = new(int32)
	}
	if diceValue != 6 {
		*gameInfo.SixAggregate = 0
	}

	playerColor := helpers.GetPlayerColor(gameInfo.LudoPlayers, *gameInfo.CurrentPlayer)
	playableTokens := helpers.PlayableTokensForDice(gameInfo.LudoTokens, playerColor, diceValue)

	h := hub.GetHub()
	sendFn := func(m *pb.Message) { LudoBroadcast(gameId, m, h, "", "") }

	// No playable tokens -> advance to next player (skip turn: no move or all tokens home)
	if len(playableTokens) == 0 {
		CleanUpTurn(&gameInfo, gameId)
		nextPlayer := helpers.LudoNextPlayer(gameInfo.Players, *gameInfo.CurrentPlayer, gameInfo.WinnerList)
		*gameInfo.RollCount = 0
		*gameInfo.MoveCount = 0
		*gameInfo.LastPlayedPlayer = ""
		gameInfo.CurrentStage = "ROLL"
		gameInfo.CurrentPlayer = &nextPlayer
		msg := &pb.Message{
			Payload: &pb.Message_Ludo{
				Ludo: &pb.Ludo{
					ActionType:    "DICE_RESPONSE",
					DiceValue:     diceValue,
					CurrentPlayer: nextPlayer,
					CurrentStage:  "ROLL",
				},
			},
		}
		if err := helpers.SetRedis(ctx, gameId, &gameInfo); err != nil {
			log.Printf("Could not set redis %s: %v", gameId, err)
			return
		}
		sendFn(msg)
		MaybeScheduleLudoBotRoll(gameId, &gameInfo)
		return
	}

	// Three 6s: move all tokens from FirstSixState and advance
	if diceValue == 6 {
		*gameInfo.SixAggregate++
		if *gameInfo.SixAggregate == 1 {
			playerTokens := helpers.GetPlayerTokens(gameInfo.LudoTokens, *gameInfo.CurrentPlayer, playerColor)
			gameInfo.FirstSixState = &pb.FirstSixState{
				PlayerId: *gameInfo.CurrentPlayer,
				Tokens:   playerTokens,
				Color:    playerColor,
			}
		}
		if *gameInfo.SixAggregate == 3 {
			for _, token := range gameInfo.LudoTokens {
				tokenColor := strings.Split(token.TokenId, "-")[0]
				if tokenColor == playerColor && gameInfo.FirstSixState != nil {
					*token.Position = helpers.GetFirstSixTokenPosition(gameInfo.FirstSixState, token.TokenId)
				}
			}
			multiTokens := helpers.SixStateToLudoToken(gameInfo.FirstSixState)
			CleanUpTurn(&gameInfo, gameId)
			nextPlayer := helpers.LudoNextPlayer(gameInfo.Players, *gameInfo.CurrentPlayer, gameInfo.WinnerList)
			*gameInfo.SixAggregate = 0
			*gameInfo.TurnAggregate = 0
			*gameInfo.MoveCount = 0
			*gameInfo.RollCount = 0
			*gameInfo.LastPlayedPlayer = ""
			gameInfo.CurrentPlayer = &nextPlayer
			if err := helpers.SetRedis(ctx, gameId, &gameInfo); err != nil {
				log.Printf("Could not set redis %s: %v", gameId, err)
				return
			}
			sendFn(&pb.Message{
				Payload: &pb.Message_Ludo{
					Ludo: &pb.Ludo{
						ActionType:   "DICE_RESPONSE",
						DiceValue:    diceValue,
						CurrentStage: "ROLL",
					},
				},
			})
			sendFn(&pb.Message{
				Payload: &pb.Message_Ludo{
					Ludo: &pb.Ludo{
						ActionType:    "MULTITOKEN_RESPONSE",
						MultiToken:    multiTokens,
						CurrentPlayer: nextPlayer,
						CurrentStage:  "ROLL",
					},
				},
			})
			MaybeScheduleLudoBotRoll(gameId, &gameInfo)
			return
		}
	}
	if diceValue != 6 && *gameInfo.SixAggregate > 0 {
		*gameInfo.SixAggregate = 0
	}

	// Exactly one playable token and not 6: broadcast MOVE then schedule backend move (with delay)
	if len(playableTokens) == 1 && diceValue != 6 {
		gameInfo.CurrentStage = "MOVE"
		if err := helpers.SetRedis(ctx, gameId, &gameInfo); err != nil {
			log.Printf("Could not set redis %s: %v", gameId, err)
			return
		}
		sendFn(&pb.Message{
			Payload: &pb.Message_Ludo{
				Ludo: &pb.Ludo{
					ActionType:    "DICE_RESPONSE",
					DiceValue:     diceValue,
					CurrentPlayer: *gameInfo.CurrentPlayer,
					CurrentStage:  "MOVE",
				},
			},
		})
		go ScheduleLudoBotMove(gameId)
		return
	}

	// diceValue == 6 with playable tokens: broadcast MOVE then schedule backend move
	if len(playableTokens) > 0 && diceValue == 6 {
		gameInfo.CurrentStage = "MOVE"
		if err := helpers.SetRedis(ctx, gameId, &gameInfo); err != nil {
			log.Printf("Could not set redis %s: %v", gameId, err)
			return
		}
		sendFn(&pb.Message{
			Payload: &pb.Message_Ludo{
				Ludo: &pb.Ludo{
					ActionType:    "DICE_RESPONSE",
					DiceValue:     diceValue,
					CurrentPlayer: *gameInfo.CurrentPlayer,
					CurrentStage:  "MOVE",
				},
			},
		})
		go ScheduleLudoBotMove(gameId)
		return
	}

	// Multiple playable tokens and not 6: broadcast MOVE then schedule backend move
	if len(playableTokens) > 1 && diceValue != 6 {
		gameInfo.CurrentStage = "MOVE"
		if err := helpers.SetRedis(ctx, gameId, &gameInfo); err != nil {
			log.Printf("Could not set redis %s: %v", gameId, err)
			return
		}
		sendFn(&pb.Message{
			Payload: &pb.Message_Ludo{
				Ludo: &pb.Ludo{
					ActionType:    "DICE_RESPONSE",
					DiceValue:     diceValue,
					CurrentPlayer: *gameInfo.CurrentPlayer,
					CurrentStage:  "MOVE",
				},
			},
		})
		go ScheduleLudoBotMove(gameId)
		return
	}

	// Fallback: MOVE stage (e.g. one playable with 6)
	gameInfo.CurrentStage = "MOVE"
	if err := helpers.SetRedis(ctx, gameId, &gameInfo); err != nil {
		log.Printf("Could not set redis %s: %v", gameId, err)
		return
	}
	sendFn(&pb.Message{
		Payload: &pb.Message_Ludo{
			Ludo: &pb.Ludo{
				ActionType:    "DICE_RESPONSE",
				DiceValue:     diceValue,
				CurrentPlayer: *gameInfo.CurrentPlayer,
				CurrentStage:  "MOVE",
			},
		},
	})
	go ScheduleLudoBotMove(gameId)
}

// ScheduleLudoBotMove runs after a delay and performs the bot's token move on the backend.
// Called after the bot has rolled and the game is in MOVE stage; picks a token and calls MoveToken.
func ScheduleLudoBotMove(gameId string) {
	defer recovery.RecoverPanicWithLabel("ScheduleLudoBotMove")()
	time.Sleep(ludoBotMoveDelay)

	ctx := context.Background()
	redisClient := config.GetRedisClient()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s (ludo bot move): %v", gameId, err)
		return
	}
	defer lock.Unlock(ctx)

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("Could not get game %s (ludo bot move): %v", gameId, err)
		return
	}

	var gameInfo pb.GameInfo
	if err = helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("Could not unmarshal game %s (ludo bot move): %v", gameId, err)
		return
	}

	if gameInfo.CurrentPlayer == nil || gameInfo.CurrentStage != "MOVE" {
		return
	}

	if gameInfo.DidEnd {
		return
	}

	var isBot bool
	for _, p := range gameInfo.Players {
		if p.Uid == *gameInfo.CurrentPlayer {
			isBot = p.IsBot
			break
		}
	}
	if !isBot {
		return
	}

	playerColor := helpers.GetPlayerColor(gameInfo.LudoPlayers, *gameInfo.CurrentPlayer)
	diceValue := int32(0)
	if gameInfo.DiceValue > 0 {
		diceValue = gameInfo.DiceValue
	}
	playableTokens := helpers.PlayableTokensForDice(gameInfo.LudoTokens, playerColor, diceValue)
	if len(playableTokens) == 0 {
		return
	}

	// Pick best token using same scoring as frontend (kill, finish, start, safe, danger, escape)
	best := pickBestPlayableToken(playableTokens, &gameInfo, playerColor, diceValue)
	if best == nil {
		best = playableTokens[0]
	}
	tokenId := best.TokenId
	_ = MoveToken(nil, gameId, &gameInfo, tokenId, playableTokens, *gameInfo.CurrentPlayer)
}

// MaybeScheduleLudoBotRoll schedules a bot roll if the current player in gameInfo is a bot.
// Call after advancing the turn (e.g. from dice.go or moveToken.go).
func MaybeScheduleLudoBotRoll(gameId string, gameInfo *pb.GameInfo) {
	if gameInfo == nil || gameInfo.CurrentPlayer == nil || gameInfo.DidEnd {
		return
	}
	for _, p := range gameInfo.Players {
		if p.Uid == *gameInfo.CurrentPlayer && p.IsBot {
			go ScheduleLudoBotRoll(gameId)
			return
		}
	}
}
