package ludo

import (
	pb "roule/proto"
	"strings"
)

// Safe zones (star tiles) where tokens cannot be killed. Real board positions.
var ludoSafeZoneReal = map[int]bool{6: true, 24: true, 47: true, 65: true}

// Color position (0-56) to real board position. Matches frontend ludoMapper.
var (
	redPath = map[int32]int{
		0: 48, 1: 45, 2: 42, 3: 39, 4: 36, 5: 56, 6: 59, 7: 62, 8: 65, 9: 68, 10: 71,
		11: 70, 12: 69, 13: 66, 14: 63, 15: 60, 16: 57, 17: 54, 18: 15, 19: 12, 20: 9, 21: 6, 22: 3, 23: 0,
		24: 1, 25: 2, 26: 5, 27: 8, 28: 11, 29: 14, 30: 17, 31: 33, 32: 30, 33: 27, 34: 24, 35: 21, 36: 18,
		37: 19, 38: 20, 39: 23, 40: 26, 41: 29, 42: 32, 43: 35, 44: 38, 45: 41, 46: 44, 47: 47, 48: 50, 49: 53,
		50: 52, 51: 49, 52: 46, 53: 43, 54: 40, 55: 37, 56: 75,
	}
	bluePath = map[int32]int{
		0: 66, 1: 63, 2: 60, 3: 57, 4: 54, 5: 15, 6: 12, 7: 9, 8: 6, 9: 3, 10: 0, 11: 1, 12: 2, 13: 5, 14: 8,
		15: 11, 16: 14, 17: 17, 18: 33, 19: 30, 20: 27, 21: 24, 22: 21, 23: 18, 24: 19, 25: 20, 26: 23, 27: 26,
		28: 29, 29: 32, 30: 35, 31: 38, 32: 41, 33: 44, 34: 47, 35: 50, 36: 53, 37: 52, 38: 51, 39: 48, 40: 45,
		41: 42, 42: 39, 43: 36, 44: 56, 45: 59, 46: 62, 47: 65, 48: 68, 49: 71, 50: 70, 51: 67, 52: 64, 53: 61,
		54: 58, 55: 55, 56: 72,
	}
	yellowPath = map[int32]int{
		0: 5, 1: 8, 2: 11, 3: 14, 4: 17, 5: 33, 6: 30, 7: 27, 8: 24, 9: 21, 10: 18, 11: 19, 12: 20, 13: 23, 14: 26,
		15: 29, 16: 32, 17: 35, 18: 38, 19: 41, 20: 44, 21: 47, 22: 50, 23: 53, 24: 52, 25: 51, 26: 48, 27: 45,
		28: 42, 29: 39, 30: 36, 31: 56, 32: 59, 33: 62, 34: 65, 35: 68, 36: 71, 37: 70, 38: 69, 39: 66, 40: 63,
		41: 60, 42: 57, 43: 54, 44: 15, 45: 12, 46: 9, 47: 6, 48: 3, 49: 0, 50: 1, 51: 4, 52: 7, 53: 10, 54: 13,
		55: 16, 56: 73,
	}
	greenPath = map[int32]int{
		0: 23, 1: 26, 2: 29, 3: 32, 4: 35, 5: 38, 6: 41, 7: 44, 8: 47, 9: 50, 10: 53, 11: 52, 12: 51, 13: 48, 14: 45,
		15: 42, 16: 39, 17: 36, 18: 56, 19: 59, 20: 62, 21: 65, 22: 68, 23: 71, 24: 70, 25: 69, 26: 66, 27: 63,
		28: 60, 29: 57, 30: 54, 31: 15, 32: 12, 33: 9, 34: 6, 35: 3, 36: 0, 37: 1, 38: 2, 39: 5, 40: 8, 41: 11,
		42: 14, 43: 17, 44: 33, 45: 30, 46: 27, 47: 24, 48: 21, 49: 18, 50: 19, 51: 22, 52: 25, 53: 28, 54: 31,
		55: 34, 56: 74,
	}
)

// Main path real positions in order (52-tile loop) for distance calculation.
// Red's path from position 5 to 55 inclusive (51 tiles); we use 52 for mod to match frontend.
var mainPathOrder = []int{
	56, 59, 62, 65, 68, 71, 70, 69, 66, 63, 60, 57, 54, 15, 12, 9, 6, 3, 0, 1, 2, 5, 8, 11, 14, 17,
	33, 30, 27, 24, 21, 18, 19, 20, 23, 26, 29, 32, 35, 38, 41, 44, 47, 50, 53, 52, 49, 46, 43, 40, 37,
}

const mainPathLen = 52

func colorPosnToRealPosn(color string, pos int32) int {
	if pos < 0 || pos > 56 {
		return -999
	}
	var path map[int32]int
	switch color {
	case "red":
		path = redPath
	case "blue":
		path = bluePath
	case "yellow":
		path = yellowPath
	case "green":
		path = greenPath
	default:
		return -999
	}
	if r, ok := path[pos]; ok {
		return r
	}
	return -999
}

func realPosToPathIndex(realPos int) int {
	for i, r := range mainPathOrder {
		if r == realPos {
			return i
		}
	}
	return -1
}

// Score constants matching frontend LudoBotAI
const (
	scoreKill    = 10000
	scoreFinish  = 2000
	scoreStart   = 1500
	scoreSafe    = 300
	scoreHomeRun = 200
	scoreDanger  = -300
	scoreEscape  = 5000
)

// pickBestPlayableToken returns the token that maximizes the same scoring as the frontend.
func pickBestPlayableToken(playableTokens []*pb.LudoToken, gameInfo *pb.GameInfo, playerColor string, diceValue int32) *pb.LudoToken {
	if len(playableTokens) == 0 {
		return nil
	}
	if len(playableTokens) == 1 {
		return playableTokens[0]
	}

	bestToken := playableTokens[0]
	bestScore := scoreMove(bestToken, gameInfo.LudoTokens, playerColor, diceValue)

	for i := 1; i < len(playableTokens); i++ {
		t := playableTokens[i]
		s := scoreMove(t, gameInfo.LudoTokens, playerColor, diceValue)
		if s > bestScore {
			bestScore = s
			bestToken = t
		}
	}
	return bestToken
}

func scoreMove(token *pb.LudoToken, allTokens []*pb.LudoToken, playerColor string, diceValue int32) int {
	if token.Position == nil {
		return 0
	}
	currentPos := *token.Position
	var newPos int32
	if currentPos == -1 {
		if diceValue != 6 {
			return 0
		}
		newPos = 0
	} else {
		newPos = currentPos + diceValue
		if newPos > 56 {
			return 0
		}
	}

	// A. Base score (progress)
	score := newPos - currentPos
	if currentPos == -1 {
		score = int32(6)
	}

	realDest := colorPosnToRealPosn(playerColor, newPos)

	// B. KILL
	if checkKill(realDest, allTokens, playerColor) {
		score += scoreKill
	}

	// C. FINISH
	if newPos == 56 {
		score += scoreFinish
	}

	// D. START (bring token out)
	if currentPos == -1 && newPos == 0 {
		score += scoreStart
	}

	// E. SAFE ZONE
	if ludoSafeZoneReal[realDest] {
		score += scoreSafe
	}

	// F. ENTER HOME STRAIGHT
	if newPos > 50 && currentPos <= 50 {
		score += scoreHomeRun
	}

	// G. DANGER
	if checkDanger(realDest, allTokens, playerColor) {
		score += scoreDanger
	}

	// H. ESCAPE THREAT
	currentReal := colorPosnToRealPosn(playerColor, currentPos)
	if isThreatened(currentReal, allTokens, playerColor) {
		score += scoreEscape
	}

	return int(score)
}

func checkKill(realDest int, allTokens []*pb.LudoToken, myColor string) bool {
	if realDest == -999 || ludoSafeZoneReal[realDest] {
		return false
	}
	for _, t := range allTokens {
		if t.Position == nil || strings.Split(t.TokenId, "-")[0] == myColor {
			continue
		}
		pos := *t.Position
		if pos == -1 || pos > 50 {
			continue
		}
		enemyColor := strings.Split(t.TokenId, "-")[0]
		enemyReal := colorPosnToRealPosn(enemyColor, pos)
		if enemyReal == realDest {
			return true
		}
	}
	return false
}

func checkDanger(realDest int, allTokens []*pb.LudoToken, myColor string) bool {
	if realDest == -999 || ludoSafeZoneReal[realDest] {
		return false
	}
	destIdx := realPosToPathIndex(realDest)
	if destIdx < 0 {
		return false
	}
	for _, t := range allTokens {
		if strings.Split(t.TokenId, "-")[0] == myColor || t.Position == nil {
			continue
		}
		pos := *t.Position
		if pos == -1 || pos > 50 {
			continue
		}
		enemyColor := strings.Split(t.TokenId, "-")[0]
		enemyReal := colorPosnToRealPosn(enemyColor, pos)
		enemyIdx := realPosToPathIndex(enemyReal)
		if enemyIdx < 0 {
			continue
		}
		dist := destIdx - enemyIdx
		if dist < 0 {
			dist += mainPathLen
		}
		if dist >= 1 && dist <= 6 {
			return true
		}
	}
	return false
}

func isThreatened(currentReal int, allTokens []*pb.LudoToken, myColor string) bool {
	if currentReal == -999 || ludoSafeZoneReal[currentReal] {
		return false
	}
	myIdx := realPosToPathIndex(currentReal)
	if myIdx < 0 {
		return false
	}
	for _, t := range allTokens {
		if strings.Split(t.TokenId, "-")[0] == myColor || t.Position == nil {
			continue
		}
		pos := *t.Position
		if pos == -1 || pos > 50 {
			continue
		}
		enemyColor := strings.Split(t.TokenId, "-")[0]
		enemyReal := colorPosnToRealPosn(enemyColor, pos)
		enemyIdx := realPosToPathIndex(enemyReal)
		if enemyIdx < 0 {
			continue
		}
		dist := myIdx - enemyIdx
		if dist < 0 {
			dist += mainPathLen
		}
		if dist >= 1 && dist <= 6 {
			return true
		}
	}
	return false
}
