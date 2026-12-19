package helpers

import (
	"fmt"
	"math/rand/v2"
	"strings"
	"unicode"
)

func UnoTopCard(pile []string) (string, []string) {
	for len(pile) > 0 {
		i := rand.IntN(len(pile))
		c := pile[i]

		// remove picked card from pile
		pile = append(pile[:i], pile[i+1:]...)

		// skip wild cards and +2 cards
		if !IsWildCard(c) && !IsPlusTwo(c) {
			return c, pile
		}
	}
	return "", pile
}

func IsWildCard(c string) bool {
	// Check if card starts with 's' (all wild cards)
	return len(c) > 0 && c[0] == 's'
}

func IsPlusFour(c string) bool {
	return c == "s131" || c == "s132" || c == "s133" || c == "s134"
}

type UnoCard struct {
	Color  string
	Number string
}

func CardParser(card string) UnoCard {

	cardRunes := []rune(card)

	if len(cardRunes) < 3 {
		fmt.Println("Error: Card string is too short.")
		return UnoCard{}
	}

	var cardNum string
	var cardColor string = string(cardRunes[0])

	if cardRunes[1] == '1' && len(cardRunes) >= 4 && unicode.IsDigit(cardRunes[2]) {
		cardNum = string(cardRunes[1]) + string(cardRunes[2]) // Combine runes at index 1 and 2
	} else {
		cardNum = string(cardRunes[1]) // Number is at index 1
	}

	return UnoCard{
		Color:  cardColor,
		Number: cardNum,
	}
}

func FetchCardColor(card string) string {

	color := strings.Split(card, "")[0]

	switch color {
	case "r":
		return "red"
	case "g":
		return "green"
	case "b":
		return "blue"
	case "y":
		return "yellow"
	case "s":
		return "black"
	default:
		return "unknown"
	}

}

func CheckSpecialCard(card string) bool {
	var result bool

	if strings.Contains(card, "11") || strings.Contains(card, "13") {
		if len(card) == 4 {
			result = true
		}
	}

	return result
}

func IsPlusTwo(card string) bool {
	return len(card) == 4 && strings.Contains(card, "12") && !IsColorChangeCard(card)
}

func IsColorChangeCard(card string) bool {
	return card == "s111" || card == "s112" || card == "s113" || card == "s114"
}
