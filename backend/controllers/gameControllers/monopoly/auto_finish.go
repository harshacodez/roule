package monopoly

import (
	pb "roule/proto"

	"roule/helpers"
)

// ApplyMonopolyAutoFinishWhenAllHumansGone ends the match when every human is bankrupt or kicked
// while at least one solvent player remains (typically bots). Survivors are ranked by cash.
// If no one is solvent, only DidEnd is set. Returns true if the game was marked finished.
func ApplyMonopolyAutoFinishWhenAllHumansGone(gameInfo *pb.GameInfo) bool {
	if gameInfo == nil || gameInfo.DidEnd {
		return false
	}

	var survivors []string
	for _, p := range gameInfo.Players {
		if p != nil && !p.IsBankrupt {
			survivors = append(survivors, p.Uid)
		}
	}

	if len(survivors) == 0 {
		gameInfo.DidEnd = true
		return true
	}

	if !helpers.AllRealPlayersEliminated(gameInfo.Players) {
		return false
	}

	gameInfo.WinnerList = helpers.RankMonopolySurvivorsByMoney(gameInfo.Players, survivors)
	gameInfo.DidWin = true
	gameInfo.DidEnd = true
	return true
}
