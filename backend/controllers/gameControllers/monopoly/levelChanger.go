package monopoly

import (
	"context"
	"fmt"
	"log"
	"roule/data"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"
	"time"

	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
	"github.com/thoas/go-funk"
)

func LevelChanger(c *websocket.Conn, message *pb.Message, redisClient *redis.Client, ctx context.Context) error {

	lock, err := helpers.Lock(ctx, redisClient, c.Params("id"))
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", c.Params("id"), err)
		return nil
	}
	defer lock.Unlock(ctx)

	h := hub.GetHub()

	game, err := redisClient.Get(ctx, c.Params("id")).Result()
	if err != nil {
		log.Printf("Could not get game %s: %v", c.Params("id"), err)
		return nil
	}

	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		log.Printf("Could not unmarshal game %s: %v", c.Params("id"), err)
		return nil
	}

	upgradeType := message.GetMonopoly().GetLevel().GetLevelType()
	position := message.GetMonopoly().GetLevel().GetPosition()

	// Mortgage/Unmortgage only allowed when game setting is enabled
	if upgradeType == "MORTGAGE" || upgradeType == "UNMORTGAGE" {
		if !gameInfo.GetMortgage() {
			errMsg := helpers.ErrorHelper("Mortgage disabled", "Mortgage is not enabled for this game")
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
				GameID:    c.Params("id"),
				Payload:   returnMessageB,
				TargetUID: c.Locals("user").(models.User).UID,
			})
			return nil
		}
	}

	if upgradeType == "BUILD" {
		var newLevel int32

		// Find existing level or initialize
		existingLevelIndex := -1
		for i, level := range gameInfo.PositionStatus {
			if *level.Position == position {
				existingLevelIndex = i
				newLevel = *level.Level + 1
				break
			}
		}

		// If not found, it starts at level 0, so next is 1
		if existingLevelIndex == -1 {
			newLevel = 1
		}

		if newLevel > 5 {
			errMsg := helpers.ErrorHelper("Max level reached", "Max level reached")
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
				GameID:    c.Params("id"),
				Payload:   returnMessageB,
				TargetUID: c.Locals("user").(models.User).UID,
			})
			return nil
		}

		if !data.BuildableCheck(int(position), gameInfo.MonopolyBoardTheme, c.Locals("user").(models.User).UID, gameInfo.Players) {
			errMsg := helpers.ErrorHelper("Not buildable", "Not buildable")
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
				GameID:    c.Params("id"),
				Payload:   returnMessageB,
				TargetUID: c.Locals("user").(models.User).UID,
			})
			return nil
		}

		// Even build: may only build on the property with the minimum level in the set
		if gameInfo.GetEvenBuild() && !data.EvenBuildAllowed(int(position), gameInfo.MonopolyBoardTheme, c.Locals("user").(models.User).UID, gameInfo.Players, gameInfo.PositionStatus) {
			errMsg := helpers.ErrorHelper("Even build", "Build evenly: add a house to the property in this set that has the fewest houses first.")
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
				GameID:    c.Params("id"),
				Payload:   returnMessageB,
				TargetUID: c.Locals("user").(models.User).UID,
			})
			return nil
		}

		var updatedMoney int32
		cardCountry := data.GetCardDetails(int(position), gameInfo.MonopolyBoardTheme)
		highestPrice := data.GetHighestPrice(gameInfo.MonopolyBoardTheme, cardCountry.Icon)
		buildCost := CalculateUpgradePrice(float64(highestPrice))

		// Check funds before modifying state
		var currentPlayer *pb.Player
		for _, player := range gameInfo.Players {
			if player.Uid == c.Locals("user").(models.User).UID {
				currentPlayer = player
				break
			}
		}

		if currentPlayer == nil || *currentPlayer.Money < int32(buildCost) {
			errMsg := helpers.ErrorHelper("Insufficient funds", "Insufficient funds")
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
				GameID:    c.Params("id"),
				Payload:   returnMessageB,
				TargetUID: c.Locals("user").(models.User).UID,
			})
			return nil
		}

		// Apply money deduction
		*currentPlayer.Money -= int32(buildCost)
		updatedMoney = *currentPlayer.Money

		// Update or Add Level
		if existingLevelIndex != -1 {
			gameInfo.PositionStatus[existingLevelIndex].Level = &newLevel
		} else {
			gameInfo.PositionStatus = append(gameInfo.PositionStatus, &pb.PositionStatus{
				Position: &position,
				Level:    &newLevel,
			})
		}

		raw, err := helpers.MarshalProto(&gameInfo)
		if err != nil {
			return err
		}
		redisClient.Set(ctx, c.Params("id"), string(raw), 4*time.Hour)
		if helpers.MoneyTraceEnabled() {
			buildCostInt := int32(buildCost)
			pos := position
			helpers.LogMoneyTransaction(c.Params("id"), "BUILD", &gameInfo, &helpers.MoneyTraceLogParams{
				Amount:        &buildCostInt,
				FromUid:       c.Locals("user").(models.User).UID,
				PropertyIndex: &pos,
				PropertyName:  cardCountry.Name,
				Details:       "build house/hotel",
			})
		}
		// Broadcast BUILD_RESPONSE to all clients
		msg := &pb.Message{
			Payload: &pb.Message_Monopoly{
				Monopoly: &pb.Monopoly{
					ActionType: "BUILD_RESPONSE",
					Level: &pb.Level{
						Position:  position,
						LevelType: fmt.Sprintf("%d", newLevel),
					},
					MoneyUpdate: &pb.MoneyUpdate{
						PlayerUid: c.Locals("user").(models.User).UID,
						Money:     &updatedMoney,
					},
				},
			},
		}
		MonopolySender(c, msg, h, "", "")
	}

	if upgradeType == "DEMOLISH" {
		var newLevel int32

		for _, level := range gameInfo.PositionStatus {
			if *level.Position == position {
				newLevel = *level.Level - 1
				break
			}
		}

		if newLevel < 0 {
			errMsg := helpers.ErrorHelper("Min level reached", "Min level reached")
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
				GameID:    c.Params("id"),
				Payload:   returnMessageB,
				TargetUID: c.Locals("user").(models.User).UID,
			})
			return nil
		}

		// Even build: may only demolish on the property with the maximum level in the set
		if gameInfo.GetEvenBuild() && !data.EvenDemolishAllowed(int(position), gameInfo.MonopolyBoardTheme, c.Locals("user").(models.User).UID, gameInfo.Players, gameInfo.PositionStatus) {
			errMsg := helpers.ErrorHelper("Even build", "Demolish evenly: remove a house from the property in this set that has the most houses first.")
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
				GameID:    c.Params("id"),
				Payload:   returnMessageB,
				TargetUID: c.Locals("user").(models.User).UID,
			})
			return nil
		}

		var updatedMoney int32

		for _, level := range gameInfo.PositionStatus {
			if *level.Position == position {
				level.Level = &newLevel
				cardCountry := data.GetCardDetails(int(position), gameInfo.MonopolyBoardTheme)
				highestPrice := data.GetHighestPrice(gameInfo.MonopolyBoardTheme, cardCountry.Icon)
				buildCost := CalculateUpgradePrice(float64(highestPrice))
				for _, player := range gameInfo.Players {
					if player.Uid == c.Locals("user").(models.User).UID {
						*player.Money += int32(buildCost) / 2
						updatedMoney = *player.Money
						break
					}
				}
				break
			}
		}

		raw, err := helpers.MarshalProto(&gameInfo)
		if err != nil {
			return err
		}
		redisClient.Set(ctx, c.Params("id"), string(raw), 4*time.Hour)
		if helpers.MoneyTraceEnabled() {
			card := data.GetCardDetails(int(position), gameInfo.MonopolyBoardTheme)
			highestPrice := data.GetHighestPrice(gameInfo.MonopolyBoardTheme, card.Icon)
			buildCost := CalculateUpgradePrice(float64(highestPrice))
			refund := int32(buildCost) / 2
			pos := position
			helpers.LogMoneyTransaction(c.Params("id"), "DEMOLISH", &gameInfo, &helpers.MoneyTraceLogParams{
				Amount:        &refund,
				ToUid:         c.Locals("user").(models.User).UID,
				PropertyIndex: &pos,
				PropertyName:  card.Name,
				Details:       "demolish house/hotel refund",
			})
		}
		// Broadcast DEMOLISH_RESPONSE to all clients
		msg := &pb.Message{
			Payload: &pb.Message_Monopoly{
				Monopoly: &pb.Monopoly{
					ActionType: "DEMOLISH_RESPONSE",
					Level: &pb.Level{
						Position:  position,
						LevelType: fmt.Sprintf("%d", newLevel),
					},
					MoneyUpdate: &pb.MoneyUpdate{
						PlayerUid: c.Locals("user").(models.User).UID,
						Money:     &updatedMoney,
					},
				},
			},
		}
		MonopolySender(c, msg, h, "", "")
	}

	if upgradeType == "MORTGAGE" {
		theme := gameInfo.MonopolyBoardTheme
		if theme == "" {
			theme = "default"
		}
		card := data.GetCardDetails(int(position), theme)
		halfPrice := int32(card.Price / 2)

		for _, level := range gameInfo.PositionStatus {
			if *level.Position == position {
				*level.Level = -1
				break
			}
		}

		var updatedMoney int32
		for _, player := range gameInfo.Players {
			if player.Uid == c.Locals("user").(models.User).UID {
				if player.Money != nil {
					*player.Money += halfPrice
					updatedMoney = *player.Money
				}
				break
			}
		}

		raw, err := helpers.MarshalProto(&gameInfo)
		if err != nil {
			return err
		}
		redisClient.Set(ctx, c.Params("id"), string(raw), 4*time.Hour)
		if helpers.MoneyTraceEnabled() {
			pos := position
			helpers.LogMoneyTransaction(c.Params("id"), "MORTGAGE", &gameInfo, &helpers.MoneyTraceLogParams{
				Amount:        &halfPrice,
				ToUid:         c.Locals("user").(models.User).UID,
				PropertyIndex: &pos,
				PropertyName:  card.Name,
				Details:       "mortgage property receive half price",
			})
		}
		msg := &pb.Message{
			Payload: &pb.Message_Monopoly{
				Monopoly: &pb.Monopoly{
					ActionType: "MORTGAGE_RESPONSE",
					Level: &pb.Level{
						Position: position,
					},
					MoneyUpdate: &pb.MoneyUpdate{
						PlayerUid: c.Locals("user").(models.User).UID,
						Money:     &updatedMoney,
					},
				},
			},
		}

		MonopolySender(c, msg, h, "", "")
		return nil
	}

	if upgradeType == "UNMORTGAGE" {
		theme := gameInfo.MonopolyBoardTheme
		if theme == "" {
			theme = "default"
		}
		card := data.GetCardDetails(int(position), theme)
		unmortgageCost := int32(card.Price / 2) // Unmortgaging costs half the property price

		// Verify the property is actually mortgaged (level -1)
		var foundMortgaged bool
		for _, level := range gameInfo.PositionStatus {
			if *level.Position == position {
				if *level.Level != -1 {
					errMsg := helpers.ErrorHelper("Not mortgaged", "This property is not mortgaged")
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
						GameID:    c.Params("id"),
						Payload:   returnMessageB,
						TargetUID: c.Locals("user").(models.User).UID,
					})
					return nil
				}
				foundMortgaged = true
				break
			}
		}
		if !foundMortgaged {
			errMsg := helpers.ErrorHelper("Invalid state", "Property position not found or not mortgaged")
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
				GameID:    c.Params("id"),
				Payload:   returnMessageB,
				TargetUID: c.Locals("user").(models.User).UID,
			})
			return nil
		}

		// Check player has enough money
		var currentPlayer *pb.Player
		for _, player := range gameInfo.Players {
			if player.Uid == c.Locals("user").(models.User).UID {
				currentPlayer = player
				break
			}
		}
		if currentPlayer == nil {
			errMsg := helpers.ErrorHelper("Player not found", "Player not found")
			returnMessage := &pb.Message{
				Payload: &pb.Message_Error{
					Error: errMsg,
				},
			}
			returnMessageB, _ := helpers.MarshalProto(returnMessage)
			h.Broadcast(context.Background(), hub.BroadcastRequest{
				GameID:    c.Params("id"),
				Payload:   returnMessageB,
				TargetUID: c.Locals("user").(models.User).UID,
			})
			return nil
		}
		playerMoney := int32(0)
		if currentPlayer.Money != nil {
			playerMoney = *currentPlayer.Money
		}
		if playerMoney < unmortgageCost {
			errMsg := helpers.ErrorHelper("Insufficient funds", fmt.Sprintf("Unmortgaging costs $%d. You need $%d more.", unmortgageCost, unmortgageCost-playerMoney))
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
				GameID:    c.Params("id"),
				Payload:   returnMessageB,
				TargetUID: c.Locals("user").(models.User).UID,
			})
			return nil
		}

		// Deduct unmortgage cost and update level
		for _, player := range gameInfo.Players {
			if player.Uid == c.Locals("user").(models.User).UID {
				if player.Money != nil {
					*player.Money -= unmortgageCost
				} else {
					m := playerMoney - unmortgageCost
					player.Money = &m
				}
				break
			}
		}
		var updatedMoney int32
		for _, p := range gameInfo.Players {
			if p.Uid == c.Locals("user").(models.User).UID && p.Money != nil {
				updatedMoney = *p.Money
				break
			}
		}

		for _, level := range gameInfo.PositionStatus {
			if *level.Position == position {
				*level.Level = 0
				break
			}
		}

		raw, err := helpers.MarshalProto(&gameInfo)
		if err != nil {
			return err
		}
		redisClient.Set(ctx, c.Params("id"), string(raw), 4*time.Hour)
		if helpers.MoneyTraceEnabled() {
			pos := position
			helpers.LogMoneyTransaction(c.Params("id"), "UNMORTGAGE", &gameInfo, &helpers.MoneyTraceLogParams{
				Amount:        &unmortgageCost,
				FromUid:       c.Locals("user").(models.User).UID,
				PropertyIndex: &pos,
				PropertyName:  card.Name,
				Details:       "unmortgage pay half price",
			})
		}
		msg := &pb.Message{
			Payload: &pb.Message_Monopoly{
				Monopoly: &pb.Monopoly{
					ActionType: "UNMORTGAGE_RESPONSE",
					Level: &pb.Level{
						Position:  position,
						LevelType: "0",
					},
					MoneyUpdate: &pb.MoneyUpdate{
						PlayerUid: c.Locals("user").(models.User).UID,
						Money:     &updatedMoney,
					},
				},
			},
		}
		MonopolySender(c, msg, h, "", "")
		return nil
	}

	if upgradeType == "SELL" {
		sellerUid := c.Locals("user").(models.User).UID

		theme := gameInfo.MonopolyBoardTheme
		if theme == "" {
			theme = "default"
		}
		card := data.GetCardDetails(int(position), theme)
		halfPrice := int32(card.Price / 2)

		for _, player := range gameInfo.Players {
			if player.Uid == sellerUid {
				player.Owns = funk.Filter(player.Owns, func(posn int32) bool {
					return posn != int32(position)
				}).([]int32)
				if player.Money != nil {
					*player.Money += halfPrice
				}
				break
			}
		}

		gameInfo.PositionStatus = funk.Filter(gameInfo.PositionStatus, func(status *pb.PositionStatus) bool {
			return *status.Position != position
		}).([]*pb.PositionStatus)
		raw, err := helpers.MarshalProto(&gameInfo)
		if err != nil {
			return err
		}

		redisClient.Set(ctx, c.Params("id"), string(raw), 4*time.Hour)
		if helpers.MoneyTraceEnabled() {
			pos := position
			helpers.LogMoneyTransaction(c.Params("id"), "SELL_BUILDING", &gameInfo, &helpers.MoneyTraceLogParams{
				Amount:        &halfPrice,
				ToUid:         sellerUid,
				PropertyIndex: &pos,
				PropertyName:  card.Name,
				Details:       "sell building to bank receive half price",
			})
		}
		var updatedMoney int32
		for _, p := range gameInfo.Players {
			if p.Uid == sellerUid && p.Money != nil {
				updatedMoney = *p.Money
				break
			}
		}

		// Broadcast SELL_RESPONSE to all clients
		msg := &pb.Message{
			Payload: &pb.Message_Monopoly{
				Monopoly: &pb.Monopoly{
					ActionType: "SELL_RESPONSE",
					Level: &pb.Level{
						Position: position,
					},
					Buy: &pb.Buy{
						PlayerUid: sellerUid,
					},
					MoneyUpdate: &pb.MoneyUpdate{
						PlayerUid: sellerUid,
						Money:     &updatedMoney,
					},
				},
			},
		}

		MonopolySender(c, msg, h, "", "")
	}

	return nil
}
