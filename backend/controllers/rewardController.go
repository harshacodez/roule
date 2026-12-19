package controllers

import (
	"context"
	"roule/config"
	"roule/data"
	"roule/models"
	"time"

	"cloud.google.com/go/firestore"
	"github.com/gofiber/fiber/v2"
)

const winnerBonusMessage = "WINNER BONUS"

type rewardPreviewResponse struct {
	Eligible          bool `json:"eligible"`
	AlreadyClaimed    bool `json:"alreadyClaimed"`
	CanClaimChest     bool `json:"canClaimChest"`
	DailyLimitReached bool `json:"dailyLimitReached,omitempty"`
	ClaimedCoins      int  `json:"claimedCoins,omitempty"`
}

type rewardClaimResponse struct {
	Message string `json:"message"`
	Rewards struct {
		WinnerBonus int  `json:"winnerBonus"`
		Jackpot     bool `json:"jackpot"`
		TotalCoins  int  `json:"totalCoins"`
	} `json:"rewards"`
	NewBalance int `json:"newBalance"`
}

func GetResultRewardPreview(c *fiber.Ctx) error {
	u, ok := c.Locals("user").(models.User)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Unauthorized"})
	}
	gameID := c.Params("gameId")
	fs := config.GetFirestoreClient()
	if fs == nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Firestore not configured"})
	}

	ctx := context.Background()
	resultDoc, err := fs.Collection("results").Doc(gameID).Get(ctx)
	if err != nil || !resultDoc.Exists() {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Game result not found"})
	}
	dataMap := resultDoc.Data()
	if !userInParticipants(dataMap["participantIds"], u.UID) {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "You are not a participant in this match"})
	}

	if !isWinner(dataMap["winnerList"], u.UID) {
		return c.JSON(rewardPreviewResponse{
			Eligible:       false,
			AlreadyClaimed: false,
			CanClaimChest:  false,
		})
	}

	// Victory chest only when a human won the match (first finisher). If a bot is champion,
	// humans who placed later must not claim rewards.
	if !primaryChampionIsHuman(dataMap["winnerList"]) {
		return c.JSON(rewardPreviewResponse{
			Eligible:       false,
			AlreadyClaimed: false,
			CanClaimChest:  false,
		})
	}

	cfg := data.DefaultWinnerChest
	today := time.Now().UTC().Format("2006-01-02")
	alreadyClaimed := hasRewardClaimed(dataMap["rewardClaims"], u.UID)

	metaRef := fs.Collection("userRewards").Doc(u.UID)
	metaDoc, err := metaRef.Get(ctx)
	meta := map[string]interface{}{}
	if err == nil && metaDoc.Exists() {
		meta = metaDoc.Data()
	}
	opensToday := winnerChestOpensToday(meta, today)
	atLimit := cfg.Enabled && opensToday >= cfg.MaxOpensPerDay

	resp := rewardPreviewResponse{
		Eligible:          true,
		AlreadyClaimed:    alreadyClaimed,
		CanClaimChest:     !alreadyClaimed && !atLimit,
		DailyLimitReached: atLimit && !alreadyClaimed,
	}
	if alreadyClaimed {
		resp.ClaimedCoins = readClaimedCoinsFromResult(dataMap, u.UID)
	}
	return c.JSON(resp)
}

func ClaimResultRewards(c *fiber.Ctx) error {
	u, ok := c.Locals("user").(models.User)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Unauthorized"})
	}
	gameID := c.Params("gameId")
	fs := config.GetFirestoreClient()
	if fs == nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Firestore not configured"})
	}

	ctx := context.Background()
	resultRef := fs.Collection("results").Doc(gameID)
	// Coin balance for purchases lives in collection "balance" (same as roule-payments /api/balance).
	balanceRef := fs.Collection("balance").Doc(u.UID)
	metaRef := fs.Collection("userRewards").Doc(u.UID)
	claimRef := fs.Collection("userRewards").Doc(u.UID).Collection("claims").Doc(gameID)
	today := time.Now().UTC().Format("2006-01-02")
	cfg := data.DefaultWinnerChest

	response := rewardClaimResponse{Message: winnerBonusMessage}
	err := fs.RunTransaction(ctx, func(ctx context.Context, tx *firestore.Transaction) error {
		resultDoc, err := tx.Get(resultRef)
		if err != nil || !resultDoc.Exists() {
			return fiber.NewError(fiber.StatusNotFound, "Game result not found")
		}
		resultData := resultDoc.Data()
		if !userInParticipants(resultData["participantIds"], u.UID) {
			return fiber.NewError(fiber.StatusForbidden, "You are not a participant in this match")
		}
		if !isWinner(resultData["winnerList"], u.UID) {
			return fiber.NewError(fiber.StatusForbidden, "Victory chest is only for match winners")
		}
		if !primaryChampionIsHuman(resultData["winnerList"]) {
			return fiber.NewError(fiber.StatusForbidden, "Victory chest is not available when the match champion is a bot")
		}
		if hasRewardClaimed(resultData["rewardClaims"], u.UID) {
			return fiber.NewError(fiber.StatusConflict, "Victory chest already claimed for this match")
		}
		if claimDoc, err := tx.Get(claimRef); err == nil && claimDoc.Exists() {
			return fiber.NewError(fiber.StatusConflict, "Victory chest already claimed for this match")
		}

		metaDoc, err := tx.Get(metaRef)
		meta := map[string]interface{}{}
		if err == nil && metaDoc.Exists() {
			meta = metaDoc.Data()
		}

		opensToday := winnerChestOpensToday(meta, today)
		if cfg.Enabled && opensToday >= cfg.MaxOpensPerDay {
			return fiber.NewError(fiber.StatusTooManyRequests, "Daily victory chest limit reached — try again tomorrow")
		}

		coins, jackpot := data.RollWinnerChestCoins(cfg)
		if coins <= 0 {
			return fiber.NewError(fiber.StatusInternalServerError, "Could not roll reward")
		}

		if err := tx.Set(balanceRef, map[string]interface{}{
			"balance": firestore.Increment(int64(coins)),
		}, firestore.MergeAll); err != nil {
			return err
		}

		nextMeta := cloneStringMap(meta)
		nextMeta["winnerChestDate"] = today
		nextMeta["winnerChestCount"] = opensToday + 1
		nextMeta["updatedAt"] = firestore.ServerTimestamp
		if err := tx.Set(metaRef, nextMeta, firestore.MergeAll); err != nil {
			return err
		}

		if err := tx.Set(claimRef, map[string]interface{}{
			"gameId":    gameID,
			"userId":    u.UID,
			"claimedAt": firestore.ServerTimestamp,
			"coins":     coins,
			"jackpot":   jackpot,
		}); err != nil {
			return err
		}

		if err := tx.Set(resultRef, map[string]interface{}{
			"rewardClaims": map[string]interface{}{
				u.UID: map[string]interface{}{
					"claimedAt": firestore.ServerTimestamp,
					"coins":     coins,
					"jackpot":   jackpot,
				},
			},
		}, firestore.MergeAll); err != nil {
			return err
		}

		response.Rewards.WinnerBonus = coins
		response.Rewards.Jackpot = jackpot
		response.Rewards.TotalCoins = coins
		return nil
	})
	if err != nil {
		if ferr, ok := err.(*fiber.Error); ok {
			return c.Status(ferr.Code).JSON(fiber.Map{"error": ferr.Message})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to claim victory chest"})
	}

	newBalance := 0
	if doc, err := balanceRef.Get(ctx); err == nil && doc.Exists() {
		if v, ok := doc.Data()["balance"].(int64); ok {
			newBalance = int(v)
		} else if vf, ok := doc.Data()["balance"].(float64); ok {
			newBalance = int(vf)
		}
	}
	response.NewBalance = newBalance
	return c.JSON(response)
}

func userInParticipants(raw interface{}, uid string) bool {
	arr, ok := raw.([]interface{})
	if !ok {
		return false
	}
	for _, v := range arr {
		if s, ok := v.(string); ok && s == uid {
			return true
		}
	}
	return false
}

func hasRewardClaimed(raw interface{}, uid string) bool {
	m, ok := raw.(map[string]interface{})
	if !ok {
		return false
	}
	_, exists := m[uid]
	return exists
}

func isWinner(raw interface{}, uid string) bool {
	list, ok := raw.([]interface{})
	if !ok {
		return false
	}
	for _, item := range list {
		entry, ok := item.(map[string]interface{})
		if !ok {
			continue
		}
		if v, ok := entry["player"].(string); ok && v == uid {
			return true
		}
	}
	return false
}

// primaryChampionIsHuman reports whether the first entry in the persisted winner list is a non-bot.
// Used to block victory-chest rewards when a bot placed first (e.g. human 2nd in Ludo/Uno).
func primaryChampionIsHuman(raw interface{}) bool {
	list, ok := raw.([]interface{})
	if !ok || len(list) == 0 {
		return false
	}
	first, ok := list[0].(map[string]interface{})
	if !ok {
		return false
	}
	if _, ok := first["player"].(string); !ok {
		return false
	}
	if bot, ok := first["isBot"].(bool); ok && bot {
		return false
	}
	return true
}

func winnerChestOpensToday(meta map[string]interface{}, today string) int {
	date, _ := meta["winnerChestDate"].(string)
	if date != today {
		return 0
	}
	return readInt(meta["winnerChestCount"])
}

func readClaimedCoinsFromResult(data map[string]interface{}, uid string) int {
	m, ok := data["rewardClaims"].(map[string]interface{})
	if !ok {
		return 0
	}
	ent, ok := m[uid].(map[string]interface{})
	if !ok {
		return 0
	}
	return readInt(ent["coins"])
}

func cloneStringMap(prev map[string]interface{}) map[string]interface{} {
	next := make(map[string]interface{}, len(prev)+4)
	for k, v := range prev {
		next[k] = v
	}
	return next
}

func readInt(v interface{}) int {
	switch t := v.(type) {
	case int:
		return t
	case int32:
		return int(t)
	case int64:
		return int(t)
	case float64:
		return int(t)
	default:
		return 0
	}
}
