package monopoly

import (
	"context"
	"log"
	"roule/config"
	"roule/data"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"
	"time"

	"github.com/gofiber/websocket/v2"
	"github.com/thoas/go-funk"
)

func MonopolyBuy(c *websocket.Conn, message *pb.Message) error {

	redisClient := config.GetRedisClient()
	ctx := context.Background()
	gameId := c.Params("id")

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)

	h := hub.GetHub()

	gameInfo, err := redisClient.Get(context.Background(), gameId).Result()

	if err != nil {
		return err
	}

	buyUid := c.Locals("user").(models.User).UID
	buyPosition := int32(0)
	var buyPrice int32

	var gameInfoProto pb.GameInfo

	err = helpers.UnmarshalProto([]byte(gameInfo), &gameInfoProto)

	if err != nil {
		return err
	}

	for _, player := range gameInfoProto.Players {
		if player.Uid == buyUid {
			buyPosition = player.Position
			break
		}
	}

	//CHECK IF BOUGHT ALREADY!

	if c.Locals("user").(models.User).UID != *gameInfoProto.CurrentPlayer {
		errMessage := helpers.ErrorHelper("It's not your turn to buy", "It's not your turn to buy")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMessage,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			return err
		}
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: c.Locals("user").(models.User).UID,
		})
		return nil
	}

	if boughtCheck(gameInfoProto.Players, buyPosition) {
		errMessage := helpers.ErrorHelper("Position already bought", "Position already bought")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMessage,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			return err
		}
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: buyUid,
		})
		return nil
	}

	buyPrice = int32(data.GetPriceByPosition(int(buyPosition), gameInfoProto.MonopolyBoardTheme))

	playerMoney := int32(0)

	for _, player := range gameInfoProto.Players {
		if player.Uid == buyUid {
			playerMoney = *player.Money
			break
		}
	}

	if playerMoney < buyPrice {
		errMessage := helpers.ErrorHelper("Insufficient funds", "Insufficient funds")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errMessage,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			return err
		}
		h.Broadcast(context.Background(), hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: buyUid,
		})
		return nil
	}
	for i, player := range gameInfoProto.Players {
		if player.Uid == buyUid {
			gameInfoProto.Players[i].Owns = append(player.Owns, buyPosition)
			// Handle optional money field (pointer)
			currentMoney := int32(0)
			if player.Money != nil {
				currentMoney = *player.Money
			}
			newMoney := currentMoney - buyPrice
			gameInfoProto.Players[i].Money = &newMoney
			break
		}
	}

	buyLevel := int32(0)

	gameInfoProto.PositionStatus = append(gameInfoProto.PositionStatus, &pb.PositionStatus{
		Position: &buyPosition,
		Level:    &buyLevel,
	})

	gameInfoProto.CurrentStage = "BOUGHT"

	raw, err := helpers.MarshalProto(&gameInfoProto)
	if err != nil {
		return err
	}

	redisClient.Set(context.Background(), gameId, string(raw), 4*time.Hour)
	if helpers.MoneyTraceEnabled() {
		pos := buyPosition
		cardDetails := data.GetCardDetails(int(buyPosition), gameInfoProto.MonopolyBoardTheme)
		buyPriceNeg := -buyPrice // match frontend: negative amount for outflow
		helpers.LogMoneyTransaction(gameId, "BUY_PROPERTY", &gameInfoProto, &helpers.MoneyTraceLogParams{
			Amount:        &buyPriceNeg,
			FromUid:       buyUid,
			ToUid:         "",
			PropertyIndex: &pos,
			PropertyName:  cardDetails.Name,
			Details:       "player bought property",
		})
	}
	var returnMessage pb.Message

	returnMessage.Payload = &pb.Message_Monopoly{
		Monopoly: &pb.Monopoly{
			ActionType:           "BUY_RESPONSE",
			CurrentStage:         "BOUGHT",
			DoubleAggegateUpdate: gameInfoProto.DoubleAggregate,
			Buy: &pb.Buy{
				PlayerUid: buyUid,
				Position:  buyPosition,
			},
		},
	}

	msgb, err := helpers.MarshalProto(&returnMessage)

	if err != nil {
		return err
	}

	h.Broadcast(context.Background(), hub.BroadcastRequest{
		GameID:  gameId,
		Payload: msgb,
	})

	return nil
}

func boughtCheck(players []*pb.Player, position int32) bool {
	bought := false

	for _, player := range players {
		if funk.Contains(player.Owns, position) {
			bought = true
			break
		}
	}

	return bought
}
