package monopoly

import (
	"context"
	"log"
	"roule/data"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"
	"roule/recovery"
	"strings"
	"time"

	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
	"github.com/thoas/go-funk"
	"google.golang.org/protobuf/proto"
)

// passGoAmount is the salary for passing GO; must always be 200. Never deduct from this.
const passGoAmount = 200

// redisKeyJustWentToJail is set when a player is sent to jail so the next bot turn can be delayed (jail animation).
const redisKeyJustWentToJailSuffix = ":justWentToJail"

func setJustWentToJail(ctx context.Context, redisClient *redis.Client, gameId string) {
	key := gameId + redisKeyJustWentToJailSuffix
	_ = redisClient.Set(ctx, key, "1", 30*time.Second).Err()
}

func setFullMoneySnapshotOnMessage(msg *pb.Message, players []*pb.Player) {
	if msg == nil || msg.GetMonopoly() == nil {
		return
	}
	var moneyUpdates []*pb.MoneyUpdate
	for _, p := range players {
		var moneyVal int32
		if p.Money != nil {
			moneyVal = *p.Money
		}
		moneyUpdates = append(moneyUpdates, &pb.MoneyUpdate{
			PlayerUid: p.Uid,
			Money:     proto.Int32(moneyVal),
		})
	}
	msg.GetMonopoly().MultiPlayerMoneyUpdate = &pb.MultiPlayerMoneyUpdate{
		MoneyUpdates: moneyUpdates,
	}
}

func DiceUpdate(c *websocket.Conn, message *pb.Message, ctx context.Context, redisClient *redis.Client) error {

	gameId := c.Params("id")

	h := hub.GetHub()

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

	currentPlayer := gameInfo.CurrentPlayer

	isItBot := false
	for _, player := range gameInfo.Players {
		if player.Uid == *currentPlayer && player.IsBot {
			isItBot = true
			break
		}
	}

	if isItBot {
		if gameInfo.CurrentStage == "ROLLED" {
			monopolyEndTurnLocked(c, message, ctx, redisClient, false)
			return nil
		}

		// Backend triggers bot rolls; reject any client roll for a bot's turn.
		errorMessage := helpers.ErrorHelper("Error", "Bot turns are automatic")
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

	if currentPlayer != nil && *currentPlayer != c.Locals("user").(models.User).UID && !isItBot {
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

	// Guard: player has already rolled this turn (and optionally bought); no extra roll unless they rolled doubles
	if !isItBot && (gameInfo.CurrentStage == "ROLLED" || gameInfo.CurrentStage == "BOUGHT") && gameInfo.DoubleAggregate == 0 {
		errorMessage := helpers.ErrorHelper("You have already rolled this turn. End your turn to continue.", "Already rolled")
		returnMessage := &pb.Message{
			Payload: &pb.Message_Error{
				Error: errorMessage,
			},
		}
		returnMessageB, err := helpers.MarshalProto(returnMessage)
		if err != nil {
			log.Printf("Could not marshal return message %s: %v", gameId, err)
			return err
		}
		h.Broadcast(ctx, hub.BroadcastRequest{
			GameID:    gameId,
			Payload:   returnMessageB,
			TargetUID: c.Locals("user").(models.User).UID,
		})
		return nil
	}

	dicePair := message.GetMonopoly().DicePair

	sendFn := func(m *pb.Message) { MonopolySender(c, m, h, "", "") }
	endTurnFn := func(m *pb.Message, fk bool) { monopolyEndTurnLocked(c, m, ctx, redisClient, fk) }
	ApplyDiceRoll(ctx, redisClient, gameId, &gameInfo, dicePair, isItBot, message, sendFn, endTurnFn)
	return nil
}

// ApplyDiceRoll applies a dice roll to the game state and broadcasts. Used by DiceUpdate (with conn) and by backend-triggered bot roll (without conn).
func ApplyDiceRoll(ctx context.Context, redisClient *redis.Client, gameId string, gameInfo *pb.GameInfo, dicePair *pb.DicePair, isItBot bool, message *pb.Message, sendFn func(*pb.Message), endTurnFn func(*pb.Message, bool)) {
	currentPlayer := gameInfo.CurrentPlayer

	if dicePair.Dice1 == dicePair.Dice2 {
		gameInfo.DoubleAggregate += 1

		currentPlayerJailed := funk.Contains(gameInfo.JailedPlayers, *currentPlayer)

		if currentPlayerJailed {
			// Free the player from jail when they roll doubles
			gameInfo.JailedPlayers = funk.Filter(gameInfo.JailedPlayers, func(jp string) bool {
				return jp != *currentPlayer
			}).([]string)

			// Reset their jail aggregate to 0
			for _, JA := range gameInfo.JailAggregate {
				if JA.PlayerUid == *currentPlayer {
					JA.Aggregate = 0
					break
				}
			}

			// Reset double aggregate since they used their double to get out
			gameInfo.DoubleAggregate = 0

			gameInfo.CurrentStage = "ROLLED"
			if helpers.MoneyTraceEnabled() {
				helpers.LogMoneyTransactionSimple(gameId, "DICE_STATE", gameInfo)
			}
			helpers.SetRedis(ctx, gameId, gameInfo)

			msg := &pb.Message{
				Payload: &pb.Message_Monopoly{
					Monopoly: &pb.Monopoly{
						ActionType: "OUT_OF_JAIL_RESPONSE",
						DicePair:   dicePair,
					},
				},
			}
			sendFn(msg)

			// End turn immediately after getting out of jail
			endTurnFn(msg, false)
			return
		}

		if gameInfo.DoubleAggregate >= 3 && !currentPlayerJailed {
			// Three doubles: go to jail and end turn immediately
			gameInfo.DoubleAggregate = 0

			jailPosition := data.GetJailPosition(gameInfo.MonopolyBoardTheme)

			for _, player := range gameInfo.Players {
				if player.Uid == *currentPlayer {
					player.Position = int32(jailPosition)
					break
				}
			}

			// Add player to jailed players list
			gameInfo.JailedPlayers = append(gameInfo.JailedPlayers, *currentPlayer)

			// Set jail aggregate to 3
			checkPlayerJail := funk.Contains(gameInfo.JailAggregate, func(ja *pb.JailAggregate) bool {
				return ja.PlayerUid == *currentPlayer
			})

			if checkPlayerJail {
				for _, JA := range gameInfo.JailAggregate {
					if JA.PlayerUid == *currentPlayer {
						JA.Aggregate = int32(3)
						break
					}
				}
			} else {
				gameInfo.JailAggregate = append(gameInfo.JailAggregate, &pb.JailAggregate{
					Aggregate: int32(3),
					PlayerUid: *currentPlayer,
				})
			}

			msg := &pb.Message{
				Payload: &pb.Message_Monopoly{
					Monopoly: &pb.Monopoly{
						DicePair: &pb.DicePair{
							Dice1: dicePair.Dice1,
							Dice2: dicePair.Dice2,
						},
						ActionType: "DICE_RESPONSE",
					},
				},
			}
			msg.GetMonopoly().PositionUpdate = &pb.PositionUpdate{
				PlayerUid:     *currentPlayer,
				Position:      int32(jailPosition),
				JailTriggered: true,
				JailAggregate: &pb.JailAggregate{
					Aggregate: 3,
					PlayerUid: *currentPlayer,
				},
			}

			gameInfo.CurrentStage = "ROLLED"
			if helpers.MoneyTraceEnabled() {
				helpers.LogMoneyTransactionSimple(gameId, "DICE_STATE", gameInfo)
			}
			helpers.SetRedis(ctx, gameId, gameInfo)
			sendFn(msg)

			setJustWentToJail(ctx, redisClient, gameId)
			endTurnFn(msg, false)
			return
		}
		msg := &pb.Message{
			Payload: &pb.Message_Monopoly{
				Monopoly: &pb.Monopoly{
					DicePair: &pb.DicePair{
						Dice1: dicePair.Dice1,
						Dice2: dicePair.Dice2,
					},
					DoubleAggegateUpdate: gameInfo.DoubleAggregate,
					ActionType:           "DICE_RESPONSE",
				},
			},
		}

		for _, player := range gameInfo.Players {
			if player.Uid == *currentPlayer {
				newPosition := (player.Position + dicePair.Dice1 + dicePair.Dice2) % gameInfo.TotalCards

				var bonusMoney bool = false

				if newPosition < player.Position {
					*player.Money += int32(passGoAmount)
					bonusMoney = true
					if helpers.MoneyTraceEnabled() {
						amt := int32(passGoAmount)
						helpers.LogMoneyTransaction(gameId, "PASS_GO", gameInfo, &helpers.MoneyTraceLogParams{
							Amount:  &amt,
							ToUid:   *currentPlayer,
							Details: "collect salary",
						})
					}
				}

				player.Position = newPosition

				msg.GetMonopoly().PositionUpdate = &pb.PositionUpdate{
					PlayerUid:       *currentPlayer,
					Position:        player.Position,
					DoubleTriggered: true,
				}

				taxCheck := data.TaxCardCheck(int(player.Position), gameInfo.MonopolyBoardTheme)
				// Position 0 is always GO — never apply tax there (defensive).
				if taxCheck && player.Position != 0 {
					playerMoney := int32(0)
					if player.Money != nil {
						playerMoney = *player.Money
					}
					taxAmount := data.GetTaxAmount(data.GetCardDetails(int(player.Position), gameInfo.MonopolyBoardTheme).Name, playerMoney)
					for _, p := range gameInfo.Players {
						if p.Uid == *currentPlayer {
							if p.Money != nil {
								*p.Money -= int32(taxAmount)
							} else {
								m := playerMoney - int32(taxAmount)
								p.Money = &m
							}
							msg.GetMonopoly().PositionUpdate.MoneyChange = &pb.MoneyChange{
								PlayerUid: *currentPlayer,
								Money:     *p.Money,
							}
							break
						}
					}
					if gameInfo.GetHolidayCash() {
						AddToVacationPot(ctx, redisClient, gameId, taxAmount)
					}
					msg.GetMonopoly().PositionUpdate.RentDeduction = &pb.RentDeduction{
						PlayerUid:     *currentPlayer,
						RentDeduction: int32(taxAmount),
					}
					if helpers.MoneyTraceEnabled() {
						amt := int32(-taxAmount)
						helpers.LogMoneyTransaction(gameId, "TAX", gameInfo, &helpers.MoneyTraceLogParams{
							Amount:  &amt,
							FromUid: *currentPlayer,
							Details: "tax",
						})
					}
				}

				vacationCheck := data.VacationCheck(int(player.Position), gameInfo.MonopolyBoardTheme)

				if vacationCheck {
					gameInfo.VacationPlayers = append(gameInfo.VacationPlayers, *currentPlayer)
					if gameInfo.GetHolidayCash() {
						pot := GetVacationPot(ctx, redisClient, gameId)
						if pot > 0 {
							for _, p := range gameInfo.Players {
								if p.Uid == *currentPlayer {
									if p.Money != nil {
										*p.Money += pot
									} else {
										m := pot
										p.Money = &m
									}
									msg.GetMonopoly().PositionUpdate.MoneyChange = &pb.MoneyChange{
										PlayerUid: *currentPlayer,
										Money:     *p.Money,
									}
									break
								}
							}
							ResetVacationPot(ctx, redisClient, gameId)
							if helpers.MoneyTraceEnabled() && pot > 0 {
								amt := pot
								helpers.LogMoneyTransaction(gameId, "VACATION_POT", gameInfo, &helpers.MoneyTraceLogParams{
									Amount:  &amt,
									ToUid:   *currentPlayer,
									Details: "vacation pot payout",
								})
							}
						}
					}
				}

				isOwned := ownedCheck(gameInfo.Players, player.Position, *currentPlayer)

				if isOwned {
					cardDetails := data.GetCardDetails(int(player.Position), gameInfo.MonopolyBoardTheme)
					propertyOwner := getPropertyOwner(gameInfo.Players, player.Position)

					var rentCost int

					propertySubtype := data.EffectiveSubtype(cardDetails)

					if propertySubtype == "port" || propertySubtype == "company" {
						diceTotal := int(dicePair.Dice1 + dicePair.Dice2)
						rentCost = CalculatePropertyRent(diceTotal, propertyOwner, *currentPlayer, gameInfo.MonopolyBoardTheme, gameInfo.Players, int(player.Position))
					} else if propertySubtype == "city" {
						var cardLevel int32
						for _, s := range gameInfo.PositionStatus {
							if *s.Position == player.Position {
								cardLevel = *s.Level
								break
							}
						}
						rentCost = CalculateRent(float64(cardDetails.Price), int(cardLevel))
					}

					msg.GetMonopoly().PositionUpdate.RentDeduction = &pb.RentDeduction{
						OwnerUid:      propertyOwner,
						PlayerUid:     *currentPlayer,
						RentDeduction: int32(rentCost),
					}

					for _, p := range gameInfo.Players {
						if p.Uid == *currentPlayer {
							*p.Money -= int32(rentCost)
						} else if p.Uid == propertyOwner {
							*p.Money += int32(rentCost)
						}
					}
					if helpers.MoneyTraceEnabled() {
						amt := int32(-rentCost)
						helpers.LogMoneyTransaction(gameId, "RENT", gameInfo, &helpers.MoneyTraceLogParams{
							Amount:  &amt,
							FromUid: *currentPlayer,
							ToUid:   propertyOwner,
							Details: "rent",
						})
					}
					// When player passed GO and paid rent, set MoneyChange now so client always gets +200 and correct final balance
					if bonusMoney {
						var finalMoney int32
						for _, p := range gameInfo.Players {
							if p.Uid == *currentPlayer && p.Money != nil {
								finalMoney = *p.Money
								break
							}
						}
						msg.GetMonopoly().PositionUpdate.MoneyChange = &pb.MoneyChange{
							PlayerUid: *currentPlayer,
							Money:     finalMoney,
						}
					}
				}

				gotojailCheck := data.GoToJailCheck(int(player.Position), gameInfo.MonopolyBoardTheme)

				// Landed on Go to Jail: end turn immediately (double or not)
				if gotojailCheck {
					player.Position = int32(data.GetJailPosition(gameInfo.MonopolyBoardTheme))
					gameInfo.JailedPlayers = append(gameInfo.JailedPlayers, *currentPlayer)

					checkPlayerJail := funk.Contains(gameInfo.JailAggregate, func(ja *pb.JailAggregate) bool {
						return ja.PlayerUid == *currentPlayer
					})

					if checkPlayerJail {
						for _, JA := range gameInfo.JailAggregate {
							if JA.PlayerUid == *currentPlayer {
								JA.Aggregate = int32(3)
								break
							}
						}
					} else {
						gameInfo.JailAggregate = append(gameInfo.JailAggregate, &pb.JailAggregate{
							Aggregate: int32(3),
							PlayerUid: *currentPlayer,
						})
					}

					msg.GetMonopoly().PositionUpdate = &pb.PositionUpdate{
						PlayerUid:       *currentPlayer,
						Position:        player.Position,
						JailTriggered:   true,
						DoubleTriggered: true,
						JailAggregate: &pb.JailAggregate{
							Aggregate: int32(3),
							PlayerUid: *currentPlayer,
						},
					}

					// Reset double aggregate; landing in jail always ends the turn
					gameInfo.DoubleAggregate = 0
					msg.GetMonopoly().DoubleAggegateUpdate = 0

					gameInfo.CurrentStage = "ROLLED"
					if helpers.MoneyTraceEnabled() {
						helpers.LogMoneyTransactionSimple(gameId, "DICE_STATE", gameInfo)
					}
					helpers.SetRedis(ctx, gameId, gameInfo)
					sendFn(msg)

					setJustWentToJail(ctx, redisClient, gameId)
					endTurnFn(msg, false)
					return
				}

				specialCheck, cardName := data.CheckSpecialCard(int(player.Position), gameInfo.MonopolyBoardTheme)

				if specialCheck && !taxCheck {
					cardId, players, title, position := SpecialCardEngine(cardName, gameInfo.Players, gameInfo.MonopolyBoardTheme, *gameInfo.CurrentPlayer, gameInfo.PositionStatus)

					gameInfo.Players = players

					// Construct MultiPlayerMoneyUpdate with value copies so later code (e.g. rent at new position)
					// cannot mutate another player's balance and corrupt the payload. Previously we stored
					// p.Money (pointer); mutations after this point could change what gets serialized.
					// For "Advance to GO" only the current player's balance changes; include only that player
					// so the client never applies incorrect deltas to other players.
					var moneyUpdates []*pb.MoneyUpdate
					isAdvanceToGoOnly := position == 0 && title != "" && strings.Contains(title, "GO")
					if isAdvanceToGoOnly {
						for _, p := range players {
							if p.Uid == *currentPlayer {
								var moneyVal int32
								if p.Money != nil {
									moneyVal = *p.Money
								}
								moneyUpdates = append(moneyUpdates, &pb.MoneyUpdate{
									PlayerUid: p.Uid,
									Money:     proto.Int32(moneyVal),
								})
								break
							}
						}
					} else {
						for _, p := range players {
							var moneyVal int32
							if p.Money != nil {
								moneyVal = *p.Money
							}
							moneyUpdates = append(moneyUpdates, &pb.MoneyUpdate{
								PlayerUid: p.Uid,
								Money:     proto.Int32(moneyVal),
							})
						}
					}

					msg.GetMonopoly().MultiPlayerMoneyUpdate = &pb.MultiPlayerMoneyUpdate{
						MoneyUpdates: moneyUpdates,
					}

					if cardId != "" {
						msg.GetMonopoly().SpecialCardResponse = &pb.SpecialCardResponse{
							CardId: cardId,
						}

						if isFine, fineAmount := IsCardFineAndAmount(cardId, cardName); isFine {
							if gameInfo.GetHolidayCash() {
								AddToVacationPot(ctx, redisClient, gameId, fineAmount)
							}
							if helpers.MoneyTraceEnabled() {
								amt := int32(-fineAmount)
								helpers.LogMoneyTransaction(gameId, "CARD_FINE", gameInfo, &helpers.MoneyTraceLogParams{
									Amount:  &amt,
									FromUid: *currentPlayer,
									Details: "special card fine",
								})
							}
						}

						if position != 0 {
							msg.GetMonopoly().SpecialCardResponse.Position = position
						}

						if title != "" {
							msg.GetMonopoly().SpecialCardResponse.Title = title

							// Check if special card sent player to jail — end turn immediately
							if strings.Contains(title, "Jail") {
								// Add to jailed players
								gameInfo.JailedPlayers = append(gameInfo.JailedPlayers, *currentPlayer)

								// Set jail aggregate to 3
								checkPlayerJail := funk.Contains(gameInfo.JailAggregate, func(ja *pb.JailAggregate) bool {
									return ja.PlayerUid == *currentPlayer
								})

								if checkPlayerJail {
									for _, JA := range gameInfo.JailAggregate {
										if JA.PlayerUid == *currentPlayer {
											JA.Aggregate = int32(3)
											break
										}
									}
								} else {
									gameInfo.JailAggregate = append(gameInfo.JailAggregate, &pb.JailAggregate{
										Aggregate: int32(3),
										PlayerUid: *currentPlayer,
									})
								}

								// Update position update with jail info
								msg.GetMonopoly().PositionUpdate.JailTriggered = true
								msg.GetMonopoly().PositionUpdate.JailAggregate = &pb.JailAggregate{
									Aggregate: int32(3),
									PlayerUid: *currentPlayer,
								}

								// Reset double aggregate; landing in jail always ends the turn
								gameInfo.DoubleAggregate = 0
								msg.GetMonopoly().DoubleAggegateUpdate = 0

								// End turn immediately
								gameInfo.CurrentStage = "ROLLED"
								if helpers.MoneyTraceEnabled() {
									helpers.LogMoneyTransactionSimple(gameId, "DICE_STATE", gameInfo)
								}
								helpers.SetRedis(ctx, gameId, gameInfo)
								sendFn(msg)

								setJustWentToJail(ctx, redisClient, gameId)
								endTurnFn(msg, false)
								return
							}

							// Movement card (e.g. "Go Back 3 Spaces") may have landed player on Go to Jail — send to jail and end turn
							var updatedPlayer *pb.Player
							for _, p := range gameInfo.Players {
								if p.Uid == *currentPlayer {
									updatedPlayer = p
									break
								}
							}
							if updatedPlayer != nil && data.GoToJailCheck(int(updatedPlayer.Position), gameInfo.MonopolyBoardTheme) {
								jailPos := int32(data.GetJailPosition(gameInfo.MonopolyBoardTheme))
								updatedPlayer.Position = jailPos
								gameInfo.JailedPlayers = append(gameInfo.JailedPlayers, *currentPlayer)
								checkPlayerJail := funk.Contains(gameInfo.JailAggregate, func(ja *pb.JailAggregate) bool {
									return ja.PlayerUid == *currentPlayer
								})
								if checkPlayerJail {
									for _, JA := range gameInfo.JailAggregate {
										if JA.PlayerUid == *currentPlayer {
											JA.Aggregate = int32(3)
											break
										}
									}
								} else {
									gameInfo.JailAggregate = append(gameInfo.JailAggregate, &pb.JailAggregate{
										Aggregate: int32(3),
										PlayerUid: *currentPlayer,
									})
								}
								msg.GetMonopoly().SpecialCardResponse.Position = jailPos
								msg.GetMonopoly().PositionUpdate = &pb.PositionUpdate{
									PlayerUid:     *currentPlayer,
									Position:      jailPos,
									JailTriggered: true,
									JailAggregate: &pb.JailAggregate{
										Aggregate: int32(3),
										PlayerUid: *currentPlayer,
									},
								}
								gameInfo.DoubleAggregate = 0
								msg.GetMonopoly().DoubleAggegateUpdate = 0
								gameInfo.CurrentStage = "ROLLED"
								if helpers.MoneyTraceEnabled() {
									helpers.LogMoneyTransactionSimple(gameId, "DICE_STATE", gameInfo)
								}
								helpers.SetRedis(ctx, gameId, gameInfo)
								sendFn(msg)
								setJustWentToJail(ctx, redisClient, gameId)
								endTurnFn(msg, false)
								return
							}

							// Movement card (Advance/Back): send final position so client moves token directly to destination, not step-by-step
							if strings.Contains(title, "Advance") || strings.Contains(title, "Back") {
								msg.GetMonopoly().PositionUpdate.Position = position
								// So client shows buy/auction when moved to a buyable property (e.g. Advance to Random City)
								gameInfo.CurrentStage = "ROLLED"
								msg.GetMonopoly().CurrentStage = gameInfo.CurrentStage
							}
						}
					}

					// Check for rent at new position after special card movement
					if !strings.Contains(title, "Jail") && (strings.Contains(title, "Advance") || strings.Contains(title, "Back")) {
						// Get the updated player object from the array
						var updatedPlayer *pb.Player
						for _, p := range gameInfo.Players {
							if p.Uid == *currentPlayer {
								updatedPlayer = p
								break
							}
						}

						if updatedPlayer != nil && updatedPlayer.Position != 0 {
							isOwned := ownedCheck(gameInfo.Players, updatedPlayer.Position, *currentPlayer)

							if isOwned {
								cardDetails := data.GetCardDetails(int(updatedPlayer.Position), gameInfo.MonopolyBoardTheme)
								propertyOwner := getPropertyOwner(gameInfo.Players, updatedPlayer.Position)

								var rentCost int

								propertySubtype := data.EffectiveSubtype(cardDetails)

								if propertySubtype == "port" || propertySubtype == "company" {
									diceTotal := int(dicePair.Dice1 + dicePair.Dice2)
									rentCost = CalculatePropertyRent(diceTotal, propertyOwner, *currentPlayer, gameInfo.MonopolyBoardTheme, gameInfo.Players, int(updatedPlayer.Position))
								} else if propertySubtype == "city" {
									var cardLevel int32
									for _, s := range gameInfo.PositionStatus {
										if *s.Position == updatedPlayer.Position {
											cardLevel = *s.Level
											break
										}
									}
									rentCost = CalculateRent(float64(cardDetails.Price), int(cardLevel))
								}

								msg.GetMonopoly().PositionUpdate.RentDeduction = &pb.RentDeduction{
									OwnerUid:      propertyOwner,
									PlayerUid:     *currentPlayer,
									RentDeduction: int32(rentCost),
								}

								for _, p := range gameInfo.Players {
									if p.Uid == *currentPlayer {
										*p.Money -= int32(rentCost)
									} else if p.Uid == propertyOwner {
										*p.Money += int32(rentCost)
									}
								}
								if helpers.MoneyTraceEnabled() {
									amt := int32(-rentCost)
									helpers.LogMoneyTransaction(gameId, "RENT", gameInfo, &helpers.MoneyTraceLogParams{
										Amount:  &amt,
										FromUid: *currentPlayer,
										ToUid:   propertyOwner,
										Details: "rent",
									})
								}
								// Rebuild money updates with value copies so client receives post-rent balances
								var moneyUpdatesAfterRent []*pb.MoneyUpdate
								for _, p := range gameInfo.Players {
									var moneyVal int32
									if p.Money != nil {
										moneyVal = *p.Money
									}
									moneyUpdatesAfterRent = append(moneyUpdatesAfterRent, &pb.MoneyUpdate{
										PlayerUid: p.Uid,
										Money:     proto.Int32(moneyVal),
									})
								}
								msg.GetMonopoly().MultiPlayerMoneyUpdate = &pb.MultiPlayerMoneyUpdate{
									MoneyUpdates: moneyUpdatesAfterRent,
								}
							}
						}
					}

				}

				if bonusMoney {
					// MoneyChange is the player's final balance (already includes +200 and any rent/tax this turn).
					// When MultiPlayerMoneyUpdate is set (e.g. special card), use the same value from that payload
					// so client never receives a stale or inconsistent balance.
					moneyVal := *player.Money
					if mu := msg.GetMonopoly().MultiPlayerMoneyUpdate; mu != nil {
						for _, u := range mu.MoneyUpdates {
							if u.PlayerUid == *currentPlayer && u.Money != nil {
								moneyVal = *u.Money
								break
							}
						}
					}
					msg.GetMonopoly().PositionUpdate.MoneyChange = &pb.MoneyChange{
						PlayerUid: *currentPlayer,
						Money:     moneyVal,
					}
				}
				break
			}
		}

		// Ensure all clients get authoritative money state (avoids drift when only tax/rent was applied)
		setFullMoneySnapshotOnMessage(msg, gameInfo.Players)
		if helpers.MoneyTraceEnabled() {
			helpers.LogMoneyTransactionSimple(gameId, "DICE_STATE", gameInfo)
		}
		helpers.SetRedis(ctx, gameId, gameInfo)
		sendFn(msg)
		// Doubles and turn didn't end (e.g. landed on Just Visiting or any normal space): same player gets another roll.
		// Bot should roll again; human keeps roll button (currentStage stays BEGIN / doubleAggregate > 0).
		if isItBot {
			go func() {
				defer recovery.RecoverPanicWithLabel("BotRollAgain")()
				time.Sleep(1 * time.Second)
				ScheduleMonopolyBotRoll(gameId)
			}()
		}
		return
	} else {
		gameInfo.DoubleAggregate = 0
		message.GetMonopoly().DoubleAggegateUpdate = gameInfo.DoubleAggregate
	}

	gameInfo.DicePair = dicePair

	gameInfo.CurrentStage = "ROLLED"

	message.GetMonopoly().ActionType = "DICE_RESPONSE"
	message.GetMonopoly().CurrentStage = gameInfo.CurrentStage

	for _, player := range gameInfo.Players {
		if player.Uid == *currentPlayer {

			var jailCheck bool

			if funk.Contains(gameInfo.JailedPlayers, *currentPlayer) {
				jailCheck = true
			}

			if jailCheck {
				if dicePair.Dice1 != dicePair.Dice2 {
					// Failed to roll doubles while in jail

					updatedAggregate := int32(0)

					for _, JA := range gameInfo.JailAggregate {
						if JA.PlayerUid == *currentPlayer {
							JA.Aggregate -= 1
							updatedAggregate = JA.Aggregate
							break
						}
					}

					// If jail aggregate reaches 0, free the player
					if updatedAggregate == 0 {
						gameInfo.JailedPlayers = funk.Filter(gameInfo.JailedPlayers, func(jp string) bool {
							return jp != *currentPlayer
						}).([]string)
					}

					message.GetMonopoly().CurrentStage = "ROLLED"
					message.GetMonopoly().ActionType = "DICE_RESPONSE"
					message.GetMonopoly().DicePair = dicePair
					message.GetMonopoly().PositionUpdate = &pb.PositionUpdate{
						PlayerUid: *currentPlayer,
						Position:  player.Position,
						JailAggregate: &pb.JailAggregate{
							Aggregate: updatedAggregate,
							PlayerUid: *currentPlayer,
						},
					}

					gameInfo.CurrentStage = "ROLLED"
					if helpers.MoneyTraceEnabled() {
						helpers.LogMoneyTransactionSimple(gameId, "DICE_STATE", gameInfo)
					}
					helpers.SetRedis(ctx, gameId, gameInfo)
					sendFn(message)

					// End turn immediately after failed jail escape attempt
					endTurnFn(message, false)
					return
				} else {
					// Rolled doubles while in jail (defensive case - should be caught by doubles flow above)
					// Free the player
					gameInfo.JailedPlayers = funk.Filter(gameInfo.JailedPlayers, func(jp string) bool {
						return jp != *currentPlayer
					}).([]string)

					// Reset aggregate
					for _, JA := range gameInfo.JailAggregate {
						if JA.PlayerUid == *currentPlayer {
							JA.Aggregate = 0
							break
						}
					}
					// Continue to move normally
				}
			}

			newPosition := (player.Position + dicePair.Dice1 + dicePair.Dice2) % gameInfo.TotalCards

			var bonusMoney bool = false

			if newPosition < player.Position {
				*player.Money += int32(passGoAmount)
				bonusMoney = true
				if helpers.MoneyTraceEnabled() {
					amt := int32(passGoAmount)
					helpers.LogMoneyTransaction(gameId, "PASS_GO", gameInfo, &helpers.MoneyTraceLogParams{
						Amount:  &amt,
						ToUid:   *currentPlayer,
						Details: "collect salary",
					})
				}
			}

			player.Position = newPosition

			message.GetMonopoly().PositionUpdate = &pb.PositionUpdate{
				PlayerUid: *currentPlayer,
				Position:  player.Position,
			}

			taxCheck := data.TaxCardCheck(int(player.Position), gameInfo.MonopolyBoardTheme)
			// Position 0 is always GO — never apply tax there (defensive).
			if taxCheck && player.Position != 0 {
				playerMoney := int32(0)
				if player.Money != nil {
					playerMoney = *player.Money
				}
				taxAmount := data.GetTaxAmount(data.GetCardDetails(int(player.Position), gameInfo.MonopolyBoardTheme).Name, playerMoney)
				for _, p := range gameInfo.Players {
					if p.Uid == *currentPlayer {
						if p.Money != nil {
							*p.Money -= int32(taxAmount)
						} else {
							m := playerMoney - int32(taxAmount)
							p.Money = &m
						}
						message.GetMonopoly().PositionUpdate.MoneyChange = &pb.MoneyChange{
							PlayerUid: *currentPlayer,
							Money:     *p.Money,
						}
						break
					}
				}
				if gameInfo.GetHolidayCash() {
					AddToVacationPot(ctx, redisClient, gameId, taxAmount)
				}
				message.GetMonopoly().PositionUpdate.RentDeduction = &pb.RentDeduction{
					PlayerUid:     *currentPlayer,
					RentDeduction: int32(taxAmount),
				}
				if helpers.MoneyTraceEnabled() {
					amt := int32(-taxAmount)
					helpers.LogMoneyTransaction(gameId, "TAX", gameInfo, &helpers.MoneyTraceLogParams{
						Amount:  &amt,
						FromUid: *currentPlayer,
						Details: "tax",
					})
				}
			}

			vacationCheck := data.VacationCheck(int(player.Position), gameInfo.MonopolyBoardTheme)

			if vacationCheck {
				gameInfo.VacationPlayers = append(gameInfo.VacationPlayers, *currentPlayer)
				if gameInfo.GetHolidayCash() {
					pot := GetVacationPot(ctx, redisClient, gameId)
					if pot > 0 {
						for _, p := range gameInfo.Players {
							if p.Uid == *currentPlayer {
								if p.Money != nil {
									*p.Money += pot
								} else {
									m := pot
									p.Money = &m
								}
								message.GetMonopoly().PositionUpdate.MoneyChange = &pb.MoneyChange{
									PlayerUid: *currentPlayer,
									Money:     *p.Money,
								}
								break
							}
						}
						ResetVacationPot(ctx, redisClient, gameId)
						if helpers.MoneyTraceEnabled() && pot > 0 {
							amt := pot
							helpers.LogMoneyTransaction(gameId, "VACATION_POT", gameInfo, &helpers.MoneyTraceLogParams{
								Amount:  &amt,
								ToUid:   *currentPlayer,
								Details: "vacation pot payout",
							})
						}
					}
				}
			}

			isOwned := ownedCheck(gameInfo.Players, player.Position, *currentPlayer)

			if isOwned {
				cardDetails := data.GetCardDetails(int(player.Position), gameInfo.MonopolyBoardTheme)
				propertyOwner := getPropertyOwner(gameInfo.Players, player.Position)

				var rentCost int

				propertySubtype := data.EffectiveSubtype(cardDetails)

				if propertySubtype == "port" || propertySubtype == "company" {
					diceTotal := int(dicePair.Dice1 + dicePair.Dice2)
					rentCost = CalculatePropertyRent(diceTotal, propertyOwner, *currentPlayer, gameInfo.MonopolyBoardTheme, gameInfo.Players, int(player.Position))
				} else if propertySubtype == "city" {
					var cardLevel int32
					for _, s := range gameInfo.PositionStatus {
						if *s.Position == player.Position {
							cardLevel = *s.Level
							break
						}
					}
					rentCost = CalculateRent(float64(cardDetails.Price), int(cardLevel))
				}

				message.GetMonopoly().PositionUpdate.RentDeduction = &pb.RentDeduction{
					OwnerUid:      propertyOwner,
					PlayerUid:     *currentPlayer,
					RentDeduction: int32(rentCost),
				}

				for _, p := range gameInfo.Players {
					if p.Uid == *currentPlayer {
						*p.Money -= int32(rentCost)
					} else if p.Uid == propertyOwner {
						*p.Money += int32(rentCost)
					}
				}
				if helpers.MoneyTraceEnabled() {
					amt := int32(-rentCost)
					helpers.LogMoneyTransaction(gameId, "RENT", gameInfo, &helpers.MoneyTraceLogParams{
						Amount:  &amt,
						FromUid: *currentPlayer,
						ToUid:   propertyOwner,
						Details: "rent",
					})
				}
				// When player passed GO and paid rent, set MoneyChange now so client always gets +200 and correct final balance
				if bonusMoney {
					var finalMoney int32
					for _, p := range gameInfo.Players {
						if p.Uid == *currentPlayer && p.Money != nil {
							finalMoney = *p.Money
							break
						}
					}
					message.GetMonopoly().PositionUpdate.MoneyChange = &pb.MoneyChange{
						PlayerUid: *currentPlayer,
						Money:     finalMoney,
					}
				}
			}

			gotojailCheck := data.GoToJailCheck(int(player.Position), gameInfo.MonopolyBoardTheme)

			// Landed on Go to Jail: end turn immediately (double or not)
			if gotojailCheck {
				player.Position = int32(data.GetJailPosition(gameInfo.MonopolyBoardTheme))
				gameInfo.JailedPlayers = append(gameInfo.JailedPlayers, *currentPlayer)

				checkPlayerJail := funk.Contains(gameInfo.JailAggregate, func(ja *pb.JailAggregate) bool {
					return ja.PlayerUid == *currentPlayer
				})

				if checkPlayerJail {
					for _, JA := range gameInfo.JailAggregate {
						if JA.PlayerUid == *currentPlayer {
							JA.Aggregate = int32(3)
							break
						}
					}
				} else {
					gameInfo.JailAggregate = append(gameInfo.JailAggregate, &pb.JailAggregate{
						Aggregate: int32(3),
						PlayerUid: *currentPlayer,
					})
				}

				message.GetMonopoly().PositionUpdate = &pb.PositionUpdate{
					PlayerUid:     *currentPlayer,
					Position:      player.Position,
					JailTriggered: true,
					JailAggregate: &pb.JailAggregate{
						Aggregate: int32(3),
						PlayerUid: *currentPlayer,
					},
				}

				// End turn immediately after going to jail
				gameInfo.CurrentStage = "ROLLED"
				if helpers.MoneyTraceEnabled() {
					helpers.LogMoneyTransactionSimple(gameId, "DICE_STATE", gameInfo)
				}
				helpers.SetRedis(ctx, gameId, gameInfo)
				sendFn(message)

				setJustWentToJail(ctx, redisClient, gameId)
				endTurnFn(message, false)
				return
			}

			specialCheck, cardName := data.CheckSpecialCard(int(player.Position), gameInfo.MonopolyBoardTheme)

			if specialCheck {
				cardId, players, title, position := SpecialCardEngine(cardName, gameInfo.Players, gameInfo.MonopolyBoardTheme, *gameInfo.CurrentPlayer, gameInfo.PositionStatus)

				gameInfo.Players = players

				// Construct MultiPlayerMoneyUpdate with value copies so later code cannot mutate
				// another player's balance and corrupt the payload.
				// For "Advance to GO" only the current player's balance changes; include only that player.
				var moneyUpdates []*pb.MoneyUpdate
				isAdvanceToGoOnly := position == 0 && title != "" && strings.Contains(title, "GO")
				if isAdvanceToGoOnly {
					for _, p := range players {
						if p.Uid == *currentPlayer {
							var moneyVal int32
							if p.Money != nil {
								moneyVal = *p.Money
							}
							moneyUpdates = append(moneyUpdates, &pb.MoneyUpdate{
								PlayerUid: p.Uid,
								Money:     proto.Int32(moneyVal),
							})
							break
						}
					}
				} else {
					for _, p := range players {
						var moneyVal int32
						if p.Money != nil {
							moneyVal = *p.Money
						}
						moneyUpdates = append(moneyUpdates, &pb.MoneyUpdate{
							PlayerUid: p.Uid,
							Money:     proto.Int32(moneyVal),
						})
					}
				}

				message.GetMonopoly().MultiPlayerMoneyUpdate = &pb.MultiPlayerMoneyUpdate{
					MoneyUpdates: moneyUpdates,
				}

				if cardId != "" {
					message.GetMonopoly().SpecialCardResponse = &pb.SpecialCardResponse{
						CardId: cardId,
					}

					if isFine, fineAmount := IsCardFineAndAmount(cardId, cardName); isFine {
						AddToVacationPot(ctx, redisClient, gameId, fineAmount)
						if helpers.MoneyTraceEnabled() {
							amt := int32(-fineAmount)
							helpers.LogMoneyTransaction(gameId, "CARD_FINE", gameInfo, &helpers.MoneyTraceLogParams{
								Amount:  &amt,
								FromUid: *currentPlayer,
								Details: "special card fine",
							})
						}
					}

					if position != 0 {
						message.GetMonopoly().SpecialCardResponse.Position = position
					}

					if title != "" {
						message.GetMonopoly().SpecialCardResponse.Title = title

						// Check if special card sent player to jail — end turn immediately
						if strings.Contains(title, "Jail") {
							// Add to jailed players
							gameInfo.JailedPlayers = append(gameInfo.JailedPlayers, *currentPlayer)

							// Set jail aggregate to 3
							checkPlayerJail := funk.Contains(gameInfo.JailAggregate, func(ja *pb.JailAggregate) bool {
								return ja.PlayerUid == *currentPlayer
							})

							if checkPlayerJail {
								for _, JA := range gameInfo.JailAggregate {
									if JA.PlayerUid == *currentPlayer {
										JA.Aggregate = int32(3)
										break
									}
								}
							} else {
								gameInfo.JailAggregate = append(gameInfo.JailAggregate, &pb.JailAggregate{
									Aggregate: int32(3),
									PlayerUid: *currentPlayer,
								})
							}

							// Update position update with jail info
							message.GetMonopoly().PositionUpdate.JailTriggered = true
							message.GetMonopoly().PositionUpdate.JailAggregate = &pb.JailAggregate{
								Aggregate: int32(3),
								PlayerUid: *currentPlayer,
							}

							// End turn immediately
							gameInfo.CurrentStage = "ROLLED"
							if helpers.MoneyTraceEnabled() {
								helpers.LogMoneyTransactionSimple(gameId, "DICE_STATE", gameInfo)
							}
							helpers.SetRedis(ctx, gameId, gameInfo)
							sendFn(message)

							setJustWentToJail(ctx, redisClient, gameId)
							endTurnFn(message, false)
							return
						}

						// Movement card (e.g. "Go Back 3 Spaces") may have landed player on Go to Jail — send to jail and end turn
						var updatedPlayer *pb.Player
						for _, p := range gameInfo.Players {
							if p.Uid == *currentPlayer {
								updatedPlayer = p
								break
							}
						}
						if updatedPlayer != nil && data.GoToJailCheck(int(updatedPlayer.Position), gameInfo.MonopolyBoardTheme) {
							jailPos := int32(data.GetJailPosition(gameInfo.MonopolyBoardTheme))
							updatedPlayer.Position = jailPos
							gameInfo.JailedPlayers = append(gameInfo.JailedPlayers, *currentPlayer)
							checkPlayerJail := funk.Contains(gameInfo.JailAggregate, func(ja *pb.JailAggregate) bool {
								return ja.PlayerUid == *currentPlayer
							})
							if checkPlayerJail {
								for _, JA := range gameInfo.JailAggregate {
									if JA.PlayerUid == *currentPlayer {
										JA.Aggregate = int32(3)
										break
									}
								}
							} else {
								gameInfo.JailAggregate = append(gameInfo.JailAggregate, &pb.JailAggregate{
									Aggregate: int32(3),
									PlayerUid: *currentPlayer,
								})
							}
							message.GetMonopoly().SpecialCardResponse.Position = jailPos
							message.GetMonopoly().PositionUpdate = &pb.PositionUpdate{
								PlayerUid:     *currentPlayer,
								Position:      jailPos,
								JailTriggered: true,
								JailAggregate: &pb.JailAggregate{
									Aggregate: int32(3),
									PlayerUid: *currentPlayer,
								},
							}
							gameInfo.CurrentStage = "ROLLED"
							if helpers.MoneyTraceEnabled() {
								helpers.LogMoneyTransactionSimple(gameId, "DICE_STATE", gameInfo)
							}
							helpers.SetRedis(ctx, gameId, gameInfo)
							sendFn(message)
							setJustWentToJail(ctx, redisClient, gameId)
							endTurnFn(message, false)
							return
						}

						// Movement card (Advance/Back): send final position so client moves token directly to destination, not step-by-step
						if strings.Contains(title, "Advance") || strings.Contains(title, "Back") {
							message.GetMonopoly().PositionUpdate.Position = position
						}
					}
				}

				// Check for rent at new position after special card movement (e.g. Advance to Random City)
				if title != "" && !strings.Contains(title, "Jail") && (strings.Contains(title, "Advance") || strings.Contains(title, "Back")) {
					var updatedPlayer *pb.Player
					for _, p := range gameInfo.Players {
						if p.Uid == *currentPlayer {
							updatedPlayer = p
							break
						}
					}
					if updatedPlayer != nil && updatedPlayer.Position != 0 {
						isOwned := ownedCheck(gameInfo.Players, updatedPlayer.Position, *currentPlayer)
						if isOwned {
							cardDetails := data.GetCardDetails(int(updatedPlayer.Position), gameInfo.MonopolyBoardTheme)
							propertyOwner := getPropertyOwner(gameInfo.Players, updatedPlayer.Position)
							var rentCost int
							propertySubtype := data.EffectiveSubtype(cardDetails)
							if propertySubtype == "port" || propertySubtype == "company" {
								diceTotal := int(dicePair.Dice1 + dicePair.Dice2)
								rentCost = CalculatePropertyRent(diceTotal, propertyOwner, *currentPlayer, gameInfo.MonopolyBoardTheme, gameInfo.Players, int(updatedPlayer.Position))
							} else if propertySubtype == "city" {
								var cardLevel int32
								for _, s := range gameInfo.PositionStatus {
									if *s.Position == updatedPlayer.Position {
										cardLevel = *s.Level
										break
									}
								}
								rentCost = CalculateRent(float64(cardDetails.Price), int(cardLevel))
							}
							message.GetMonopoly().PositionUpdate.RentDeduction = &pb.RentDeduction{
								OwnerUid:      propertyOwner,
								PlayerUid:     *currentPlayer,
								RentDeduction: int32(rentCost),
							}
							for _, p := range gameInfo.Players {
								if p.Uid == *currentPlayer {
									*p.Money -= int32(rentCost)
								} else if p.Uid == propertyOwner {
									*p.Money += int32(rentCost)
								}
							}
							if helpers.MoneyTraceEnabled() {
								amt := int32(-rentCost)
								helpers.LogMoneyTransaction(gameId, "RENT", gameInfo, &helpers.MoneyTraceLogParams{
									Amount:  &amt,
									FromUid: *currentPlayer,
									ToUid:   propertyOwner,
									Details: "rent",
								})
							}
							// Rebuild money updates with value copies so client receives post-rent balances
							var moneyUpdatesAfterRent []*pb.MoneyUpdate
							for _, p := range gameInfo.Players {
								var moneyVal int32
								if p.Money != nil {
									moneyVal = *p.Money
								}
								moneyUpdatesAfterRent = append(moneyUpdatesAfterRent, &pb.MoneyUpdate{
									PlayerUid: p.Uid,
									Money:     proto.Int32(moneyVal),
								})
							}
							message.GetMonopoly().MultiPlayerMoneyUpdate = &pb.MultiPlayerMoneyUpdate{
								MoneyUpdates: moneyUpdatesAfterRent,
							}
						}
					}
				}
			}

			if bonusMoney {
				// MoneyChange is the player's final balance (already includes +200 and any rent/tax this turn).
				// When MultiPlayerMoneyUpdate is set (e.g. special card), use the same value from that payload
				// so client never receives a stale or inconsistent balance.
				moneyVal := *player.Money
				if mu := message.GetMonopoly().MultiPlayerMoneyUpdate; mu != nil {
					for _, u := range mu.MoneyUpdates {
						if u.PlayerUid == *currentPlayer && u.Money != nil {
							moneyVal = *u.Money
							break
						}
					}
				}
				message.GetMonopoly().PositionUpdate.MoneyChange = &pb.MoneyChange{
					PlayerUid: *currentPlayer,
					Money:     moneyVal,
				}
			}
		}
	}
	// Ensure all clients get authoritative money state (avoids drift when only tax/rent was applied)
	setFullMoneySnapshotOnMessage(message, gameInfo.Players)
	// Ensure DICE_RESPONSE always includes PositionUpdate so clients can move the token
	if message.GetMonopoly().PositionUpdate == nil && currentPlayer != nil {
		for _, p := range gameInfo.Players {
			if p.Uid == *currentPlayer {
				message.GetMonopoly().PositionUpdate = &pb.PositionUpdate{
					PlayerUid: *currentPlayer,
					Position:  p.Position,
				}
				break
			}
		}
	}
	if helpers.MoneyTraceEnabled() {
		helpers.LogMoneyTransactionSimple(gameId, "DICE_STATE", gameInfo)
	}
	helpers.SetRedis(ctx, gameId, gameInfo)

	// Send a clone so the response is serialized from a clean copy (avoids reusing client request struct)
	resp := proto.Clone(message).(*pb.Message)
	sendFn(resp)

	if isItBot {
		go func() {
			defer recovery.RecoverPanicWithLabel("BotBrain")()
			time.Sleep(1 * time.Second)
			MonopolyBotBrain(gameId, *currentPlayer)
		}()
	}
}

func ownedCheck(players []*pb.Player, position int32, currentPlayer string) bool {
	var owned bool

	for _, player := range players {
		if funk.Contains(player.Owns, position) && player.Uid != currentPlayer {
			owned = true
			break
		}
	}

	return owned
}

func getPropertyOwner(players []*pb.Player, position int32) string {
	var owner string

	for _, player := range players {
		if funk.Contains(player.Owns, position) {
			owner = player.Uid
			break

		}
	}

	return owner
}
