package heuristics

// ShouldBuy determines if a player should purchase a property from the bank.
// It balances Strategic Need, Denial (Blocking), and Economic Safety.
func ShouldBuy(
	price float64,
	currentMoney float64, // Liquid Cash
	startingMoney float64, // Baseline Economy (e.g. 1500)
	myCompletionRatio float64, // How close WE are to the monopoly (0.0 to 1.0)
	maxOpponentCompletionRatio float64, // How close the MOST DANGEROUS OPPONENT is (0.0 to 1.0)
	totalPropertiesOwned int, // Proxy for Game Stage & Mortgage Power
) bool {

	// ---- 1. HARD CONSTRAINT: AFFORDABILITY ----
	// Note: In extremely advanced play, you might mortgage to buy from the bank,
	// but for standard bot heuristics, requiring liquid cash prevents death-spirals.
	if price > currentMoney {
		return false
	}

	if startingMoney < 1 {
		startingMoney = 1500
	}

	// ---- 2. DYNAMIC SAFETY BUFFER (Inflation Logic) ----
	// Early Game: 15% reserve. Mid Game: 20%. Late Game: 30%.
	bufferPercent := 0.15
	if totalPropertiesOwned > 5 {
		bufferPercent = 0.20
	}
	if totalPropertiesOwned > 10 {
		bufferPercent = 0.30
	}

	safetyBuffer := startingMoney * bufferPercent
	remainingCash := currentMoney - price

	// ---- 3. SCENARIO ANALYSIS ----

	// SCENARIO A: THE "RICH BULLY" (Infinite Liquidity)
	// If we are swimming in cash, buy everything. Asset denial is key.
	if remainingCash > (startingMoney * 0.5) {
		return true
	}

	// SCENARIO B: THE "BLOCKER" (Denial Buy) - NEW 🔥
	// Does an opponent desperately need this to complete a monopoly?
	// 0.5 covers 1/2 sets. 0.66 covers 2/3 sets.
	if maxOpponentCompletionRatio >= 0.5 {
		// We MUST block them.
		// As long as buying this leaves us with even $1, we do it.
		// If it drops us to $0, we rely on the fact that we have assets to mortgage later.
		if remainingCash >= 0 {
			return true
		}
	}

	// SCENARIO C: THE "MONOPOLY MAKER" (Critical Buy for Us)
	// Does this complete or nearly complete OUR set?
	isCriticalForMe := myCompletionRatio >= 0.5

	if isCriticalForMe {
		// SUICIDE PREVENTION LOGIC:
		// We go All-In, BUT only if we aren't left without a cash buffer afterwards.

		// Sub-case 1: We have cash left ($50 minimum). Good.
		if remainingCash >= 50 {
			return true
		}

		// Sub-case 2: We have $0 cash, BUT we have assets to mortgage.
		// If we own >= 2 properties, we can mortgage one to pay the next rent.
		if totalPropertiesOwned >= 2 {
			return true
		}

		// Sub-case 3: True Suicide (Last Stand).
		// We have $0 cash and no other properties.
		// Only do this if it completely finishes the set (100% ratio).
		if myCompletionRatio >= 0.9 {
			return true
		}

		return false // Too risky for a partial set
	}

	// SCENARIO D: THE "EARLY GAME GRAB" (Speculation)
	// If we own very few properties, we are useless in trades. We need inventory.
	if totalPropertiesOwned < 4 {
		// Buy provided it doesn't dip us into critical danger (Safety Buffer / 2)
		if remainingCash > (safetyBuffer * 0.5) {
			return true
		}

		// If it's a strategic color (we already have one), buy even if slightly risky.
		if myCompletionRatio > 0 && remainingCash > 0 {
			return true
		}
	}

	// SCENARIO E: THE "SAVER" (Standard Mid-Game Logic)
	// If we aren't rich, it's not a blocker, and it doesn't complete our set...
	// We must respect the Safety Buffer.
	if remainingCash < safetyBuffer {
		// We are below the safety line.
		// Only buy if it adds to an existing set (Ratio > 0).
		// Never buy "Orphan" properties when poor.
		if myCompletionRatio > 0 {
			return true
		}
		return false
	}

	// Default: If we have the buffer and the cash, buy it (Asset Accumulation).
	return true
}
