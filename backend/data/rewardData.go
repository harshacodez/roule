package data

import (
	"crypto/rand"
	"encoding/binary"
)

// RewardKind classifies the broad type of reward a player can receive.
type RewardKind string

const (
	RewardKindCoins    RewardKind = "coins"
	RewardKindTreasure RewardKind = "treasure"
)

// RewardSource identifies the trigger/source of a reward payout.
type RewardSource string

const (
	RewardSourceCoinBonus  RewardSource = "coin_bonus"
	RewardSourceDailyLogin RewardSource = "daily_login"
	RewardSourceDailyPlay  RewardSource = "daily_play"
	RewardSourceWinBonus   RewardSource = "win_bonus"
	RewardSourceTreasure   RewardSource = "treasure"
)

// RewardConfig contains engagement rewards and economy limits.
// The defaults are intentionally conservative so regular free rewards
// do not cannibalize paid coin packs in the store.
type RewardConfig struct {
	CoinBonus    CoinBonusConfig
	DailyLogin   DailyLoginRewardConfig
	DailyPlay    DailyPlayRewardConfig
	WinBonus     WinBonusRewardConfig
	Treasure     TreasureRewardConfig
	EconomyGuard EconomyGuardrails
}

// WinnerChestConfig is the victory chest on the post-game results screen (coins only).
type WinnerChestConfig struct {
	Enabled            bool
	MinCoins           int
	MaxCoins           int
	JackpotCoins       int
	JackpotProbability float64
	MaxOpensPerDay     int
}

type CoinBonusConfig struct {
	Enabled     bool
	BaseCoins   int
	MaxPerClaim int
	MaxPerDay   int
}

type DailyLoginRewardConfig struct {
	Enabled            bool
	ResetOnMissedDay   bool
	MaxStreakDays      int
	StreakRewards      []StreakReward
	WeeklyChestItemIDs []string
}

type DailyPlayRewardConfig struct {
	Enabled         bool
	MatchesRequired int
	RewardPerMatch  int
	MaxMatchesPaid  int
}

type WinBonusRewardConfig struct {
	Enabled       bool
	BaseWinCoins  int
	ByGameType    map[string]int
	FirstWinOfDay int
	MaxWinsPaid   int
}

type TreasureRewardConfig struct {
	Enabled            bool
	DropRatePerTrigger float64
	PityEveryNTriggers int
	MaxTreasurePerDay  int
	Items              []TreasureItem
}

type EconomyGuardrails struct {
	// Soft cap for expected free coin inflow per day from all recurring sources.
	TargetMaxFreeCoinsPerDay int
	// Hard cap used by claim handlers to enforce upper safety bound.
	HardMaxFreeCoinsPerDay int
}

type StreakReward struct {
	Day   int
	Coins int
}

type TreasureItem struct {
	ID              string
	Name            string
	ImagePath       string
	Rarity          string
	Weight          int
	Tradable        bool
	CanDuplicate    bool
	CoinFallback    int
	StoreAnchorCost int
}

// DefaultRewardConfig is the baseline for reward payouts.
// Numbers are tuned so engaged players feel rewarded while still preserving
// clear value for coin bundles and premium store purchases.
var DefaultRewardConfig = RewardConfig{
	CoinBonus: CoinBonusConfig{
		Enabled:     true,
		BaseCoins:   20,
		MaxPerClaim: 20,
		MaxPerDay:   40,
	},
	DailyLogin: DailyLoginRewardConfig{
		Enabled:          true,
		ResetOnMissedDay: true,
		MaxStreakDays:    7,
		StreakRewards: []StreakReward{
			{Day: 1, Coins: 15},
			{Day: 2, Coins: 20},
			{Day: 3, Coins: 25},
			{Day: 4, Coins: 30},
			{Day: 5, Coins: 35},
			{Day: 6, Coins: 40},
			{Day: 7, Coins: 60},
		},
		WeeklyChestItemIDs: []string{
			"chest_common_001",
			"chest_rare_001",
		},
	},
	DailyPlay: DailyPlayRewardConfig{
		Enabled:         true,
		MatchesRequired: 1,
		RewardPerMatch:  10,
		MaxMatchesPaid:  3,
	},
	WinBonus: WinBonusRewardConfig{
		Enabled:      true,
		BaseWinCoins: 8,
		ByGameType: map[string]int{
			"ludo":     8,
			"uno":      8,
			"monopoly": 12,
			"tycoon":   12,
		},
		FirstWinOfDay: 20,
		MaxWinsPaid:   3,
	},
	Treasure: TreasureRewardConfig{
		Enabled:            true,
		DropRatePerTrigger: 0.12,
		PityEveryNTriggers: 10,
		MaxTreasurePerDay:  2,
		Items: []TreasureItem{
			{
				ID:              "badge_rookie_luck",
				Name:            "Rookie Luck Badge",
				ImagePath:       "/themes/monopoly/previews/default_thumbnail.webp",
				Rarity:          "common",
				Weight:          50,
				Tradable:        false,
				CanDuplicate:    true,
				CoinFallback:    15,
				StoreAnchorCost: 120,
			},
			{
				ID:              "dice_skin_neon_spark",
				Name:            "Neon Spark Dice",
				ImagePath:       "/themes/dice/cyberpunk_dice.webp",
				Rarity:          "rare",
				Weight:          25,
				Tradable:        false,
				CanDuplicate:    false,
				CoinFallback:    35,
				StoreAnchorCost: 280,
			},
			{
				ID:              "emote_victory_dance",
				Name:            "Victory Dance Emote",
				ImagePath:       "/themes/ludo/royal_thumbnail.webp",
				Rarity:          "rare",
				Weight:          20,
				Tradable:        false,
				CanDuplicate:    false,
				CoinFallback:    40,
				StoreAnchorCost: 320,
			},
			{
				ID:              "avatar_frame_aurora",
				Name:            "Aurora Frame",
				ImagePath:       "/themes/hearts_thumbnail.webp",
				Rarity:          "epic",
				Weight:          4,
				Tradable:        false,
				CanDuplicate:    false,
				CoinFallback:    80,
				StoreAnchorCost: 700,
			},
			{
				ID:              "board_fx_gold_trail",
				Name:            "Gold Trail Effect",
				ImagePath:       "/themes/monopoly/space/liftoff.webp",
				Rarity:          "legendary",
				Weight:          1,
				Tradable:        false,
				CanDuplicate:    false,
				CoinFallback:    120,
				StoreAnchorCost: 1100,
			},
		},
	},
	EconomyGuard: EconomyGuardrails{
		TargetMaxFreeCoinsPerDay: 120,
		HardMaxFreeCoinsPerDay:   180,
	},
}

// DefaultWinnerChest caps free coin income from wins while still feeling special.
// Most rolls are 1–49 coins; ~2.5% chance for 100 coins. Limited opens per UTC day.
var DefaultWinnerChest = WinnerChestConfig{
	Enabled:            true,
	MinCoins:           1,
	MaxCoins:           49,
	JackpotCoins:       100,
	JackpotProbability: 0.025,
	MaxOpensPerDay:     18,
}

// RollWinnerChestCoins returns coins for one victory chest open (cryptographic RNG).
func RollWinnerChestCoins(cfg WinnerChestConfig) (coins int, jackpot bool) {
	if !cfg.Enabled || cfg.MaxCoins < cfg.MinCoins {
		return 0, false
	}
	var buf [8]byte
	if _, err := rand.Read(buf[:]); err != nil {
		return cfg.MinCoins, false
	}
	u := binary.BigEndian.Uint64(buf[:])
	threshold := uint64(cfg.JackpotProbability * 1e9)
	if cfg.JackpotCoins > 0 && cfg.JackpotProbability > 0 && u%1_000_000_000 < threshold {
		return cfg.JackpotCoins, true
	}
	span := uint64(cfg.MaxCoins - cfg.MinCoins + 1)
	return int(u%span) + cfg.MinCoins, false
}

// GetWinBonusForGame returns win bonus coins for a game type.
func GetWinBonusForGame(gameType string) int {
	if v, ok := DefaultRewardConfig.WinBonus.ByGameType[gameType]; ok {
		return v
	}
	return DefaultRewardConfig.WinBonus.BaseWinCoins
}
