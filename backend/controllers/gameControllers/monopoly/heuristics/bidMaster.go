package heuristics

// AuctionBidMaster determines if the bot should bid in an auction and by how much.
// It actively considers opponent monopolies to "snatch" properties and ruin their games.
func AuctionBidMaster(
	cardPrice float64,
	myCompletionRatio float64, // How close the bot is to the set
	maxOpponentCompletionRatio float64, // NEW: How close the biggest threat is to the set
	startMoney float64,
	currentMoney float64,
	totalPropertiesOwned int,
	currentBid float64,
) (bool, float64) {

	if startMoney < 1 {
		startMoney = 1500
	}

	// --- 1. THE PSYCHOLOGY PHASE (Calculate Absolute Ceiling) ---

	maxWillingToPay := cardPrice

	isDoOrDie := myCompletionRatio >= 0.5 && maxOpponentCompletionRatio >= 0.5
	isFinisher := myCompletionRatio >= 0.5
	isBlocker := maxOpponentCompletionRatio >= 0.5

	if isDoOrDie {
		// THE BLOODBATH: We need it to win. They need it to win.
		// The bot will pay up to 4x the face value to secure this.
		maxWillingToPay = cardPrice * 4.0
	} else if isBlocker {
		// THE SABOTEUR (Spite Bidding): We don't even need this property,
		// but if they get it, we die. We will pay 3x face value just to deny them.
		maxWillingToPay = cardPrice * 3.0
	} else if isFinisher {
		// THE BUILDER: It completes our monopoly. We want it badly.
		maxWillingToPay = cardPrice * 2.5
	} else if myCompletionRatio > 0 {
		// THE INVESTOR: We have one card in the set, good for future trades.
		maxWillingToPay = cardPrice * 1.5
	} else {
		// THE VULTURE: Nobody really needs it. Steal it if it's cheap.
		maxWillingToPay = cardPrice * 0.8
	}

	// --- 2. APPLY LIQUIDITY REALITY CHECK (Safety Buffer) ---

	bufferPercent := 0.15
	if totalPropertiesOwned > 5 {
		bufferPercent = 0.20
	}
	safetyBuffer := startMoney * bufferPercent

	maxAffordable := currentMoney - safetyBuffer

	// If it's a critical property (Finisher or Blocker), we drop the safety buffer.
	// The bot is willing to drain its bank account down to its last $50 to ruin someone's game.
	if isFinisher || isBlocker {
		maxAffordable = currentMoney - 50.0
	}

	// Our true ceiling is the lowest of (What it's worth) vs (What we can safely afford)
	actualCeiling := maxWillingToPay
	if maxAffordable < actualCeiling {
		actualCeiling = maxAffordable
	}

	// --- 3. EVALUATE CURRENT BID ---
	// If the auction has already surpassed our absolute ceiling or our physical cash, fold.
	if currentBid >= actualCeiling || currentBid >= currentMoney {
		return false, 0.0
	}

	// --- 4. DETERMINE THE INCREMENT (+2, +10, +50, +100) ---

	diff := actualCeiling - currentBid
	var increment float64

	if diff >= 120 && (currentBid+100) <= currentMoney {
		increment = 100.0 // The Intimidator Hammer (Drops $100 to scare opponents)
	} else if diff >= 60 && (currentBid+50) <= currentMoney {
		increment = 50.0 // The Confident Raise
	} else if diff >= 15 && (currentBid+10) <= currentMoney {
		increment = 10.0 // The Standard Bump
	} else {
		increment = 2.0 // The Penny-Pincher (Grinding it out at the ceiling)
	}

	// --- 5. FINAL SANITY CHECK ---
	newBid := currentBid + increment

	// If our calculated increment accidentally pushes us over our ceiling,
	// revert to the minimum +2 increment to stay alive in the auction as long as possible.
	if newBid > actualCeiling {
		if currentBid+2.0 <= actualCeiling && currentBid+2.0 <= currentMoney {
			return true, currentBid + 2.0
		}
		// If even a +2 pushes us over the ceiling, we drop out.
		return false, 0.0
	}

	return true, newBid
}
