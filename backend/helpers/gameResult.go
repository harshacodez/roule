package helpers

import (
	"context"
	"log"

	"roule/config"
	"roule/metrics"
	pb "roule/proto"

	"cloud.google.com/go/firestore"
)

const resultsCollection = "results"

// SaveGameResult persists a minimal game result to Firestore "results" collection.
// Stores: winnerList (player uid + isBot), gameType, gameId, host, gameVisibility;
// for Monopoly also stores game settings (mortgage, auction, evenBuild, etc.).
// Call when a game ends (winner set or DidEnd set). Document ID is gameId (idempotent for same game).
func SaveGameResult(ctx context.Context, gameId string, gameInfo *pb.GameInfo) {
	if gameInfo == nil {
		return
	}

	// Record analytics regardless of Firestore availability. Metrics are guarded
	// with Redis idempotency so calling this multiple times per game is safe.
	metrics.RecordGameEnded(ctx, gameId, gameInfo)

	fs := config.GetFirestoreClient()
	if fs == nil {
		log.Printf("[SaveGameResult] Firestore client not initialized; skipping save for game %s", gameId)
		return
	}

	// Build uid maps from players
	uidToBot := make(map[string]bool)
	uidToName := make(map[string]string)
	for _, p := range gameInfo.Players {
		uidToBot[p.GetUid()] = p.GetIsBot()
		uidToName[p.GetUid()] = p.GetName()
	}

	// winnerList as [{ player: string, name: string, isBot: bool }, ...] in winner order
	winnerList := make([]map[string]interface{}, 0, len(gameInfo.WinnerList))
	for _, uid := range gameInfo.WinnerList {
		winnerList = append(winnerList, map[string]interface{}{
			"player": uid,
			"name":   uidToName[uid],
			"isBot":  uidToBot[uid],
		})
	}

	// gameVisibility: "bot" if bot-mode game or all players are bots, "private" if isPrivate, else "public"
	humanCount := 0
	for _, p := range gameInfo.Players {
		if !p.GetIsBot() {
			humanCount++
		}
	}
	gameVisibility := "public"
	if gameInfo.IsBotMode || humanCount == 0 {
		gameVisibility = "bot"
	} else if gameInfo.IsPrivate {
		gameVisibility = "private"
	}

	// participantIds allows querying "last N results for user" (array-contains uid)
	participantIds := make([]string, 0, len(gameInfo.Players))
	playersArr := make([]map[string]interface{}, 0, len(gameInfo.Players))
	for _, p := range gameInfo.Players {
		participantIds = append(participantIds, p.GetUid())
		playersArr = append(playersArr, map[string]interface{}{
			"uid":   p.GetUid(),
			"name":  p.GetName(),
			"image": p.GetImage(),
			"color": p.GetColor(),
			"isBot": p.GetIsBot(),
		})
	}

	doc := map[string]interface{}{
		"gameId":         gameId,
		"gameType":       gameInfo.GameType,
		"host":           gameInfo.Host,
		"gameVisibility": gameVisibility,
		"winnerList":     winnerList,
		"participantIds": participantIds,
		"players":        playersArr,
		"endedAt":        firestore.ServerTimestamp,
	}

	// For Monopoly/Tycoon, add game settings
	if gameInfo.GameType == "monopoly" || gameInfo.GameType == "tycoon" {
		settings := map[string]interface{}{
			"mortgage":           gameInfo.GetMortgage(),
			"auction":            gameInfo.GetAuction(),
			"evenBuild":          gameInfo.GetEvenBuild(),
			"holidayCash":        gameInfo.GetHolidayCash(),
			"showColorGrid":      gameInfo.ShowColorGrid,
			"theme":              gameInfo.Theme,
			"monopolyBoardTheme": gameInfo.MonopolyBoardTheme,
		}
		if gameInfo.Money != nil {
			settings["startingMoney"] = *gameInfo.Money
		}
		doc["gameSettings"] = settings
	}

	_, err := fs.Collection(resultsCollection).Doc(gameId).Set(ctx, doc)
	if err != nil {
		log.Printf("[SaveGameResult] Failed to save result for game %s: %v", gameId, err)
		return
	}
	log.Printf("[SaveGameResult] Saved result for game %s (gameType=%s)", gameId, gameInfo.GameType)
}
