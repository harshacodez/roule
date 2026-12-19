package controllers

import (
	"context"
	"log"
	"roule/config"
	"roule/helpers"
	pb "roule/proto"
	"time"

	"github.com/gofiber/fiber/v2"
)

// DebugPlayerPatch describes per-player fields that can be overridden for testing.
type DebugPlayerPatch struct {
	Uid        string   `json:"uid"`
	Position   *int32   `json:"position,omitempty"`
	Money      *int32   `json:"money,omitempty"`
	Owns       *[]int32 `json:"owns,omitempty"`
	IsBankrupt *bool    `json:"isBankrupt,omitempty"`
	IsKicked   *bool    `json:"isKicked,omitempty"`
	IsBot      *bool    `json:"isBot,omitempty"`
	Color      *string  `json:"color,omitempty"`
	Token      *string  `json:"token,omitempty"`
	Deck       *string  `json:"deck,omitempty"` // Uno deck/theme per player
}

type DebugLudoTokenPatch struct {
	TokenId  string `json:"tokenId"`
	Position *int32 `json:"position,omitempty"`
}

type DebugLudoPatch struct {
	CurrentPlayer *string               `json:"currentPlayer,omitempty"`
	DiceValue     *int32                `json:"diceValue,omitempty"`
	CurrentStage  *string               `json:"currentStage,omitempty"`
	Tokens        []DebugLudoTokenPatch `json:"tokens,omitempty"`
}

type DebugUnoPlayerPatch struct {
	PlayerId string   `json:"playerId"`
	Hand     []string `json:"hand"` // replaces entire hand when provided
}

type DebugUnoPatch struct {
	CurrentPlayer    *string               `json:"currentPlayer,omitempty"`
	TopCard          *string               `json:"topCard,omitempty"`
	CurrentColor     *string               `json:"currentColor,omitempty"`
	ClockWise        *bool                 `json:"clockWise,omitempty"`
	PlusAggregate    *int32                `json:"plusAggregate,omitempty"`
	ShowColorGrid    *bool                 `json:"showColorGrid,omitempty"`
	LastDrawnPlayer  *string               `json:"lastDrawnPlayer,omitempty"`
	LastPlayedPlayer *string               `json:"lastPlayedPlayer,omitempty"`
	UnoPlayers       []DebugUnoPlayerPatch `json:"unoPlayers,omitempty"`
}

// DebugPositionStatusPatch is one entry for Monopoly positionStatus (position + level). Level: -1 mortgaged, 0 base, 1-4 houses, 5 hotel.
type DebugPositionStatusPatch struct {
	Position *int32 `json:"position,omitempty"`
	Level    *int32 `json:"level,omitempty"`
}

// DebugMonopolyPatch allows overriding positionStatus (buildings/mortgage) and the mortgage game rule.
type DebugMonopolyPatch struct {
	PositionStatus []DebugPositionStatusPatch `json:"positionStatus,omitempty"`
	Mortgage       *bool                      `json:"mortgage,omitempty"`
}

// DebugGameStatePatch is a generic, game-type aware patch for pb.GameInfo.
// It intentionally supports only a curated subset of fields to keep testing deterministic and safe.
type DebugGameStatePatch struct {
	GameType      *string            `json:"gameType,omitempty"`
	DidStart      *bool              `json:"didStart,omitempty"`
	DidEnd        *bool              `json:"didEnd,omitempty"`
	CurrentPlayer *string            `json:"currentPlayer,omitempty"`
	Players       []DebugPlayerPatch `json:"players,omitempty"`

	// Game-type specific patches
	Ludo     *DebugLudoPatch     `json:"ludo,omitempty"`
	Uno      *DebugUnoPatch      `json:"uno,omitempty"`
	Monopoly *DebugMonopolyPatch `json:"monopoly,omitempty"`
}

// DebugUpdateGameState allows developers to surgically tweak in-memory game state in Redis
// (positions, current player, money, hands, tokens, etc.) for all supported games.
// Guardrails:
// - Protected by DebugGuardMiddleware (env + secret).
// - Requires an authenticated user (UserMiddleware) so changes are attributable in logs.
// - Only updates explicit fields; everything else is left untouched.
func DebugUpdateGameState(c *fiber.Ctx) error {
	ctx := context.Background()
	gameId := c.Params("id")

	var patch DebugGameStatePatch
	if err := c.BodyParser(&patch); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "invalid request body",
		})
	}

	redisClient := config.GetRedisClient()

	// Acquire a standard game lock so we don't race with normal gameplay handlers.
	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("[DEBUG] Could not acquire lock for game %s: %v", gameId, err)
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{
			"error": "could not acquire game lock",
		})
	}
	defer lock.Unlock(ctx)

	raw, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "game not found",
		})
	}

	var gameInfo pb.GameInfo
	if err := helpers.UnmarshalProto([]byte(raw), &gameInfo); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "failed to unmarshal game",
		})
	}

	// Apply generic flags
	if patch.GameType != nil {
		gameInfo.GameType = *patch.GameType
	}
	if patch.DidStart != nil {
		gameInfo.DidStart = *patch.DidStart
	}
	if patch.DidEnd != nil {
		gameInfo.DidEnd = *patch.DidEnd
	}
	if patch.CurrentPlayer != nil {
		uid := *patch.CurrentPlayer
		gameInfo.CurrentPlayer = &uid
	}

	// Apply per-player patches
	if len(patch.Players) > 0 {
		playerIndex := make(map[string]*pb.Player)
		for _, p := range gameInfo.Players {
			playerIndex[p.Uid] = p
		}
		for _, p := range patch.Players {
			target := playerIndex[p.Uid]
			if target == nil {
				continue
			}
			if p.Position != nil {
				target.Position = *p.Position
			}
			if p.Money != nil {
				m := *p.Money
				target.Money = &m
			}
			if p.Owns != nil {
				target.Owns = *p.Owns
			}
			if p.IsBankrupt != nil {
				target.IsBankrupt = *p.IsBankrupt
			}
			if p.IsKicked != nil {
				target.IsKicked = *p.IsKicked
			}
			if p.IsBot != nil {
				target.IsBot = *p.IsBot
			}
			if p.Color != nil {
				target.Color = *p.Color
			}
			if p.Token != nil {
				target.Token = *p.Token
			}
			if p.Deck != nil {
				target.Deck = *p.Deck
			}
		}
	}

	// Ludo-specific patches
	if patch.Ludo != nil && (gameInfo.GameType == "ludo" || gameInfo.GameType == "Ludo") {
		if patch.Ludo.CurrentPlayer != nil {
			cp := *patch.Ludo.CurrentPlayer
			gameInfo.CurrentPlayer = &cp
		}
		if patch.Ludo.DiceValue != nil {
			// GameInfo.DiceValue is a plain int32 field, so assign the dereferenced value.
			gameInfo.DiceValue = *patch.Ludo.DiceValue
		}
		if patch.Ludo.CurrentStage != nil {
			gameInfo.CurrentStage = *patch.Ludo.CurrentStage
		}
		if len(patch.Ludo.Tokens) > 0 && len(gameInfo.LudoTokens) > 0 {
			tokenIndex := make(map[string]*pb.LudoToken)
			for _, t := range gameInfo.LudoTokens {
				tokenIndex[t.TokenId] = t
			}
			for _, t := range patch.Ludo.Tokens {
				target := tokenIndex[t.TokenId]
				if target == nil {
					continue
				}
				if t.Position != nil {
					pos := *t.Position
					target.Position = &pos
				}
			}
		}
	}

	// Uno-specific patches
	if patch.Uno != nil && gameInfo.GameType == "uno" {
		if patch.Uno.CurrentPlayer != nil {
			cp := *patch.Uno.CurrentPlayer
			gameInfo.CurrentPlayer = &cp
		}
		if patch.Uno.TopCard != nil {
			gameInfo.TopCard = *patch.Uno.TopCard
		}
		if patch.Uno.CurrentColor != nil {
			color := *patch.Uno.CurrentColor
			gameInfo.CurrentColor = &color
		}
		if patch.Uno.ClockWise != nil {
			// GameInfo.ClockWise is a *bool oneof, so allocate a new bool and assign its address.
			v := *patch.Uno.ClockWise
			gameInfo.ClockWise = &v
		}
		if patch.Uno.PlusAggregate != nil {
			gameInfo.PlusAggregate = *patch.Uno.PlusAggregate
		}
		if patch.Uno.ShowColorGrid != nil {
			gameInfo.ShowColorGrid = *patch.Uno.ShowColorGrid
		}
		if patch.Uno.LastDrawnPlayer != nil {
			v := *patch.Uno.LastDrawnPlayer
			gameInfo.LastDrawnPlayer = &v
		}
		if patch.Uno.LastPlayedPlayer != nil {
			v := *patch.Uno.LastPlayedPlayer
			gameInfo.LastPlayedPlayer = &v
		}
		if len(patch.Uno.UnoPlayers) > 0 {
			playerIndex := make(map[string]*pb.UnoPlayer)
			for _, up := range gameInfo.UnoPlayers {
				playerIndex[up.PlayerId] = up
			}
			for _, up := range patch.Uno.UnoPlayers {
				target := playerIndex[up.PlayerId]
				if target == nil {
					continue
				}
				// Replace entire hand for deterministic tests
				target.Hand = up.Hand
			}
		}
	}

	// Monopoly-specific patches (positionStatus = building levels; mortgage = game rule)
	if patch.Monopoly != nil && (gameInfo.GameType == "monopoly" || gameInfo.GameType == "tycoon") {
		if patch.Monopoly.Mortgage != nil {
			v := *patch.Monopoly.Mortgage
			gameInfo.Mortgage = &v
		}
		if patch.Monopoly.PositionStatus != nil {
			gameInfo.PositionStatus = make([]*pb.PositionStatus, 0, len(patch.Monopoly.PositionStatus))
			for _, ps := range patch.Monopoly.PositionStatus {
				if ps.Position == nil {
					continue
				}
				pos := *ps.Position
				level := int32(0)
				if ps.Level != nil {
					level = *ps.Level
				}
				gameInfo.PositionStatus = append(gameInfo.PositionStatus, &pb.PositionStatus{
					Position: &pos,
					Level:    &level,
				})
			}
		}
	}

	// Persist updated state
	updatedRaw, err := helpers.MarshalProto(&gameInfo)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "failed to marshal updated game",
		})
	}

	if err := redisClient.Set(ctx, gameId, string(updatedRaw), 4*time.Hour).Err(); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "failed to save updated game",
		})
	}

	// Respond with a JSON view of the updated game for quick inspection.
	jsonBytes, err := helpers.MarshalProtoJSON(&gameInfo)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "failed to marshal updated game to JSON",
		})
	}

	c.Set(fiber.HeaderContentType, fiber.MIMEApplicationJSON)
	return c.Send(jsonBytes)
}
