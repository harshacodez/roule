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
)

func RollDice(c *websocket.Conn, message *pb.Message, h *hub.Hub, gameInfo *pb.GameInfo) error {

	diceValue := message.GetLudo().DiceValue

	if gameInfo.CurrentPlayer == nil {
		// Should not happen if game started correctly, but handle gracefully
		log.Println("Error: CurrentPlayer is nil")
		return nil
	}

	if gameInfo.DidEnd {
		return nil
	}

	playerColor := helpers.GetPlayerColor(gameInfo.LudoPlayers, *gameInfo.CurrentPlayer)
	ctx := context.Background()

	isItBot := false

	for _, player := range gameInfo.Players {
		if player.Uid == *gameInfo.CurrentPlayer {
			if player.IsBot {
				isItBot = true
			}
			break
		}
	}

	if c.Locals("user").(models.User).UID != *gameInfo.CurrentPlayer && !isItBot {
		errorMessage := helpers.ErrorHelper("Error", "It's not your turn to roll the dice")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}

		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			log.Printf("Could not marshal return message %s: %v", c.Params("id"), err)
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    c.Params("id"),
			Payload:   returnMessageB,
			TargetUID: c.Locals("user").(models.User).UID,
		})
		return nil
	}

	if isItBot {
		// Backend handles all bot rolls; ignore any client roll for a bot's turn
		return nil
	}

	if *gameInfo.LastPlayedPlayer != "" && *gameInfo.CurrentPlayer == *gameInfo.LastPlayedPlayer && *gameInfo.SixAggregate == 0 {
		errMsg := helpers.ErrorHelper("Error", "You already rolled the dice")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMsg,
			},
		}

		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			log.Printf("Could not marshal return message %s: %v", c.Params("id"), err)
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    c.Params("id"),
			Payload:   returnMessageB,
			TargetUID: c.Locals("user").(models.User).UID,
		})
		return nil
	}

	if *gameInfo.RollCount > *gameInfo.MoveCount && gameInfo.DiceValue == 6 {
		errMsg := helpers.ErrorHelper("Error", "Move the token first")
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
			GameID:    c.Params("id"),
			Payload:   returnMessageB,
			TargetUID: c.Locals("user").(models.User).UID,
		})
		return nil
	}
	gameInfo.DiceValue = diceValue

	*gameInfo.RollCount++

	*gameInfo.LastPlayedPlayer = *gameInfo.CurrentPlayer

	// Ensure TurnAggregate is initialised (kill-bonus counter; only decremented in moveToken)
	if gameInfo.TurnAggregate == nil {
		val := int32(0)
		gameInfo.TurnAggregate = &val
	}

	if gameInfo.SixAggregate == nil {
		val := int32(0)
		gameInfo.SixAggregate = &val
	}

	if diceValue != 6 {
		*gameInfo.SixAggregate = 0
	}

	playableTokens := helpers.PlayableTokensForDice(gameInfo.LudoTokens, playerColor, diceValue)
	gameId := c.Params("id")

	// No valid move for this dice value (e.g. rolled 6 but no token in home to take out and no token can move 6) → end turn
	if len(playableTokens) == 0 {
		if diceValue == 6 {
			*gameInfo.SixAggregate = 0
		}
		CleanUpTurn(gameInfo, gameId)
		nextPlayer := helpers.LudoNextPlayer(gameInfo.Players, *gameInfo.CurrentPlayer, gameInfo.WinnerList)

		*gameInfo.RollCount = 0
		*gameInfo.MoveCount = 0
		*gameInfo.LastPlayedPlayer = "" // Reset so the new current player can roll freely
		gameInfo.CurrentStage = "ROLL"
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

		gameInfo.CurrentPlayer = &nextPlayer
		err := helpers.SetRedis(ctx, gameId, gameInfo)
		if err != nil {
			log.Printf("Could not set redis %s: %v", gameId, err)
			return err
		}

		LudoSender(c, msg, h, "", "")
		MaybeScheduleLudoBotRoll(gameId, gameInfo)

		return nil
	}

	if diceValue == 6 {
		*gameInfo.SixAggregate = *gameInfo.SixAggregate + 1

		if *gameInfo.SixAggregate == 1 {
			playerTokens := helpers.GetPlayerTokens(gameInfo.LudoTokens, *gameInfo.CurrentPlayer, playerColor)
			var firstSixState pb.FirstSixState
			firstSixState.PlayerId = *gameInfo.CurrentPlayer
			firstSixState.Tokens = playerTokens
			firstSixState.Color = playerColor
			gameInfo.FirstSixState = &firstSixState
		}

		if *gameInfo.SixAggregate == 3 {
			for _, token := range gameInfo.LudoTokens {
				tokenColor := strings.Split(token.TokenId, "-")[0]
				if tokenColor == playerColor {
					*token.Position = helpers.GetFirstSixTokenPosition(gameInfo.FirstSixState, token.TokenId)
				}
			}
			multiTokens := helpers.SixStateToLudoToken(gameInfo.FirstSixState)

			CleanUpTurn(gameInfo, gameId)
			nextPlayer := helpers.LudoNextPlayer(gameInfo.Players, *gameInfo.CurrentPlayer, gameInfo.WinnerList)

			gameInfo.CurrentStage = "ROLL"
			msg := &pb.Message{
				Payload: &pb.Message_Ludo{
					Ludo: &pb.Ludo{
						ActionType:    "MULTITOKEN_RESPONSE",
						MultiToken:    multiTokens,
						CurrentPlayer: nextPlayer,
						CurrentStage:  "ROLL",
					},
				},
			}

			diceMsg := &pb.Message{
				Payload: &pb.Message_Ludo{
					Ludo: &pb.Ludo{
						ActionType:   "DICE_RESPONSE",
						DiceValue:    diceValue,
						CurrentStage: "ROLL",
					},
				},
			}

			*gameInfo.SixAggregate = 0
			*gameInfo.TurnAggregate = 0
			*gameInfo.MoveCount = 0
			*gameInfo.RollCount = 0
			*gameInfo.LastPlayedPlayer = "" // Reset so the new current player can roll freely
			gameInfo.CurrentPlayer = &nextPlayer

			err := helpers.SetRedis(ctx, gameId, gameInfo)
			if err != nil {
				log.Printf("Could not set redis %s: %v", gameId, err)
				return err
			}

			// Broadcast to everyone
			LudoSender(c, diceMsg, h, "", "")
			LudoSender(c, msg, h, "", "")
			MaybeScheduleLudoBotRoll(gameId, gameInfo)

			return nil
		}
	}

	if diceValue != 6 && *gameInfo.SixAggregate > 0 {
		*gameInfo.SixAggregate = 0
	}

	if len(playableTokens) == 1 && diceValue != 6 {
		gameInfo.CurrentStage = "MOVE"
		diceMsg := &pb.Message{
			Payload: &pb.Message_Ludo{
				Ludo: &pb.Ludo{
					ActionType:    "DICE_RESPONSE",
					DiceValue:     diceValue,
					CurrentPlayer: *gameInfo.CurrentPlayer,
					CurrentStage:  "MOVE",
				},
			},
		}
		LudoSender(c, diceMsg, h, "", "")

		err := MoveToken(c, c.Params("id"), gameInfo, playableTokens[0].TokenId, playableTokens, "")
		if err != nil {
			log.Printf("Could not move token %s: %v", playableTokens[0].TokenId, err)
			return err
		}
		return nil
	}

	gameInfo.CurrentStage = "MOVE"
	msg := &pb.Message{
		Payload: &pb.Message_Ludo{
			Ludo: &pb.Ludo{
				ActionType:    "DICE_RESPONSE",
				DiceValue:     diceValue,
				CurrentPlayer: *gameInfo.CurrentPlayer,
				CurrentStage:  "MOVE",
			},
		},
	}

	err := helpers.SetRedis(ctx, gameId, gameInfo)
	if err != nil {
		log.Printf("Could not set redis %s: %v", gameId, err)
		return err
	}

	// Broadcast to everyone
	LudoSender(c, msg, h, "", "")

	return nil
}
