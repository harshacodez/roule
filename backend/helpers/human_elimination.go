package helpers

import (
	"sort"

	pb "roule/proto"
	"slices"
)

// AllRealPlayersEliminated reports whether every non-bot is bankrupt or kicked.
// Returns false if there are no human players in the match.
func AllRealPlayersEliminated(players []*pb.Player) bool {
	humanCount := 0
	for _, p := range players {
		if p == nil || p.IsBot {
			continue
		}
		humanCount++
		if !p.IsBankrupt && !p.IsKicked {
			return false
		}
	}
	return humanCount > 0
}

// AllHumansFinishedOrEliminated is true when every human is kicked or already in winnerList
// (used for Ludo / Uno placement games).
func AllHumansFinishedOrEliminated(players []*pb.Player, winnerList []string) bool {
	humanCount := 0
	for _, p := range players {
		if p == nil || p.IsBot {
			continue
		}
		humanCount++
		stillActive := !p.IsKicked && !slices.Contains(winnerList, p.Uid)
		if stillActive {
			return false
		}
	}
	return humanCount > 0
}

// AppendRemainingPlacings appends active players (not kicked, not yet in winnerList) in lobby order.
func AppendRemainingPlacings(players []*pb.Player, winnerList []string) []string {
	won := map[string]bool{}
	for _, u := range winnerList {
		won[u] = true
	}
	out := append([]string{}, winnerList...)
	for _, p := range players {
		if p == nil || p.IsKicked || won[p.Uid] {
			continue
		}
		out = append(out, p.Uid)
		won[p.Uid] = true
	}
	return out
}

// RankMonopolySurvivorsByMoney orders survivor UIDs by cash (desc), then uid for stability.
func RankMonopolySurvivorsByMoney(players []*pb.Player, survivorUids []string) []string {
	uidSet := map[string]bool{}
	for _, u := range survivorUids {
		uidSet[u] = true
	}
	type row struct {
		uid string
		m   int32
	}
	var rows []row
	for _, p := range players {
		if p == nil || !uidSet[p.Uid] {
			continue
		}
		rows = append(rows, row{p.Uid, p.GetMoney()})
	}
	sort.Slice(rows, func(i, j int) bool {
		if rows[i].m != rows[j].m {
			return rows[i].m > rows[j].m
		}
		return rows[i].uid < rows[j].uid
	})
	out := make([]string, len(rows))
	for i := range rows {
		out[i] = rows[i].uid
	}
	return out
}

// PlayerIsBot reports whether the seat with uid is a bot.
func PlayerIsBot(players []*pb.Player, uid string) bool {
	for _, p := range players {
		if p != nil && p.Uid == uid {
			return p.IsBot
		}
	}
	return false
}

func unfinishedActiveCount(players []*pb.Player, winnerList []string) int {
	n := 0
	for _, p := range players {
		if p == nil || p.IsKicked {
			continue
		}
		if slices.Contains(winnerList, p.Uid) {
			continue
		}
		n++
	}
	return n
}

// TryApplyAutoFinishWhenOnlyBotsRemain ends placement games (Ludo/Uno) when every human is done
// or eliminated while bots are still active: remaining players are appended to WinnerList in order.
// Sets DidEnd and DidWin. Returns true if the game was marked finished.
func TryApplyAutoFinishWhenOnlyBotsRemain(gameInfo *pb.GameInfo) bool {
	if gameInfo == nil || gameInfo.DidEnd {
		return false
	}
	if !AllHumansFinishedOrEliminated(gameInfo.Players, gameInfo.WinnerList) {
		return false
	}
	if unfinishedActiveCount(gameInfo.Players, gameInfo.WinnerList) < 1 {
		return false
	}
	gameInfo.WinnerList = AppendRemainingPlacings(gameInfo.Players, gameInfo.WinnerList)
	gameInfo.DidEnd = true
	gameInfo.DidWin = true
	return true
}
