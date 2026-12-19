package helpers

import (
	"math/rand/v2"
)

type UnoPlayer struct {
	PlayerId string
	Hand     []string
}

func UnoShuffler(players int, handSize int, playerIds []string) []UnoPlayer {
	unodeck := []string{
		"r01", "r11", "r12", "r21", "r22", "r31", "r32", "r41", "r42", "r51", "r52", "r61", "r62", "r71", "r72", "r81", "r82", "r91", "r92", "r101", "r102", "r121", "r122", "r141", "r142",
		"g01", "g11", "g12", "g21", "g22", "g31", "g32", "g41", "g42", "g51", "g52", "g61", "g62", "g71", "g72", "g81", "g82", "g91", "g92", "g101", "g102", "g121", "g122", "g141", "g142",
		"b01", "b11", "b12", "b21", "b22", "b31", "b32", "b41", "b42", "b51", "b52", "b61", "b62", "b71", "b72", "b81", "b82", "b91", "b92", "b101", "b102", "b121", "b122", "b141", "b142",
		"y01", "y11", "y12", "y21", "y22", "y31", "y32", "y41", "y42", "y51", "y52", "y61", "y62", "y71", "y72", "y81", "y82", "y91", "y92", "y101", "y102", "y121", "y122", "y141", "y142",
		"s111", "s112", "s113", "s114", "s131", "s132", "s133", "s134",
	}

	// Shuffle the deck
	rand.Shuffle(len(unodeck), func(i, j int) {
		unodeck[i], unodeck[j] = unodeck[j], unodeck[i]
	})

	res := []UnoPlayer{}

	totalDealt := players * handSize

	// Deal cards to each player
	for i := 0; i < players; i++ {
		start := i * handSize
		end := (i + 1) * handSize
		res = append(res, UnoPlayer{
			PlayerId: playerIds[i],
			Hand:     unodeck[start:end],
		})
	}

	// Remaining cards go into the draw pile
	drawPile := UnoPlayer{
		PlayerId: "draw",
		Hand:     unodeck[totalDealt:],
	}

	res = append(res, drawPile)

	return res
}
