package heuristics

// BankruptAsset holds only the essential data needed to calculate a player's net worth.
type BankruptAsset struct {
	Position    int     `json:"position"`
	Price       float64 `json:"price"`
	SetName     string  `json:"setName"`
	IsStrategic bool    `json:"isStrategic"` // True if the player owns the full set
}

// ShouldBankrupt determines if the bot should surrender the game.
// It natively handles negative botMoney as debt.
func ShouldBankrupt(
	botMoney float64, // If negative, this is the debt!
	botProps []BankruptAsset,
	opponentsMoney []float64,
	opponentsProps [][]BankruptAsset,
	startMoney float64,
) bool {

	if startMoney < 1 {
		startMoney = 1500
	}

	// --- 1. CALCULATE BOT'S TOTAL NET WORTH ---
	botLiquidValue := botMoney
	botHasMonopoly := false

	// Add the mortgage value of all properties (50% of base price)
	for _, p := range botProps {
		botLiquidValue += p.Price * 0.5

		if p.IsStrategic {
			botHasMonopoly = true
		}
	}

	// --- RULE 1: ABSOLUTE INSOLVENCY (The Rulebook) ---
	// If our total liquid value is STILL below zero after adding all our
	// property values to our negative bank account, we are mathematically dead.
	if botLiquidValue < 0 {
		return true
	}

	// --- 2. CALCULATE OPPONENT STRENGTH ---
	maxOpponentNetWorth := 0.0
	opponentsHaveMonopolies := false

	for i, oppMoney := range opponentsMoney {
		oppNetWorth := oppMoney
		oppHasMonopoly := false

		for _, p := range opponentsProps[i] {
			oppNetWorth += p.Price * 0.5
			if p.IsStrategic {
				oppHasMonopoly = true
				opponentsHaveMonopolies = true
			}
		}

		if oppNetWorth > maxOpponentNetWorth {
			maxOpponentNetWorth = oppNetWorth
		}

		// Amplified threat if the richest player also has monopolies
		if oppHasMonopoly && oppNetWorth == maxOpponentNetWorth {
			maxOpponentNetWorth *= 1.2
		}
	}

	// --- RULE 2: THE WEALTH GAP (Strategic Rage-Quit) ---
	// If we are fully solvent (net worth > 0), but we are getting crushed.
	if maxOpponentNetWorth > 0 {
		wealthRatio := botLiquidValue / maxOpponentNetWorth

		// If we hold less than 10% of the leader's wealth, the game is a lost cause.
		if wealthRatio < 0.10 {
			return true
		}
	}

	// --- RULE 3: ASSET STARVATION (The Slow Bleed) ---
	// We might have a positive net worth, but no engine to generate income.
	isAssetStarved := !botHasMonopoly && len(botProps) <= 3
	isTrendingDown := botLiquidValue < startMoney

	if isAssetStarved && opponentsHaveMonopolies && isTrendingDown {
		return true
	}

	// We can still fight.
	return false
}
