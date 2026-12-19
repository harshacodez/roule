package helpers

import (
	pb "roule/proto"
	"sort"
	"strings"
)

// LudoTurnOrder is the fixed play order: blue → yellow → green → red.
var LudoTurnOrder = []string{"blue", "yellow", "green", "red"}

func GetTokenPosition(tokens []*pb.LudoToken, tokenId string) int32 {
	for _, token := range tokens {
		if token.TokenId == tokenId {
			return *token.Position
		}
	}
	return 0
}

func IsOwner(ludoPlayers []*pb.LudoPlayer, tokenId string, playerId string) bool {
	playerColor := GetPlayerColor(ludoPlayers, playerId)
	tokenColor := strings.Split(tokenId, "-")[0]
	return playerColor == tokenColor
}

func GetPlayerColor(ludoPlayers []*pb.LudoPlayer, playerId string) string {
	for _, player := range ludoPlayers {
		if player.PlayerId == playerId {
			return player.Color
		}
	}
	return ""
}

func SetPlayerColors(players []*pb.Player) ([]*pb.LudoPlayer, []*pb.Player) {
	// Assign colors by index in fixed turn order: blue, yellow, green, red.
	for i := range players {
		if i < len(LudoTurnOrder) {
			players[i].Color = LudoTurnOrder[i]
		}
	}
	// Fail-safe: any player without a color gets first available.
	for _, player := range players {
		if player.Color == "" {
			player.Color = LudoTurnOrder[0]
		}
	}

	// Reorder players so that slice order matches turn order (blue, yellow, green, red).
	colorOrder := make(map[string]int)
	for i, c := range LudoTurnOrder {
		colorOrder[c] = i
	}
	sortedPlayers := make([]*pb.Player, len(players))
	copy(sortedPlayers, players)
	sort.Slice(sortedPlayers, func(i, j int) bool {
		oi := colorOrder[sortedPlayers[i].Color]
		oj := colorOrder[sortedPlayers[j].Color]
		return oi < oj
	})

	var ludoPlayers []*pb.LudoPlayer
	for _, player := range sortedPlayers {
		ludoPlayers = append(ludoPlayers, &pb.LudoPlayer{
			PlayerId: player.Uid,
			Color:    player.Color,
		})
	}
	return ludoPlayers, sortedPlayers
}

func StartedTokenCount(tokens []*pb.LudoToken) int32 {
	count := 0
	for _, token := range tokens {
		if token.Position != nil && *token.Position != -1 {
			count++
		}
	}
	return int32(count)
}

func PlayableTokens(tokens []*pb.LudoToken, userColor string) []*pb.LudoToken {
	var playableTokens []*pb.LudoToken
	for _, token := range tokens {
		if token.Position != nil && *token.Position != -1 && *token.Position < 56 && strings.Split(token.TokenId, "-")[0] == userColor {
			playableTokens = append(playableTokens, token)
		}
	}
	return playableTokens
}

// PlayableTokensForDice returns all tokens that can make a valid move for the given dice value.
// When diceValue is 6, includes tokens at home (position -1) that can come out to 0.
// When diceValue is not 6, includes only tokens on the board that can advance by diceValue without overshooting 56.
func PlayableTokensForDice(tokens []*pb.LudoToken, userColor string, diceValue int32) []*pb.LudoToken {
	var playable []*pb.LudoToken
	for _, token := range tokens {
		tokenColor := strings.Split(token.TokenId, "-")[0]
		if tokenColor != userColor {
			continue
		}
		if token.Position == nil {
			continue
		}
		pos := *token.Position
		if pos == 56 {
			continue // already home
		}
		if pos == -1 {
			if diceValue == 6 {
				playable = append(playable, token)
			}
			continue
		}
		// On board: can move if we don't overshoot 56
		if pos >= 0 && pos < 56 && pos+diceValue <= 56 {
			playable = append(playable, token)
		}
	}
	return playable
}

func GetPlayerTokens(tokens []*pb.LudoToken, playerId string, playerColor string) []*pb.LudoToken {
	var playerTokens []*pb.LudoToken

	for _, token := range tokens {
		if strings.Split(token.TokenId, "-")[0] == playerColor {
			playerTokens = append(playerTokens, token)
		}
	}

	return playerTokens
}

func GetFirstSixTokenPosition(state *pb.FirstSixState, tokenId string) int32 {
	for _, token := range state.Tokens {
		if token.TokenId == tokenId {
			return *token.Position
		}
	}

	return -1
}

func SixStateToLudoToken(state *pb.FirstSixState) []*pb.LudoToken {
	var tokens []*pb.LudoToken
	for _, token := range state.Tokens {
		tokens = append(tokens, &pb.LudoToken{
			TokenId:  token.TokenId,
			Position: token.Position,
		})
	}
	return tokens
}
