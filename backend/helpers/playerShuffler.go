package helpers

import (
	"math/rand"

	pb "roule/proto"
)

func ShufflePlayers(players []*pb.Player) []*pb.Player {
	rand.Shuffle(len(players), func(i, j int) {
		players[i], players[j] = players[j], players[i]
	})
	return players
}
