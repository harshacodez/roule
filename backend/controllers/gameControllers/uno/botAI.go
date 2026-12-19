package uno

import (
	"roule/helpers"
)

func BotAI(topCard string, hand []string, currentColor string, plusAggregate int32) string {

	topCardData := helpers.CardParser(topCard)

	// If we are under attack (PlusAggregate > 0), we must play a stacking card if possible.
	// Assuming stack rules: +2 on +2. (Check PlayCard logic: if top is +2 and aggregate > 0, need +2).
	// PlayCard line 86: if isPlusTwo ... and aggregate > 0 ...
	if plusAggregate > 0 {
		// Try to find a +2
		if helpers.IsPlusTwo(topCard) {
			for _, card := range hand {
				if helpers.IsPlusTwo(card) {
					return card
				}
			}
			// If we can't stack, we can't play anything (we must draw).
			// Returning "" will cause the bot to draw.
			return ""
		}
		// What about +4? Usually +4 doesn't stack on +2 in standard rules, but let's check PlayCard.
		// PlayCard doesn't seem to explicitly block +4 on +2 for stacking, but standard Uno rules say no.
		// If top is +4?
		if helpers.IsPlusFour(topCard) {
			// Usually can't stack +4 on +4?
			// For safety, if aggregate > 0, just try to match the type exactly if it allows stacking.
			// PlayCard logic is a bit complex on stacking.
			// Let's assume for now: if aggregate > 0, we only play if we have a +2 and top is +2.
			return ""
		}
	}

	// Normal play
	// 1. Check for Color Match (using CurrentColor)
	// 2. Check for Number Match (using TopCard.Number)
	// 3. Check for Wild/Special

	var possibleMoves []string

	for _, card := range hand {
		cardData := helpers.CardParser(card)
		cardColorFull := helpers.FetchCardColor(card)

		// 1. Wild Cards are always playable (unless top is +2: then we must stack or draw, so don't play wild)
		if cardColorFull == "black" {
			if !helpers.IsPlusTwo(topCard) {
				possibleMoves = append(possibleMoves, card)
			}
			continue
		}

		// 2. Match Current Color
		// Note: helpers.FetchCardColor returns "red", "blue" etc.
		if cardColorFull == currentColor {
			possibleMoves = append(possibleMoves, card)
			continue
		}

		// 3. Match Number/Symbol (if colors are different)
		// e.g. Red 5 on Blue 5
		if cardData.Number == topCardData.Number {
			possibleMoves = append(possibleMoves, card)
			continue
		}
	}

	if len(possibleMoves) > 0 {
		// Strategy:
		// 1. Prioritize Action Cards (+2, Skip, Reverse) of matching color to disrupt next player?
		// 2. Play matching Number cards?
		// 3. Play Wilds last to save them?

		// For now, let's prioritize non-wilds to save wilds for emergencies
		for _, move := range possibleMoves {
			if helpers.FetchCardColor(move) != "black" {
				return move
			}
		}
		// If only wilds, play wild
		return possibleMoves[0]
	}

	return ""
}

func PickBestColor(hand []string) string {
	colors := map[string]int{
		"red":    0,
		"blue":   0,
		"green":  0,
		"yellow": 0,
	}

	for _, card := range hand {
		c := helpers.FetchCardColor(card)
		if c != "black" && c != "unknown" {
			colors[c]++
		}
	}

	bestColor := "red" // default
	maxCount := -1

	for color, count := range colors {
		if count > maxCount {
			maxCount = count
			bestColor = color
		}
	}
	return bestColor
}
