package ludo

import (
	"context"
	"log"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"
	"strings"

	"github.com/gofiber/websocket/v2"
	"github.com/thoas/go-funk"
)

func MoveToken(c *websocket.Conn, gameId string, gameInfo *pb.GameInfo, tokenId string, playableTokens []*pb.LudoToken, actorUID string) error {

	h := hub.GetHub()
	ctx := context.Background()

	tokenPosition := helpers.GetTokenPosition(gameInfo.LudoTokens, tokenId)

	diceValue := gameInfo.DiceValue

	playerColor := helpers.GetPlayerColor(gameInfo.LudoPlayers, *gameInfo.CurrentPlayer)

	isItBot := false
	for _, player := range gameInfo.Players {
		if player.Uid == *gameInfo.CurrentPlayer {
			if player.IsBot {
				isItBot = true
			}
			break
		}
	}

	// Bot path: no conn, actorUID is the current player
	if c == nil {
		if actorUID == "" || actorUID != *gameInfo.CurrentPlayer {
			return nil
		}
	} else {
		// Human path: reject if it's a bot's turn (backend handles bot moves only)
		if isItBot {
			return nil
		}
		if *gameInfo.CurrentPlayer != c.Locals("user").(models.User).UID {
			errMsg := helpers.ErrorHelper("Error", "It's not your turn to move")
			returnMessage := &pb.Message{
				Payload: &pb.Message_Error{
					Error: errMsg,
				},
			}

			returnMessageB, err := helpers.MarshalProto(returnMessage)
			if err != nil {
				return err
			}

			h.Broadcast(ctx, hub.BroadcastRequest{
				GameID:    gameId,
				Payload:   returnMessageB,
				TargetUID: c.Locals("user").(models.User).UID,
			})
			return nil
		}
	}

	effectiveGameId := gameId
	if c != nil {
		effectiveGameId = c.Params("id")
	}
	effectiveActorUID := actorUID
	if c != nil {
		effectiveActorUID = c.Locals("user").(models.User).UID
	}

	if gameInfo.DidEnd {
		return nil
	}

	if strings.Split(tokenId, "-")[0] != playerColor {
		errMsg := helpers.ErrorHelper("Error", "Invalid move")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMsg,
			},
		}

		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    effectiveGameId,
			Payload:   returnMessageB,
			TargetUID: effectiveActorUID,
		})
		return nil
	}

	var newPosition int32
	if tokenPosition != -1 {
		newPosition = tokenPosition + diceValue
	} else {
		if diceValue == 6 {
			newPosition = 0
		} else if diceValue != 6 {
			errMsg := helpers.ErrorHelper("Error", "Invalid move")
			returnMessage := &pb.Message{
				Payload: &pb.Message_Error{
					Error: errMsg,
				},
			}
			returnMessageB, err := helpers.MarshalProto(returnMessage)
			if err != nil {
				return err
			}
			h.Broadcast(ctx, hub.BroadcastRequest{
				GameID:    effectiveGameId,
				Payload:   returnMessageB,
				TargetUID: effectiveActorUID,
			})
			return nil
		}
	}

	if newPosition > 56 {
		if len(playableTokens) == 1 {
			CleanUpTurn(gameInfo, effectiveGameId)
			nextPlayer := helpers.LudoNextPlayer(gameInfo.Players, *gameInfo.CurrentPlayer, gameInfo.WinnerList)
			gameInfo.CurrentPlayer = &nextPlayer
			gameInfo.CurrentStage = "ROLL"
			msg := &pb.Message{
				Payload: &pb.Message_Ludo{
					Ludo: &pb.Ludo{
						ActionType:    "MOVE_RESPONSE",
						CurrentPlayer: nextPlayer,
						CurrentStage:  "ROLL",
					},
				},
			}

			err := helpers.SetRedis(ctx, effectiveGameId, gameInfo)
			if err != nil {
				log.Printf("Could not set redis %s: %v", effectiveGameId, err)
				return err
			}
			ludoSend(effectiveGameId, c, msg, h)
			MaybeScheduleLudoBotRoll(effectiveGameId, gameInfo)
			return nil
		} else {
			errMsg := helpers.ErrorHelper("Error", "Invalid move")
			returnMessage := &pb.Message{
				Payload: &pb.Message_Error{
					Error: errMsg,
				},
			}
			returnMessageB, err := helpers.MarshalProto(returnMessage)
			if err != nil {
				return err
			}
			h.Broadcast(ctx, hub.BroadcastRequest{
				GameID:    effectiveGameId,
				Payload:   returnMessageB,
				TargetUID: effectiveActorUID,
			})
			return nil
		}
	}

	*gameInfo.MoveCount++

	if *gameInfo.MoveCount > *gameInfo.RollCount {
		errMsg := helpers.ErrorHelper("Error", "Already moved this turn")
		*gameInfo.MoveCount = 0
		*gameInfo.RollCount = 0
		err := helpers.SetRedis(ctx, effectiveGameId, gameInfo)
		if err != nil {
			log.Printf("Could not set redis %s: %v", effectiveGameId, err)
			return err
		}
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMsg,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    effectiveGameId,
			Payload:   returnMessageB,
			TargetUID: effectiveActorUID,
		})
		return nil
	}

	killedTokens := []string{}

	didWin := false

	//WIN CONDITION: all 4 tokens of current player at home (56).
	// Count tokens already at 56, plus this move lands one on 56.
	if newPosition == 56 {
		currentPlayerColor := helpers.GetPlayerColor(gameInfo.LudoPlayers, *gameInfo.CurrentPlayer)
		homeTokenCount := 0
		for _, token := range gameInfo.LudoTokens {
			if strings.Split(token.TokenId, "-")[0] == currentPlayerColor {
				if *token.Position == 56 {
					homeTokenCount++
				}
			}
		}
		homeTokenCount++ // this move brings one token to 56
		if homeTokenCount == 4 {
			didWin = true
		}
	}

	if didWin {
		winnerUid := *gameInfo.CurrentPlayer
		gameInfo.WinnerList = append(gameInfo.WinnerList, winnerUid)
		gameInfo.DidWin = true

		// Update the winning token position to 56 before saving
		for _, token := range gameInfo.LudoTokens {
			if token.TokenId == tokenId {
				token.Position = &newPosition
				break
			}
		}

		// Auto-end when only 1 or 0 players remain without a win (no point asking to continue).
		// Bot mode: end when the host wins first or when a bot wins — no bot-only playout stuck without END_GAME.
		unfinishedCount := 0
		for _, p := range gameInfo.Players {
			if !p.IsKicked && !funk.Contains(gameInfo.WinnerList, p.Uid) {
				unfinishedCount++
			}
		}
		hostWonInBotMode := gameInfo.IsBotMode && winnerUid == gameInfo.Host
		botWonInBotMode := gameInfo.IsBotMode && helpers.PlayerIsBot(gameInfo.Players, winnerUid)
		autoFinishBots := helpers.TryApplyAutoFinishWhenOnlyBotsRemain(gameInfo)
		if autoFinishBots || unfinishedCount <= 1 || hostWonInBotMode || botWonInBotMode {
			if !autoFinishBots {
				gameInfo.DidEnd = true
			}
		}

		// Build a MOVE_RESPONSE so the last token animates into home and the turn can advance.
		gameInfo.CurrentStage = "ROLL"
		moveMsg := &pb.Message{
			Payload: &pb.Message_Ludo{
				Ludo: &pb.Ludo{
					ActionType:    "MOVE_RESPONSE",
					CurrentPlayer: winnerUid,
					CurrentStage:  "ROLL",
					LudoToken: &pb.LudoToken{
						TokenId:  tokenId,
						Position: &newPosition,
					},
					DiceValue: gameInfo.DiceValue,
				},
			},
		}

		// Reset per-turn aggregates so the current player's turn is finished.
		*gameInfo.MoveCount = 0
		*gameInfo.RollCount = 0
		*gameInfo.LastPlayedPlayer = ""
		gameInfo.LastMovedPlayer = effectiveActorUID
		if gameInfo.TurnAggregate == nil {
			val := int32(0)
			gameInfo.TurnAggregate = &val
		} else {
			*gameInfo.TurnAggregate = 0
		}

		// If the game did not auto-end, advance to the next player.
		if !gameInfo.DidEnd {
			CleanUpTurn(gameInfo, effectiveGameId)
			nextPlayer := helpers.LudoNextPlayer(gameInfo.Players, winnerUid, gameInfo.WinnerList)
			ludoPayload := moveMsg.Payload.(*pb.Message_Ludo).Ludo
			ludoPayload.CurrentPlayer = nextPlayer
			gameInfo.CurrentPlayer = &nextPlayer
		}

		// Persist state and broadcast MOVE_RESPONSE.
		if err := helpers.SetRedis(ctx, effectiveGameId, gameInfo); err != nil {
			log.Printf("Could not set redis %s: %v", effectiveGameId, err)
			return err
		}
		ludoSend(effectiveGameId, c, moveMsg, h)

		winnerCount := int32(len(gameInfo.WinnerList))

		if gameInfo.DidEnd {
			// Only 1 player left unfinished (or everyone finished): end automatically without asking.
			helpers.SaveGameResult(ctx, effectiveGameId, gameInfo)
			endMsg := &pb.Message{
				Payload: &pb.Message_Ludo{
					Ludo: &pb.Ludo{
						ActionType: "END_GAME_RESPONSE",
					},
				},
			}
			ludoSend(effectiveGameId, c, endMsg, h)
			return nil
		}

		// Multiple players still unfinished: ask winner (1st win) or host (subsequent wins) to continue/end.
		// DiceValue is repurposed here to carry the total winner count so the frontend can differentiate.
		winMsg := &pb.Message{
			Payload: &pb.Message_Ludo{
				Ludo: &pb.Ludo{
					ActionType:    "WIN_RESPONSE",
					CurrentPlayer: winnerUid,
					DiceValue:     winnerCount,
				},
			},
		}
		ludoSend(effectiveGameId, c, winMsg, h)
		return nil
	}

	//KILL LOGIC
	if !helpers.IsSafeZone(int(newPosition), strings.Split(tokenId, "-")[0]) {
		collisionTokens := helpers.GetCollisionTokens(gameInfo.LudoTokens, helpers.ColorPosnToRealPosn(strings.Split(tokenId, "-")[0], int(newPosition)), strings.Split(tokenId, "-")[0])

		for _, token := range gameInfo.LudoTokens {
			if funk.Contains(collisionTokens, token.TokenId) {
				negOne := int32(-1)
				token.Position = &negOne
			}
		}

		if len(collisionTokens) > 0 {
			if gameInfo.TurnAggregate == nil {
				val := int32(1)
				gameInfo.TurnAggregate = &val
			} else {
				*gameInfo.TurnAggregate += 1 // kill earns one extra turn
			}
		}
		killedTokens = append(killedTokens, collisionTokens...)

	}

	for _, token := range gameInfo.LudoTokens {
		if token.TokenId == tokenId {
			*token.Position = newPosition
		}
	}

	gameInfo.CurrentStage = "ROLL"
	msg := &pb.Message{
		Payload: &pb.Message_Ludo{
			Ludo: &pb.Ludo{
				ActionType:    "MOVE_RESPONSE",
				CurrentPlayer: *gameInfo.CurrentPlayer,
				CurrentStage:  "ROLL",
				LudoToken: &pb.LudoToken{
					TokenId:  tokenId,
					Position: &newPosition,
				},
				DiceValue: gameInfo.DiceValue,
			},
		},
	}

	ludoPayload := msg.Payload.(*pb.Message_Ludo).Ludo
	if len(killedTokens) > 0 {
		ludoPayload.KilledTokens = killedTokens
	}

	*gameInfo.MoveCount = 0
	*gameInfo.RollCount = 0
	*gameInfo.LastPlayedPlayer = ""
	gameInfo.LastMovedPlayer = effectiveActorUID

	// Safety: ensure TurnAggregate is non-nil before reading
	if gameInfo.TurnAggregate == nil {
		val := int32(0)
		gameInfo.TurnAggregate = &val
	}

	if diceValue == 6 || *gameInfo.TurnAggregate > 0 {
		// Player earns an extra turn.
		// If it's because of a kill (not a 6), consume one kill-bonus now.
		// If it's because of a 6, preserve TurnAggregate so the kill bonus
		// is still available for the next extra turn.
		if diceValue != 6 && *gameInfo.TurnAggregate > 0 {
			*gameInfo.TurnAggregate--
		}

		err := helpers.SetRedis(ctx, effectiveGameId, gameInfo)
		if err != nil {
			log.Printf("Could not set redis %s: %v", effectiveGameId, err)
			return err
		}

		ludoSend(effectiveGameId, c, msg, h)
		MaybeScheduleLudoBotRoll(effectiveGameId, gameInfo)

		return nil
	}

	CleanUpTurn(gameInfo, effectiveGameId)
	nextPlayer := helpers.LudoNextPlayer(gameInfo.Players, *gameInfo.CurrentPlayer, gameInfo.WinnerList)
	ludoPayload.CurrentPlayer = nextPlayer
	gameInfo.CurrentPlayer = &nextPlayer
	msg.Payload.(*pb.Message_Ludo).Ludo.CurrentPlayer = nextPlayer
	err := helpers.SetRedis(ctx, effectiveGameId, gameInfo)
	if err != nil {
		log.Printf("Could not set redis %s: %v", effectiveGameId, err)
		return err
	}

	ludoSend(effectiveGameId, c, msg, h)
	MaybeScheduleLudoBotRoll(effectiveGameId, gameInfo)
	return nil
}
