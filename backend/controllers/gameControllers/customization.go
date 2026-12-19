package gameControllers

import (
	"context"
	"errors"
	"log"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"
	"strings"
	"time"

	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
)

func CustomizationHandler(c *websocket.Conn, message *pb.Message, ctx context.Context, client *redis.Client, gameID string) error {

	lock, err := helpers.Lock(ctx, client, gameID)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameID, err)
		return nil
	}
	defer lock.Unlock(ctx)

	game, err := client.Get(ctx, gameID).Result()

	if err != nil {
		log.Printf("Could not get game %s: %v", gameID, err)
		return err
	}

	var gameInfo pb.GameInfo

	err = helpers.UnmarshalProto([]byte(game), &gameInfo)

	if err != nil {
		log.Printf("Could not unmarshal game %s: %v", gameID, err)
		return err
	}

	userId := c.Locals("user").(models.User).UID

	input := message.GetCustomization()

	for i := range gameInfo.Players {
		if gameInfo.Players[i].Uid == userId {
			if input.Token != "" {
				resolved, err := helpers.ResolvePlayerToken(ctx, userId, input.Token, true)
				if err != nil {
					title := "Could not verify purchase"
					msg := "Try again in a moment. If the problem continues, pick a free token."
					var locked *helpers.PremiumTokenLockedError
					if errors.As(err, &locked) {
						title = "Token locked"
						msg = "This token is premium. Unlock it in the Store, then try again."
					} else {
						log.Printf("Customization token resolve error for %s: %v", userId, err)
					}
					errMsg := helpers.ErrorHelper(msg, title)
					h := hub.GetHub()
					errB, _ := helpers.MarshalProto(&pb.Message{Payload: &pb.Message_Error{Error: errMsg}})
					h.Broadcast(ctx, hub.BroadcastRequest{GameID: gameID, Payload: errB, TargetUID: userId})
					return nil
				}
				gameInfo.Players[i].Token = resolved
			}
			if input.Dice != "" {
				gameInfo.Players[i].Dice = input.Dice
			}
			if input.Deck != "" {
				gameInfo.Players[i].Deck = input.Deck
			}
			if input.Color != "" {
				gameInfo.Players[i].Color = input.Color
			}
		}
	}

	if input.Theme != "" {
		// Only host can change board-level themes.
		if userId != gameInfo.Host {
			log.Printf("Customization: non-host %s tried to change theme for game %s", userId, gameID)
			errMsg := helpers.ErrorHelper("Not authorized", "Only the host can change the board theme")
			h := hub.GetHub()
			errB, _ := helpers.MarshalProto(&pb.Message{Payload: &pb.Message_Error{Error: errMsg}})
			h.Broadcast(ctx, hub.BroadcastRequest{GameID: gameID, Payload: errB, TargetUID: userId})
			return nil
		}

		// For Monopoly, theme controls the Monopoly board theme.
		if gameInfo.GameType == "monopoly" {
			gameInfo.MonopolyBoardTheme = input.Theme
		} else {
			// For other games (e.g. Ludo), keep using the generic Theme field.
			gameInfo.Theme = input.Theme
		}
	}

	gameProto, err := helpers.MarshalProto(&gameInfo)

	if err != nil {
		log.Printf("Could not marshal game %s: %v", gameID, err)
		return err
	}

	err = client.Set(ctx, gameID, string(gameProto), 4*time.Hour).Err()
	if err != nil {
		log.Printf("Could not set game %s: %v", gameID, err)
		return err
	}

	customizationType := strings.Split(input.CustomizationType, "_")[0]

	msg := &pb.Message_Customization{
		Customization: &pb.Customization{
			CustomizationType: customizationType,
			UserId:            userId,
			Token:             input.Token,
			Dice:              input.Dice,
			Deck:              input.Deck,
			Color:             input.Color,
			// For Monopoly, expose the selected board theme via Theme so existing
			// frontends listening to customization messages can still react.
			Theme: func() string {
				if gameInfo.GameType == "monopoly" && gameInfo.MonopolyBoardTheme != "" {
					return gameInfo.MonopolyBoardTheme
				}
				return gameInfo.Theme
			}(),
		},
	}

	h := hub.GetHub()
	msgB, err := helpers.MarshalProto(&pb.Message{
		Payload: msg,
	})
	if err != nil {
		log.Printf("Could not marshal message %s: %v", gameID, err)
		return err
	}

	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameID,
		Payload: msgB,
	})

	return nil
}
