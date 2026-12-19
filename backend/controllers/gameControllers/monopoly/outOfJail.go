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

	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
	"github.com/thoas/go-funk"
)

const jailFineAmount = 50

// sendOutOfJailError sends an error message to the requesting player only.
func sendOutOfJailError(h *hub.Hub, ctx context.Context, gameId string, targetUID string, title, description string) {
	errMsg := helpers.ErrorHelper(title, description)
	returnMessage := &pb.Message{
		Payload: &pb.Message_Error{
			Error: errMsg,
		},
	}
	returnMessageB, err := helpers.MarshalProto(returnMessage)
	if err != nil {
		log.Printf("Could not marshal error message for game %s: %v", gameId, err)
		return
	}
	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:    gameId,
		Payload:   returnMessageB,
		TargetUID: targetUID,
	})
}

// removePlayerFromJail updates gameInfo: removes player from JailedPlayers and sets their JailAggregate to 0.
func removePlayerFromJail(gameInfo *pb.GameInfo, playerUid string) {
	gameInfo.JailedPlayers = funk.Filter(gameInfo.JailedPlayers, func(uid string) bool {
		return uid != playerUid
	}).([]string)
	for _, ja := range gameInfo.JailAggregate {
		if ja.PlayerUid == playerUid {
			ja.Aggregate = 0
			break
		}
	}
}

// OutOfJailPayRequest handles "Pay $50 to get out of jail".
// Paying happens at the start of your turn (before you roll). The turn ends immediately after paying — no roll that turn.
// Caller must not hold the game lock.
func OutOfJailPayRequest(c *websocket.Conn, message *pb.Message, ctx context.Context, redisClient *redis.Client) error {
	gameId := c.Params("id")
	h := hub.GetHub()
	requestingUID := c.Locals("user").(models.User).UID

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
	if err := helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("Could not unmarshal game %s: %v", gameId, err)
		return nil
	}

	// Guard: game must have started and have a current player
	if gameInfo.CurrentPlayer == nil || *gameInfo.CurrentPlayer == "" {
		sendOutOfJailError(h, ctx, gameId, requestingUID, "Invalid game state", "No current player")
		return nil
	}

	// Guard: only the current player can pay to get out
	if *gameInfo.CurrentPlayer != requestingUID {
		sendOutOfJailError(h, ctx, gameId, requestingUID, "Not your turn", "It's not your turn to pay the jail fine")
		return nil
	}

	// Guard: pay is only allowed at start of turn (before rolling)
	if gameInfo.CurrentStage != "BEGIN" && gameInfo.CurrentStage != "" {
		sendOutOfJailError(h, ctx, gameId, requestingUID, "Too late", "You can only pay to get out at the start of your turn, before rolling")
		return nil
	}

	// Guard: player must actually be in jail
	if !funk.Contains(gameInfo.JailedPlayers, requestingUID) {
		sendOutOfJailError(h, ctx, gameId, requestingUID, "Not in jail", "You are not in jail")
		return nil
	}

	// Guard: must have at least $50
	var player *pb.Player
	for _, p := range gameInfo.Players {
		if p.Uid == requestingUID {
			player = p
			break
		}
	}
	if player == nil {
		sendOutOfJailError(h, ctx, gameId, requestingUID, "Error", "Player not found")
		return nil
	}
	if player.Money == nil || *player.Money < jailFineAmount {
		sendOutOfJailError(h, ctx, gameId, requestingUID, "Insufficient funds", "You need $50 to pay the jail fine")
		return nil
	}

	// Deduct fine and remove from jail
	*player.Money -= jailFineAmount
	removePlayerFromJail(&gameInfo, requestingUID)
	if gameInfo.GetHolidayCash() {
		AddToVacationPot(ctx, redisClient, gameId, jailFineAmount)
	}

	// Set stage so end-turn logic will advance (paying out = no roll this turn)
	gameInfo.CurrentStage = "ROLLED"

	if err := helpers.SetRedis(ctx, gameId, &gameInfo); err != nil {
		log.Printf("Could not save game %s: %v", gameId, err)
		return nil
	}
	if helpers.MoneyTraceEnabled() {
		amt := int32(jailFineAmount)
		helpers.LogMoneyTransaction(gameId, "JAIL_FINE", &gameInfo, &helpers.MoneyTraceLogParams{
			Amount:  &amt,
			FromUid: requestingUID,
			Details: "pay $50 to get out of jail",
		})
	}
	// Broadcast OUT_OF_JAIL_RESPONSE with positionUpdate (jail aggregate 0) and moneyChange (new balance)
	msg := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "OUT_OF_JAIL_RESPONSE",
				PositionUpdate: &pb.PositionUpdate{
					PlayerUid: requestingUID,
					Position:  player.Position,
					JailAggregate: &pb.JailAggregate{
						Aggregate: 0,
						PlayerUid: requestingUID,
					},
					MoneyChange: &pb.MoneyChange{
						PlayerUid: requestingUID,
						Money:     *player.Money,
					},
				},
			},
		},
	}
	if err := MonopolySender(c, msg, h, "", ""); err != nil {
		log.Printf("Could not broadcast OUT_OF_JAIL_RESPONSE for game %s: %v", gameId, err)
	}

	// End turn immediately after paying: player gets out but does not roll this turn.
	_ = monopolyEndTurnLocked(c, msg, ctx, redisClient, false)
	return nil
}

// OutOfJailRequest handles "Use Release Card" to get out of jail.
// Using the card happens at the start of your turn (before you roll). The turn ends immediately after using the card — no roll that turn.
// Caller must not hold the game lock.
func OutOfJailRequest(c *websocket.Conn, message *pb.Message, ctx context.Context, redisClient *redis.Client) error {
	gameId := c.Params("id")
	h := hub.GetHub()
	requestingUID := c.Locals("user").(models.User).UID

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
	if err := helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("Could not unmarshal game %s: %v", gameId, err)
		return nil
	}

	// Guard: game must have started and have a current player
	if gameInfo.CurrentPlayer == nil || *gameInfo.CurrentPlayer == "" {
		sendOutOfJailError(h, ctx, gameId, requestingUID, "Invalid game state", "No current player")
		return nil
	}

	// Guard: only the current player can use the release card
	if *gameInfo.CurrentPlayer != requestingUID {
		sendOutOfJailError(h, ctx, gameId, requestingUID, "Not your turn", "It's not your turn to use the release card")
		return nil
	}

	// Guard: card is only allowed at start of turn (before rolling)
	if gameInfo.CurrentStage != "BEGIN" && gameInfo.CurrentStage != "" {
		sendOutOfJailError(h, ctx, gameId, requestingUID, "Too late", "You can only use the release card at the start of your turn, before rolling")
		return nil
	}

	// Guard: player must actually be in jail
	if !funk.Contains(gameInfo.JailedPlayers, requestingUID) {
		sendOutOfJailError(h, ctx, gameId, requestingUID, "Not in jail", "You are not in jail")
		return nil
	}

	theme := gameInfo.MonopolyBoardTheme
	if theme == "" {
		theme = "default"
	}
	jailPos := int32(data.GetJailPosition(theme))

	var player *pb.Player
	for _, p := range gameInfo.Players {
		if p.Uid == requestingUID {
			player = p
			break
		}
	}
	if player == nil {
		sendOutOfJailError(h, ctx, gameId, requestingUID, "Error", "Player not found")
		return nil
	}

	// Guard: player must own the jail position (release card); nil Owns means no card
	if player.Owns == nil || !funk.Contains(player.Owns, jailPos) {
		sendOutOfJailError(h, ctx, gameId, requestingUID, "No release card", "You don't have a Get Out of Jail Free card")
		return nil
	}

	// Use the card: remove jail position from owns
	player.Owns = funk.Filter(player.Owns, func(pos int32) bool { return pos != jailPos }).([]int32)
	removePlayerFromJail(&gameInfo, requestingUID)

	// Set stage so end-turn logic will advance (using card = no roll this turn)
	gameInfo.CurrentStage = "ROLLED"

	if err := helpers.SetRedis(ctx, gameId, &gameInfo); err != nil {
		log.Printf("Could not save game %s: %v", gameId, err)
		return nil
	}
	if helpers.MoneyTraceEnabled() {
		helpers.LogMoneyTransaction(gameId, "RELEASE_CARD", &gameInfo, &helpers.MoneyTraceLogParams{
			FromUid: requestingUID,
			Details: "use Get Out of Jail Free card (property removed from owns)",
		})
	}
	// Broadcast OUT_OF_JAIL_RESPONSE with positionUpdate (jail aggregate 0); no moneyChange
	msg := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "OUT_OF_JAIL_RESPONSE",
				PositionUpdate: &pb.PositionUpdate{
					PlayerUid: requestingUID,
					Position:  player.Position,
					JailAggregate: &pb.JailAggregate{
						Aggregate: 0,
						PlayerUid: requestingUID,
					},
				},
			},
		},
	}
	if err := MonopolySender(c, msg, h, "", ""); err != nil {
		log.Printf("Could not broadcast OUT_OF_JAIL_RESPONSE for game %s: %v", gameId, err)
	}

	// End turn immediately after using card: player gets out but does not roll this turn.
	_ = monopolyEndTurnLocked(c, msg, ctx, redisClient, false)
	return nil
}

// BotOutOfJailPay performs the same as OutOfJailPayRequest for a bot (no conn). Used by the bot brain.
// Caller must not hold the game lock.
func BotOutOfJailPay(ctx context.Context, redisClient *redis.Client, gameId string, playerUid string) error {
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
	if err := helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("Could not unmarshal game %s: %v", gameId, err)
		return nil
	}

	if gameInfo.CurrentPlayer == nil || *gameInfo.CurrentPlayer != playerUid {
		return nil
	}
	// Guard: only at start of turn (before roll)
	if gameInfo.CurrentStage != "BEGIN" && gameInfo.CurrentStage != "" {
		return nil
	}
	if !funk.Contains(gameInfo.JailedPlayers, playerUid) {
		return nil
	}

	var player *pb.Player
	for _, p := range gameInfo.Players {
		if p.Uid == playerUid {
			player = p
			break
		}
	}
	if player == nil || player.Money == nil || *player.Money < jailFineAmount {
		return nil
	}

	*player.Money -= jailFineAmount
	removePlayerFromJail(&gameInfo, playerUid)
	if gameInfo.GetHolidayCash() {
		AddToVacationPot(ctx, redisClient, gameId, jailFineAmount)
	}

	if helpers.MoneyTraceEnabled() {
		amt := int32(jailFineAmount)
		helpers.LogMoneyTransaction(gameId, "JAIL_FINE", &gameInfo, &helpers.MoneyTraceLogParams{
			Amount:  &amt,
			FromUid: playerUid,
			Details: "pay $50 to get out of jail",
		})
	}

	if err := helpers.SetRedis(ctx, gameId, &gameInfo); err != nil {
		log.Printf("Could not save game %s: %v", gameId, err)
		return nil
	}

	msg := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "OUT_OF_JAIL_RESPONSE",
				PositionUpdate: &pb.PositionUpdate{
					PlayerUid: playerUid,
					Position:  player.Position,
					JailAggregate: &pb.JailAggregate{
						Aggregate: 0,
						PlayerUid: playerUid,
					},
					MoneyChange: &pb.MoneyChange{
						PlayerUid: playerUid,
						Money:     *player.Money,
					},
				},
			},
		},
	}
	_ = MonopolyBroadcast(gameId, msg, h, "", "")
	// End turn; we already hold the lock, so use logic-only to avoid deadlock.
	_ = monopolyEndTurnLogic(ctx, redisClient, gameId, msg, false, "")
	return nil
}

// TryBotOutOfJailOrScheduleRoll runs at the start of a bot's turn. If the bot is in jail and can get out
// by using a release card (preferred) or paying $50, it does that and ends the turn. Otherwise it schedules
// the normal bot roll. Smart: prefer release card to save cash; only pay if no card and money >= 50.
func TryBotOutOfJailOrScheduleRoll(gameId string) {
	ctx := context.Background()
	redisClient := config.GetRedisClient()

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		go ScheduleMonopolyBotRoll(gameId)
		return
	}

	game, err := redisClient.Get(ctx, gameId).Result()
	lock.Unlock(ctx)
	if err != nil {
		log.Printf("Could not get game %s: %v", gameId, err)
		return
	}

	var gameInfo pb.GameInfo
	if err := helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("Could not unmarshal game %s: %v", gameId, err)
		go ScheduleMonopolyBotRoll(gameId)
		return
	}

	if gameInfo.CurrentPlayer == nil || *gameInfo.CurrentPlayer == "" {
		go ScheduleMonopolyBotRoll(gameId)
		return
	}

	currentPlayer := *gameInfo.CurrentPlayer
	stage := gameInfo.CurrentStage
	inJail := funk.Contains(gameInfo.JailedPlayers, currentPlayer)

	var isBot bool
	var player *pb.Player
	theme := gameInfo.MonopolyBoardTheme
	if theme == "" {
		theme = "default"
	}
	jailPos := int32(data.GetJailPosition(theme))

	for _, p := range gameInfo.Players {
		if p.Uid == currentPlayer {
			isBot = p.IsBot
			player = p
			break
		}
	}

	if !isBot || !inJail || (stage != "BEGIN" && stage != "") {
		go ScheduleMonopolyBotRoll(gameId)
		return
	}

	hasReleaseCard := player != nil && player.Owns != nil && funk.Contains(player.Owns, jailPos)
	canPay := player != nil && player.Money != nil && *player.Money >= jailFineAmount

	if hasReleaseCard {
		go BotOutOfJailCard(ctx, redisClient, gameId, currentPlayer)
		return
	}
	if canPay {
		go BotOutOfJailPay(ctx, redisClient, gameId, currentPlayer)
		return
	}

	go ScheduleMonopolyBotRoll(gameId)
}

// BotOutOfJailCard performs the same as OutOfJailRequest for a bot (no conn). Prefer over paying to preserve cash.
// Caller must not hold the game lock.
func BotOutOfJailCard(ctx context.Context, redisClient *redis.Client, gameId string, playerUid string) error {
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
	if err := helpers.UnmarshalProto([]byte(game), &gameInfo); err != nil {
		log.Printf("Could not unmarshal game %s: %v", gameId, err)
		return nil
	}

	if gameInfo.CurrentPlayer == nil || *gameInfo.CurrentPlayer != playerUid {
		return nil
	}
	// Guard: only at start of turn (before roll)
	if gameInfo.CurrentStage != "BEGIN" && gameInfo.CurrentStage != "" {
		return nil
	}
	if !funk.Contains(gameInfo.JailedPlayers, playerUid) {
		return nil
	}

	theme := gameInfo.MonopolyBoardTheme
	if theme == "" {
		theme = "default"
	}
	jailPos := int32(data.GetJailPosition(theme))

	var player *pb.Player
	for _, p := range gameInfo.Players {
		if p.Uid == playerUid {
			player = p
			break
		}
	}
	// Guard: must have release card; nil Owns means no card
	if player == nil || player.Owns == nil || !funk.Contains(player.Owns, jailPos) {
		return nil
	}

	player.Owns = funk.Filter(player.Owns, func(pos int32) bool { return pos != jailPos }).([]int32)
	removePlayerFromJail(&gameInfo, playerUid)

	if err := helpers.SetRedis(ctx, gameId, &gameInfo); err != nil {
		log.Printf("Could not save game %s: %v", gameId, err)
		return nil
	}

	msg := &pb.Message{
		Payload: &pb.Message_Monopoly{
			Monopoly: &pb.Monopoly{
				ActionType: "OUT_OF_JAIL_RESPONSE",
				PositionUpdate: &pb.PositionUpdate{
					PlayerUid: playerUid,
					Position:  player.Position,
					JailAggregate: &pb.JailAggregate{
						Aggregate: 0,
						PlayerUid: playerUid,
					},
				},
			},
		},
	}
	_ = MonopolyBroadcast(gameId, msg, h, "", "")
	// End turn; we already hold the lock, so use logic-only to avoid deadlock.
	_ = monopolyEndTurnLogic(ctx, redisClient, gameId, msg, false, "")
	return nil
}
