package helpers

import (
	pb "roule/proto"

	"github.com/thoas/go-funk"
)

func UnoNextPlayer(players []*pb.Player, skippedPlayers []string, currentPlayer string, clockWise bool, winnerList []string) (string, []string) {
	n := len(players)
	if n == 0 {
		return "", nil
	}

	step := 1
	if !clockWise {
		step = -1
	}

	// find current index
	currentIndex := -1
	for i := range players {
		if players[i].Uid == currentPlayer {
			currentIndex = i
			break
		}
	}
	if currentIndex == -1 {
		return "", nil
	}

	// first move
	nextIdx := (currentIndex + step + n) % n

	skippedPlayersList := []string{}
	// skip logic (same direction): skip turn-skipped, kicked, bankrupt, and already-finished (won) players
	count := 0
	for (funk.Contains(skippedPlayers, players[nextIdx].Uid) || players[nextIdx].IsKicked || players[nextIdx].IsBankrupt || funk.Contains(winnerList, players[nextIdx].Uid)) && count < n {
		if funk.Contains(skippedPlayers, players[nextIdx].Uid) {
			skippedPlayersList = append(skippedPlayersList, players[nextIdx].Uid)
		}
		nextIdx = (nextIdx + step + n) % n
		count++
	}

	return players[nextIdx].Uid, skippedPlayersList
}

func UnoPreviousPlayer(players []*pb.Player, currentPlayer string, clockWise bool) string {
	n := len(players)
	if n == 0 {
		return ""
	}

	// Previous is opposite of next
	step := -1
	if !clockWise {
		step = 1
	}

	// Find current player index
	currentIndex := -1
	for i := range players {
		if players[i].Uid == currentPlayer {
			currentIndex = i
			break
		}
	}

	if currentIndex == -1 {
		return ""
	}

	// Move to previous player with wrap-around
	prevIdx := (currentIndex + step + n) % n

	count := 0
	for (players[prevIdx].IsKicked || players[prevIdx].IsBankrupt) && count < n {
		prevIdx = (prevIdx + step + n) % n
		count++
	}

	return players[prevIdx].Uid
}

func LudoNextPlayer(players []*pb.Player, currentPlayer string, winnerList []string) string {
	var currentIndex = -1

	for i := range players {
		if players[i].Uid == currentPlayer {
			currentIndex = i
			break
		}
	}

	if currentIndex == -1 {
		return ""
	}

	n := len(players)
	winnerSet := make(map[string]bool)
	for _, uid := range winnerList {
		winnerSet[uid] = true
	}

	// Start from next index and skip kicked, bankrupt, and winners (all 4 tokens home).
	for i := 1; i <= n; i++ {
		idx := (currentIndex + i) % n
		p := players[idx]
		if p.IsKicked || p.IsBankrupt || winnerSet[p.Uid] {
			continue
		}
		return p.Uid
	}

	// If no valid player found (e.g. all others are winners), return current
	return currentPlayer
}

func MonopolyNextPlayer(players []*pb.Player, currentPlayer string, vacationPlayers []string) (string, []string) {
	currentIndex := -1

	var nextPlayer string
	var skippedVacationPlayers []string

	n := len(players)

	for i := range players {
		if players[i].Uid == currentPlayer {
			currentIndex = i
		}
	}

	if currentIndex == -1 {
		return "", nil
	}

	nextIdx := (currentIndex + 1) % n

	for {
		player := players[nextIdx]
		if player.IsBankrupt || player.IsKicked {
			nextIdx = (nextIdx + 1) % n
			if nextIdx == currentIndex {
				// Full circle: no non-bankrupt/non-vacation player; keep current turn
				nextPlayer = players[currentIndex].Uid
				break
			}
			continue
		}

		if funk.Contains(vacationPlayers, player.Uid) {
			skippedVacationPlayers = append(skippedVacationPlayers, player.Uid)
			nextIdx = (nextIdx + 1) % n
			if nextIdx == currentIndex {
				// Full circle: only vacation players; keep current turn
				nextPlayer = players[currentIndex].Uid
				break
			}
			continue
		}

		nextPlayer = player.Uid
		break
	}

	return nextPlayer, skippedVacationPlayers

}
