package helpers

import (
	"fmt"
	pb "roule/proto"
	"strings"

	"github.com/thoas/go-funk"
)

var redPath = map[int]int{
	0: 48, 1: 45, 2: 42, 3: 39, 4: 36,
	5: 56, 6: 59, 7: 62, 8: 65, 9: 68,
	10: 71, 11: 70, 12: 69, 13: 66, 14: 63,
	15: 60, 16: 57, 17: 54, 18: 15, 19: 12,
	20: 9, 21: 6, 22: 3, 23: 0, 24: 1,
	25: 2, 26: 5, 27: 8, 28: 11, 29: 14,
	30: 17, 31: 33, 32: 30, 33: 27, 34: 24,
	35: 21, 36: 18, 37: 19, 38: 20, 39: 23,
	40: 26, 41: 29, 42: 32, 43: 35, 44: 38,
	45: 41, 46: 44, 47: 47, 48: 50, 49: 53,
	50: 52, 51: 49, 52: 46, 53: 43, 54: 40,
	55: 37, 56: 75,
}

var bluePath = map[int]int{
	0: 66, 1: 63, 2: 60, 3: 57, 4: 54,
	5: 15, 6: 12, 7: 9, 8: 6, 9: 3,
	10: 0, 11: 1, 12: 2, 13: 5, 14: 8,
	15: 11, 16: 14, 17: 17, 18: 33, 19: 30,
	20: 27, 21: 24, 22: 21, 23: 18, 24: 19,
	25: 20, 26: 23, 27: 26, 28: 29, 29: 32,
	30: 35, 31: 38, 32: 41, 33: 44, 34: 47,
	35: 50, 36: 53, 37: 52, 38: 51, 39: 48,
	40: 45, 41: 42, 42: 39, 43: 36, 44: 56,
	45: 59, 46: 62, 47: 65, 48: 68, 49: 71,
	50: 70, 51: 67, 52: 64, 53: 61, 54: 58,
	55: 55, 56: 72,
}

var yellowPath = map[int]int{
	0: 5, 1: 8, 2: 11, 3: 14, 4: 17,
	5: 33, 6: 30, 7: 27, 8: 24, 9: 21,
	10: 18, 11: 19, 12: 20, 13: 23, 14: 26,
	15: 29, 16: 32, 17: 35, 18: 38, 19: 41,
	20: 44, 21: 47, 22: 50, 23: 53, 24: 52,
	25: 51, 26: 48, 27: 45, 28: 42, 29: 39,
	30: 36, 31: 56, 32: 59, 33: 62, 34: 65,
	35: 68, 36: 71, 37: 70, 38: 69, 39: 66,
	40: 63, 41: 60, 42: 57, 43: 54, 44: 15,
	45: 12, 46: 9, 47: 6, 48: 3, 49: 0,
	50: 1, 51: 4, 52: 7, 53: 10, 54: 13,
	55: 16, 56: 73,
}

var greenPath = map[int]int{
	0: 23, 1: 26, 2: 29, 3: 32, 4: 35,
	5: 38, 6: 41, 7: 44, 8: 47, 9: 50,
	10: 53, 11: 52, 12: 51, 13: 48, 14: 45,
	15: 42, 16: 39, 17: 36, 18: 56, 19: 59,
	20: 62, 21: 65, 22: 68, 23: 71, 24: 70,
	25: 69, 26: 66, 27: 63, 28: 60, 29: 57,
	30: 54, 31: 15, 32: 12, 33: 9, 34: 6,
	35: 3, 36: 0, 37: 1, 38: 2, 39: 5,
	40: 8, 41: 11, 42: 14, 43: 17, 44: 33,
	45: 30, 46: 27, 47: 24, 48: 21, 49: 18,
	50: 19, 51: 22, 52: 25, 53: 28, 54: 31,
	55: 34, 56: 74,
}

var safeZones = []int{6, 24, 47, 65, 66, 48, 23, 5}

// --- MAPPER ---

func LudoMapper(color string) map[int]int {
	switch color {
	case "red":
		return redPath
	case "blue":
		return bluePath
	case "yellow":
		return yellowPath
	case "green":
		return greenPath
	}
	return nil
}

// --- MAIN FUNCTIONS ---

func ColorPosnToRealPosn(color string, position int) int {
	path := LudoMapper(color)
	if path == nil {
		fmt.Println("PATH COLOR NOT FOUND", color)
		return 69
	}

	if val, ok := path[position]; ok {
		return val
	}
	return 69
}

func RealPosnToColorPosn(color string, position int) int {
	path := LudoMapper(color)
	if path == nil {
		fmt.Println("PATH COLOR NOT FOUND", color)
		return 69
	}

	for key, val := range path {
		if val == position {
			return key
		}
	}
	return 69
}

func IsSafeZone(position int, color string) bool {
	realPosition := ColorPosnToRealPosn(color, position)
	return funk.Contains(safeZones, realPosition)
}

func GetCollisionTokens(tokens []*pb.LudoToken, realPosition int, currentPlayerColor string) []string {
	var collisionTokens []string
	for _, token := range tokens {
		tokenColor := strings.Split(token.TokenId, "-")[0]
		if ColorPosnToRealPosn(tokenColor, int(*token.Position)) == realPosition && tokenColor != currentPlayerColor {
			collisionTokens = append(collisionTokens, token.TokenId)
		}
	}

	return collisionTokens
}
