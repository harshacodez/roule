package heuristics

import (
	"math"
)

// ============================================================================
// 🎛️ TUNING GUIDE (Adjust these to change Bot Personality)
// ============================================================================
//
// 1. TO MAKE BOT MORE AGGRESSIVE (Risk-Taker):
//    - Decrease FearFactor (e.g., 2.5 -> 1.5)
//    - Increase ScorePreMonopoly (e.g., 1500 -> 2500)
//    - Result: Bot will trade 2/3 sets more often to get what it wants.
//
// 2. TO MAKE BOT MORE CONSERVATIVE (Turtle):
//    - Increase FearFactor (e.g., 2.5 -> 4.0)
//    - Increase ScoreMonopoly (e.g., 7000 -> 10000)
//    - Result: Bot will almost never trade if opponent gets remotely close to a set.
//
// 3. TO MAKE BOT A "SHARK" (Exploiter):
//    - Increase LiquidityPremium (e.g., 1.5 -> 3.0)
//    - Result: When bot has cash and opponent is poor, it will rip them off harder.
//
// ============================================================================

// --- Financial Structures ---

type Property struct {
	Name     string  `json:"name"`
	Price    float64 `json:"price"`
	Position int     `json:"position"`
	Subtype  string  `json:"subtype"`
}

type SetDetails struct {
	SetName    string     `json:"setName"`
	SetSize    int        `json:"setSize"`
	Properties []Property `json:"properties"` // Properties owned by THIS player
}

type TradeInfo struct {
	Set SetDetails `json:"set"`
}

type TradeOffer struct {
	ReceiverIndex     int        `json:"receiverIndex"`
	GiveProperties    []Property `json:"giveProperties"`    // Properties Payer gives
	ReceiveProperties []Property `json:"receiveProperties"` // Properties Payer receives
	OfferMoney        float64    `json:"offerMoney"`        // Cash the bot is putting on the table
	RequestMoney      float64    `json:"requestMoney"`      // Cash the bot wants the opponent to pay
}

type EvaluateTradeResult struct {
	IsAccepted bool    `json:"isAccepted"`
	TradeScore float64 `json:"tradeScore"`
	Reason     string  `json:"reason"`
}

// --- Internal Struct for Bundle Tracking ---
type BundleCandidate struct {
	SetIndex int        // The index in the payerProps array
	Props    []Property // The actual properties to give
}

// --- Tuning Constants ---

const (
	// Power Scores (The "True" Strategic Value)
	ScoreMonopoly    = 7000.0 // WIN CONDITION: Massive value for a completed Monopoly
	ScorePreMonopoly = 1500.0 // HOLDING NUTS: Value of holding SetSize-1 (The "Blocker")
	ScoreBase        = 80.0   // ASSET: Base value of a standard property

	// Transaction Psychology
	FearFactor       = 2.5 // We punish opponent gains 2.5x harder than we value our gains
	LiquidityPremium = 1.5 // When desperate, cash is worth 1.5x more than strategic value
	AcceptanceBonus  = 1.1 // We pay 10% over fair value to ensure "Yes" from humans

	// Economic States
	PanicRatio = 0.15 // < 15% Starting Money = Panic Mode
)

// --- Helper Functions ---

func clamp(val, min, max int) int {
	if val < min {
		return min
	}
	if val > max {
		return max
	}
	return val
}

// getSetPower calculates the strategic strength of a set holding.
func getSetPower(count int, setSize int) float64 {
	if count == 0 {
		return 0
	}
	// 1. Monopoly (Instant Win potential)
	if count >= setSize {
		return ScoreMonopoly
	}
	// 2. Pre-Monopoly (The "Golden Ticket")
	if count == setSize-1 {
		return ScorePreMonopoly
	}
	// 3. Base Asset
	return ScoreBase * float64(count)
}

// simulateSetChange calculates the Net Score Change for a player given asset changes.
func simulateSetChange(
	setInfo SetDetails,
	currentHeld []Property,
	incoming []Property,
	outgoing []Property,
) float64 {
	setSize := setInfo.SetSize
	if setSize == 0 {
		return 0
	}

	currentCount := len(currentHeld)
	futureCount := clamp(currentCount-len(outgoing)+len(incoming), 0, setSize)

	scoreNow := getSetPower(currentCount, setSize)
	scoreFut := getSetPower(futureCount, setSize)

	return scoreFut - scoreNow
}

// ============================================================================
// 🧠 FUNCTION 1: BEST TRADE (The Offer Generator)
// ============================================================================

func BestTrade(
	botInventory []TradeInfo,
	opponentsInventories [][]TradeInfo,
	botMoney float64,
	opponentsMoney []float64,
	startMoney float64,
	lastRejectedTrade *TradeOffer,
	rejectionHistory []*TradeOffer, // <--- NEW PARAMETER
) *TradeOffer {

	if lastRejectedTrade == nil {
		return normalTradeStrategy(botInventory, opponentsInventories, botMoney, opponentsMoney, startMoney, rejectionHistory)
	}

	return escalationTradeStrategy(botInventory, opponentsInventories, botMoney, lastRejectedTrade, startMoney, rejectionHistory)
}

// ============================================================================
// STRATEGY 1: THE NORMAL TURN (1:1 Swaps, Cash Buyouts, Deadlock Breakers)
// ============================================================================
func normalTradeStrategy(
	botInventory []TradeInfo,
	opponentsInventories [][]TradeInfo,
	botMoney float64,
	opponentsMoney []float64,
	startMoney float64,
	rejectionHistory []*TradeOffer, // <--- NEW PARAMETER
) *TradeOffer {

	var bestTrade *TradeOffer
	highestNetGain := -0.1
	panicBuffer := startMoney * 0.15

	for oppIndex, oppInventory := range opponentsInventories {
		oppMoney := opponentsMoney[oppIndex]
		isOppBroke := oppMoney < panicBuffer

		for _, oppSetInfo := range oppInventory {
			for _, targetProp := range oppSetInfo.Set.Properties {

				botTargetMult := calculateStrategicMultiplier(getOwnedCountInSet(botInventory, oppSetInfo.Set.SetName), oppSetInfo.Set.SetSize)
				botTargetVal := targetProp.Price * botTargetMult

				oppTargetMult := calculateStrategicMultiplier(len(oppSetInfo.Set.Properties), oppSetInfo.Set.SetSize)
				oppTargetVal := targetProp.Price * oppTargetMult

				premium := 1.2
				if isOppBroke {
					premium = 1.05
				}

				// --- SCENARIO A: PURE CASH BUYOUT ---
				requiredCash := oppTargetVal * premium

				if requiredCash <= (botMoney * 0.50) {
					netGainCashOnly := botTargetVal - requiredCash
					if netGainCashOnly > highestNetGain {

						tentativeOffer := &TradeOffer{
							ReceiverIndex:     oppIndex,
							ReceiveProperties: []Property{targetProp},
							GiveProperties:    []Property{},
							OfferMoney:        math.Round(requiredCash),
							RequestMoney:      0,
						}

						// --- MEMORY CHECK ---
						if !isTradeRejectedBefore(tentativeOffer, rejectionHistory, oppMoney, panicBuffer) {
							highestNetGain = netGainCashOnly
							bestTrade = tentativeOffer
						}
					}
				}

				// --- SCENARIO B: 1-FOR-1 PROPERTY SWAP ---
				for _, botSetInfo := range botInventory {
					if botSetInfo.Set.SetName == oppSetInfo.Set.SetName {
						continue
					}

					for _, fodderProp := range botSetInfo.Set.Properties {
						botFodderMult := calculateStrategicMultiplier(len(botSetInfo.Set.Properties), botSetInfo.Set.SetSize)
						botFodderVal := fodderProp.Price * botFodderMult

						oppFodderMult := calculateStrategicMultiplier(getOwnedCountInSet(oppInventory, botSetInfo.Set.SetName), botSetInfo.Set.SetSize)
						oppFodderVal := fodderProp.Price * oppFodderMult

						if botFodderMult >= 2.0 {
							continue
						}
						if oppFodderMult >= 2.0 && botTargetMult < 2.0 {
							continue
						}

						oppNetSwapValue := oppFodderVal - oppTargetVal
						offerMoney := 0.0
						requestMoney := 0.0

						if oppNetSwapValue < 0 {
							offerMoney = math.Abs(oppNetSwapValue) * premium
						} else if oppNetSwapValue > 0 {
							requestMoney = oppNetSwapValue
						}

						if offerMoney > (botMoney*0.50) || requestMoney > oppMoney {
							continue
						}

						botNetGain := (botTargetVal + requestMoney) - (botFodderVal + offerMoney)

						if botNetGain < 10.0 {
							isMatchingSubtype := targetProp.Subtype == fodderProp.Subtype
							isCountBasedAsset := targetProp.Subtype == "port" || targetProp.Subtype == "company"
							if isMatchingSubtype && isCountBasedAsset {
								continue
							}
							if botTargetMult <= 1.0 && botFodderMult <= 1.0 {
								continue
							}
						}

						if botNetGain > highestNetGain {
							tentativeOffer := &TradeOffer{
								ReceiverIndex:     oppIndex,
								ReceiveProperties: []Property{targetProp},
								GiveProperties:    []Property{fodderProp},
								OfferMoney:        math.Round(offerMoney),
								RequestMoney:      math.Round(requestMoney),
							}

							// --- MEMORY CHECK ---
							if !isTradeRejectedBefore(tentativeOffer, rejectionHistory, oppMoney, panicBuffer) {
								highestNetGain = botNetGain
								bestTrade = tentativeOffer
							}
						}
					}
				}
			}
		}
	}
	return bestTrade
}

// ============================================================================
// STRATEGY 2: ESCALATION TURN (Analyze rejection and force a better deal)
// ============================================================================
func escalationTradeStrategy(
	botInventory []TradeInfo,
	opponentsInventories [][]TradeInfo,
	botMoney float64,
	rejectedTrade *TradeOffer,
	startMoney float64,
	rejectionHistory []*TradeOffer, // <--- NEW PARAMETER
) *TradeOffer {

	oppIndex := rejectedTrade.ReceiverIndex
	if oppIndex < 0 || oppIndex >= len(opponentsInventories) {
		return nil
	}
	oppInventory := opponentsInventories[oppIndex]

	previousOfferValue := rejectedTrade.OfferMoney
	for _, prop := range rejectedTrade.GiveProperties {
		previousOfferValue += prop.Price
	}
	previousOfferValue -= rejectedTrade.RequestMoney

	minimumValueToOffer := previousOfferValue * 1.20

	var desiredProps []Property
	oppTargetVal := 0.0
	botTargetVal := 0.0
	containsFinisher := false

	for _, oppSetInfo := range oppInventory {
		botOwnsInSet := getOwnedCountInSet(botInventory, oppSetInfo.Set.SetName)
		if botOwnsInSet > 0 {
			botMult := calculateStrategicMultiplier(botOwnsInSet, oppSetInfo.Set.SetSize)
			oppMult := calculateStrategicMultiplier(len(oppSetInfo.Set.Properties), oppSetInfo.Set.SetSize)

			if botMult >= 2.0 {
				containsFinisher = true
			}

			for _, prop := range oppSetInfo.Set.Properties {
				desiredProps = append(desiredProps, prop)
				botTargetVal += prop.Price * botMult
				oppTargetVal += prop.Price * oppMult
			}
		}
	}

	if len(desiredProps) == 0 {
		return nil
	}

	premium := 1.5
	maxSpendPercent := 0.60
	if containsFinisher {
		premium = 2.0
		maxSpendPercent = 0.85
	}

	requiredOfferValue := oppTargetVal * premium
	if minimumValueToOffer > requiredOfferValue {
		requiredOfferValue = minimumValueToOffer
	}
	if requiredOfferValue > (botTargetVal * 2.0) {
		return nil
	}

	var fodderProps []Property
	fodderValueGiven := 0.0

	for _, botSetInfo := range botInventory {
		botMult := calculateStrategicMultiplier(len(botSetInfo.Set.Properties), botSetInfo.Set.SetSize)
		oppMult := calculateStrategicMultiplier(getOwnedCountInSet(oppInventory, botSetInfo.Set.SetName), botSetInfo.Set.SetSize)

		if botMult == 1.0 && oppMult < 2.0 {
			for _, prop := range botSetInfo.Set.Properties {
				fodderProps = append(fodderProps, prop)
				fodderValueGiven += prop.Price * oppMult
				if fodderValueGiven >= requiredOfferValue {
					break
				}
			}
		}
		if fodderValueGiven >= requiredOfferValue {
			break
		}
	}

	offerMoney := 0.0
	valueDeficit := requiredOfferValue - fodderValueGiven
	if valueDeficit > 0 {
		offerMoney = valueDeficit
	}
	if offerMoney > (botMoney * maxSpendPercent) {
		return nil
	}

	tentativeOffer := &TradeOffer{
		ReceiverIndex:     oppIndex,
		ReceiveProperties: desiredProps,
		GiveProperties:    fodderProps,
		OfferMoney:        math.Round(offerMoney),
		RequestMoney:      0,
	}

	// --- MEMORY ESCALATION LOOP ---
	// Keep jacking up the cash until it's a "new" deal they haven't rejected yet
	panicBuffer := startMoney * 0.15
	for isTradeRejectedBefore(tentativeOffer, rejectionHistory, 0, panicBuffer) {
		tentativeOffer.OfferMoney += 20.0
		if tentativeOffer.OfferMoney > (botMoney * maxSpendPercent) {
			return nil
		}
	}

	return tentativeOffer
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

func calculateStrategicMultiplier(ownedInSet int, setSize int) float64 {
	if setSize <= 0 {
		return 1.0
	}
	if ownedInSet >= setSize-1 {
		return 2.5
	}
	if ownedInSet > 0 {
		return 1.5
	}
	return 1.0
}

func getOwnedCountInSet(inventory []TradeInfo, setName string) int {
	for _, info := range inventory {
		if info.Set.SetName == setName {
			return len(info.Set.Properties)
		}
	}
	return 0
}

type TradeResult struct {
	IsAccepted  bool        `json:"isAccepted"`
	Reason      string      `json:"reason"`
	Negotiation *TradeOffer `json:"negotiation"`
}

// EvaluateTrade determines if an incoming trade offer is mathematically beneficial to the bot.
// EvaluateTrade determines if an incoming trade is beneficial, or generates a counter-offer using properties and cash.
func EvaluateTrade(
	botInventory []TradeInfo,
	oppInventory []TradeInfo,
	botMoney float64,
	oppMoney float64,
	startMoney float64,
	offer TradeOffer,
	rejectionHistory []*TradeOffer, // <--- NEW PARAMETER
) TradeResult {

	if startMoney < 1 {
		startMoney = 1500
	}

	botReceivesCash := offer.OfferMoney
	botPaysCash := offer.RequestMoney
	botReceivesProps := offer.GiveProperties
	botGivesProps := offer.ReceiveProperties

	// --- 1. LIQUIDITY & DESPERATION CHECK ---
	panicBuffer := startMoney * 0.15
	isDesperate := botMoney < panicBuffer

	hasMonopolyToBuild := false
	for _, info := range botInventory {
		if len(info.Set.Properties) == info.Set.SetSize && info.Set.SetSize > 0 {
			if len(info.Set.Properties) > 0 && info.Set.Properties[0].Subtype == "city" {
				hasMonopolyToBuild = true
				break
			}
		}
	}

	// --- 2. CALCULATE BASE VALUES ---
	propValueGained := 0.0
	for _, prop := range botReceivesProps {
		botSetOwnCount := getOwnedCountInSet(botInventory, getSetNameFromInventories(oppInventory, prop.Position))
		setSize := getSetSizeFromInventories(oppInventory, prop.Position)
		propValueGained += prop.Price * calculateStrategicMultiplier(botSetOwnCount, setSize)
	}

	propValueLost := 0.0
	givesOpponentMonopoly := false
	breaksBotMonopoly := false

	for _, prop := range botGivesProps {
		botSetName := getSetNameFromInventories(botInventory, prop.Position)
		botSetOwnCount := getOwnedCountInSet(botInventory, botSetName)
		setSize := getSetSizeFromInventories(botInventory, prop.Position)

		if botSetOwnCount >= setSize && setSize > 0 {
			breaksBotMonopoly = true
		}

		oppSetOwnCount := getOwnedCountInSet(oppInventory, botSetName)
		oppMultiplier := calculateStrategicMultiplier(oppSetOwnCount, setSize)
		if oppSetOwnCount == setSize-1 && setSize > 0 {
			givesOpponentMonopoly = true
		}

		propValueLost += prop.Price * oppMultiplier
	}

	// --- 3. DETERMINE REQUIRED PREMIUM ---
	premium := 1.10
	if isDesperate {
		premium = 0.95
	}

	if givesOpponentMonopoly {
		if isDesperate {
			if hasMonopolyToBuild {
				premium = math.Max(premium, 1.15)
			} else {
				premium = math.Max(premium, 1.40)
			}
		} else {
			premium = math.Max(premium, 2.0)
		}
	}

	if breaksBotMonopoly {
		if isDesperate {
			premium = math.Max(premium, 2.0)
		} else {
			premium = math.Max(premium, 3.0)
		}
	}

	requiredValueFromTrade := propValueLost * premium
	cashMultiplier := 1.0
	if isDesperate {
		cashMultiplier = 1.3
	}

	currentValueFromTrade := propValueGained + (botReceivesCash * cashMultiplier) - botPaysCash

	// --- 4. THE ACCEPTANCE VERDICT ---
	if currentValueFromTrade >= requiredValueFromTrade {
		if (botMoney+botReceivesCash-botPaysCash) >= panicBuffer || isDesperate {
			if botPaysCash <= botMoney {
				return TradeResult{IsAccepted: true, Reason: "This trade is mathematically advantageous.", Negotiation: nil}
			}
		}
	}

	// --- 5. THE PROPERTY HAGGLER ---
	valueDeficit := requiredValueFromTrade - currentValueFromTrade

	counterReceiveProps := append([]Property{}, botReceivesProps...)
	counterGiveProps := append([]Property{}, botGivesProps...)

	if valueDeficit > 0 {
		for _, oppSetInfo := range oppInventory {
			botMult := calculateStrategicMultiplier(getOwnedCountInSet(botInventory, oppSetInfo.Set.SetName), oppSetInfo.Set.SetSize)
			oppMult := calculateStrategicMultiplier(len(oppSetInfo.Set.Properties), oppSetInfo.Set.SetSize)

			if oppMult >= 2.0 {
				continue
			}

			for _, prop := range oppSetInfo.Set.Properties {
				alreadyOffered := false
				for _, p := range counterReceiveProps {
					if p.Position == prop.Position {
						alreadyOffered = true
						break
					}
				}
				if alreadyOffered {
					continue
				}

				propValueToBot := prop.Price * botMult
				counterReceiveProps = append(counterReceiveProps, prop)
				valueDeficit -= propValueToBot

				if valueDeficit <= 0 {
					break
				}
			}
			if valueDeficit <= 0 {
				break
			}
		}
	}

	// --- 6. BALANCE THE REST WITH CASH ---
	counterRequestMoney := offer.OfferMoney
	counterOfferMoney := offer.RequestMoney

	if valueDeficit > 0 {
		counterRequestMoney += valueDeficit / cashMultiplier
	} else if valueDeficit < 0 {
		counterOfferMoney += math.Abs(valueDeficit)
	}

	netCash := counterRequestMoney - counterOfferMoney
	finalOfferMoney := 0.0
	finalRequestMoney := 0.0

	if netCash > 0 {
		finalRequestMoney = math.Round(netCash)
	} else {
		finalOfferMoney = math.Round(math.Abs(netCash))
	}

	// Sanity Checks
	if finalRequestMoney > oppMoney {
		return TradeResult{IsAccepted: false, Reason: "You lowballed me, and you don't have enough cash or loose properties to afford my counter-offer.", Negotiation: nil}
	}
	if finalOfferMoney > (botMoney * 0.60) {
		return TradeResult{IsAccepted: false, Reason: "I can't afford to counter this deal safely.", Negotiation: nil}
	}
	if finalOfferMoney == offer.RequestMoney && finalRequestMoney == offer.OfferMoney && len(counterReceiveProps) == len(offer.GiveProperties) {
		return TradeResult{IsAccepted: false, Reason: "The numbers don't add up.", Negotiation: nil}
	}

	counter := &TradeOffer{
		ReceiverIndex:     -1,
		ReceiveProperties: counterReceiveProps,
		GiveProperties:    counterGiveProps,
		OfferMoney:        finalOfferMoney,
		RequestMoney:      finalRequestMoney,
	}

	// --- 7. THE MEMORY CHECK ---
	if isTradeRejectedBefore(counter, rejectionHistory, oppMoney, panicBuffer) {
		return TradeResult{
			IsAccepted:  false,
			Reason:      "Your offer is too low, and you already rejected my previous terms for these properties. Deal is off.",
			Negotiation: nil,
		}
	}

	return TradeResult{
		IsAccepted:  false,
		Reason:      "Your offer was too low. I have adjusted the properties and cash to make it fair.",
		Negotiation: counter,
	}
}

// --- Additional Helper Functions needed for evaluation ---

func getSetNameFromInventories(inventory []TradeInfo, position int) string {
	for _, info := range inventory {
		for _, p := range info.Set.Properties {
			if p.Position == position {
				return info.Set.SetName
			}
		}
	}
	return ""
}

func getSetSizeFromInventories(inventory []TradeInfo, position int) int {
	for _, info := range inventory {
		for _, p := range info.Set.Properties {
			if p.Position == position {
				return info.Set.SetSize
			}
		}
	}
	return 0
}

// TradeContextAsset holds the necessary data to evaluate trade urgency.
type TradeContextAsset struct {
	Position   int     `json:"position"`
	SetName    string  `json:"setName"`
	Price      float64 `json:"price"`
	SetSize    int     `json:"setSize"`    // Total number of properties in this color group
	OwnedInSet int     `json:"ownedInSet"` // How many of this group the player currently owns
}

// ShouldTrade determines if the bot should actively seek out a trade this turn.
func ShouldTrade(
	botMoney float64,
	botProps []TradeContextAsset,
	opponentsMoney []float64,
	opponentsProps [][]TradeContextAsset,
	startMoney float64,
) bool {

	if startMoney < 1 {
		startMoney = 1500
	}

	panicBuffer := startMoney * 0.15
	richBuffer := startMoney * 0.40
	spreeBuffer := startMoney * 0.60

	// Track what the bot owns AND how many it owns to detect true deadlocks
	botSets := make(map[string]bool)
	botSetCounts := make(map[string]int)
	for _, p := range botProps {
		if p.SetName != "" {
			botSets[p.SetName] = true
			botSetCounts[p.SetName] = p.OwnedInSet
		}
	}

	// TRIGGER 1: FIRE SALE
	if botMoney < panicBuffer && len(botProps) > 0 {
		return true
	}

	// TRIGGER 2: SHOPPING SPREE
	if botMoney > spreeBuffer {
		for _, oppInv := range opponentsProps {
			if len(oppInv) > 0 {
				return true
			}
		}
	}

	for i, oppMoney := range opponentsMoney {
		oppInv := opponentsProps[i]
		if len(oppInv) == 0 {
			continue
		}

		// TRIGGER 3: VULTURE
		if botMoney > richBuffer && oppMoney < panicBuffer {
			return true
		}

		// TRIGGER 4: TRUE DEADLOCK BREAKER
		for _, p := range oppInv {
			if botSets[p.SetName] && p.SetSize > 1 {
				botOwned := botSetCounts[p.SetName]
				oppOwned := p.OwnedInSet

				// Only trigger if someone is actively blocked from a monopoly
				// (e.g., Bot has 2/3, Opp has 1/3)
				if botOwned >= p.SetSize-1 || oppOwned >= p.SetSize-1 {
					return true
				}
			}
		}
	}

	return false
}

// isTradeRejectedBefore checks if a functionally identical (or worse) trade was already rejected.
func isTradeRejectedBefore(offer *TradeOffer, history []*TradeOffer, oppMoney float64, panicBuffer float64) bool {
	// --- CONTEXTUAL OVERRIDE ---
	// If the opponent is now desperate, ignore history. They might accept the lowball now!
	if oppMoney < panicBuffer {
		return false
	}

	offerNetCash := offer.OfferMoney - offer.RequestMoney

	for _, hist := range history {
		if hist == nil {
			continue
		}

		// Check if the exact same properties are on the table
		if !arePropertyListsEqual(offer.GiveProperties, hist.GiveProperties) {
			continue
		}
		if !arePropertyListsEqual(offer.ReceiveProperties, hist.ReceiveProperties) {
			continue
		}

		// Properties match perfectly. Are we offering them the same or worse cash?
		histNetCash := hist.OfferMoney - hist.RequestMoney
		if offerNetCash <= histNetCash {
			return true // We've tried this exact deal (or a better one) and they said no.
		}
	}
	return false
}

func arePropertyListsEqual(listA, listB []Property) bool {
	if len(listA) != len(listB) {
		return false
	}
	for _, pA := range listA {
		found := false
		for _, pB := range listB {
			if pA.Position == pB.Position {
				found = true
				break
			}
		}
		if !found {
			return false
		}
	}
	return true
}
