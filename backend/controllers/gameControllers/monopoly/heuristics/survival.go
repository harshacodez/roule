package heuristics

import (
	"sort"
)

// --- Structs ---

type PropertyStatus struct {
	Position int `json:"position"`
	Level    int `json:"level"` // -1: Mortgaged, 0: Base, 1-4: Houses, 5: Hotel
}

type DemolishInstruction struct {
	Position int `json:"position"`
	NewLevel int `json:"level"`
}

type SellResult struct {
	MortgagePositions    []int                 `json:"mortgagePositions"`
	DemolishInstructions []DemolishInstruction `json:"demolishInstructions"`
	CashRaised           float64               `json:"cashRaised"`
	IsSolvent            bool                  `json:"isSolvent"`
	ShouldBankrupt       bool                  `json:"shouldBankrupt"` // <--- NEW: Tells the engine to give up
}

type PropertyStaticInfo struct {
	Position    int     `json:"position"`
	Price       float64 `json:"price"`
	SetID       int     `json:"setId"`
	IsStrategic bool    `json:"isStrategic"`
}

// SurvivalSell calculates the optimal way to raise cash.
// Priority: 1. Mortgage Junk -> 2. Sell Houses -> 3. Mortgage Core
func SurvivalSell(
	targetAmount float64, // Debt to pay
	playerMoney float64, // Current Cash
	ownedProps []PropertyStaticInfo,
	statusMap map[int]int, // Key: Position -> Value: Level
	theme string,
	calculateBuildPrice func(int, string) float64,
	mortgageable bool, // <--- NEW: Toggle for mortgaging rules
) SellResult {

	deficit := targetAmount - playerMoney
	if deficit <= 0 {
		return SellResult{IsSolvent: true, ShouldBankrupt: false}
	}

	currentRaised := 0.0
	mortgageList := []int{}

	// Internal state tracker (Overlay on top of statusMap)
	stateMap := make(map[int]int)

	// Helper to get live level
	getLevel := func(pos int) int {
		if val, ok := stateMap[pos]; ok {
			return val
		}
		return statusMap[pos]
	}

	// ========================================================================
	// --- PHASE 1: JUNK MORTGAGE (Level 0, Non-Strategic) ---
	// ========================================================================
	if mortgageable {
		junkCandidates := []PropertyStaticInfo{}
		for _, p := range ownedProps {
			lvl := getLevel(p.Position)
			// Must be Level 0 (no houses) and not strategic
			if lvl == 0 && !p.IsStrategic {
				junkCandidates = append(junkCandidates, p)
			}
		}

		// Sort: Lowest Price First (Don't over-mortgage)
		sort.Slice(junkCandidates, func(i, j int) bool {
			return junkCandidates[i].Price < junkCandidates[j].Price
		})

		for _, p := range junkCandidates {
			if currentRaised >= deficit {
				break
			}

			val := p.Price * 0.5
			currentRaised += val
			mortgageList = append(mortgageList, p.Position)
			stateMap[p.Position] = -1 // Mark as mortgaged
		}
	}

	// ========================================================================
	// --- PHASE 2: BALANCED DEMOLITION (Selling Houses) ---
	// ========================================================================
	if currentRaised < deficit {
		// Group properties by SetID
		sets := make(map[int][]PropertyStaticInfo)
		for _, p := range ownedProps {
			sets[p.SetID] = append(sets[p.SetID], p)
		}

		// Identify sets that have houses (Level > 0)
		activeSetIDs := []int{}
		for id, props := range sets {
			hasHouses := false
			for _, p := range props {
				if getLevel(p.Position) > 0 {
					hasHouses = true
					break
				}
			}
			if hasHouses {
				activeSetIDs = append(activeSetIDs, id)
			}
		}

		// Sort Sets by Build Cost (Ascending) -> Sell cheapest houses first
		sort.Slice(activeSetIDs, func(i, j int) bool {
			if len(sets[activeSetIDs[i]]) == 0 || len(sets[activeSetIDs[j]]) == 0 {
				return false
			}
			costI := calculateBuildPrice(sets[activeSetIDs[i]][0].Position, theme)
			costJ := calculateBuildPrice(sets[activeSetIDs[j]][0].Position, theme)
			return costI < costJ
		})

		// Iterate through sets (Cheapest -> Expensive)
		for _, setID := range activeSetIDs {
			props := sets[setID]

			// Keep selling from THIS set until it's empty or we are solvent
			for currentRaised < deficit {
				// Find property with MAX level in this set (Even Build Rule)
				maxLvl := -99
				var targetProp *PropertyStaticInfo

				// Scan for max level
				hasAnyHouses := false
				for i := range props {
					lvl := getLevel(props[i].Position)
					if lvl > 0 {
						hasAnyHouses = true
						if lvl > maxLvl {
							maxLvl = lvl
							targetProp = &props[i]
						}
					}
				}

				if !hasAnyHouses {
					break
				}
				if targetProp == nil {
					break
				}

				// Sell one house/hotel level from the target
				buildCost := calculateBuildPrice(targetProp.Position, theme)
				sellVal := buildCost * 0.5
				currentRaised += sellVal

				newLevel := maxLvl - 1
				stateMap[targetProp.Position] = newLevel
			}

			if currentRaised >= deficit {
				break
			}
		}
	}

	// ========================================================================
	// --- PHASE 3: CORE MORTGAGE (Strategic Assets) ---
	// ========================================================================
	if mortgageable && currentRaised < deficit {
		strategicCandidates := []PropertyStaticInfo{}

		for _, p := range ownedProps {
			lvl := getLevel(p.Position)
			// Must be Level 0 (houses gone) and Strategic
			if lvl == 0 && p.IsStrategic {
				strategicCandidates = append(strategicCandidates, p)
			}
		}

		// Sort: Lowest Price First (Keep expensive monopolies alive longest)
		sort.Slice(strategicCandidates, func(i, j int) bool {
			return strategicCandidates[i].Price < strategicCandidates[j].Price
		})

		for _, p := range strategicCandidates {
			if currentRaised >= deficit {
				break
			}

			val := p.Price * 0.5
			currentRaised += val
			mortgageList = append(mortgageList, p.Position)
			stateMap[p.Position] = -1
		}
	}

	// ========================================================================
	// --- 4. FORMAT OUTPUT ---
	// ========================================================================

	demolishList := []DemolishInstruction{}

	// Convert stateMap to instructions (Only levels 0-5)
	for pos, newLvl := range stateMap {
		if newLvl >= 0 {
			demolishList = append(demolishList, DemolishInstruction{
				Position: pos,
				NewLevel: newLvl,
			})
		}
	}

	// Sort output by Position for deterministic UI updates
	sort.Slice(demolishList, func(i, j int) bool {
		return demolishList[i].Position < demolishList[j].Position
	})

	// Sort mortgage list too
	sort.Ints(mortgageList)

	isSolvent := (currentRaised + playerMoney) >= targetAmount

	return SellResult{
		MortgagePositions:    mortgageList,
		DemolishInstructions: demolishList,
		CashRaised:           currentRaised,
		IsSolvent:            isSolvent,
		ShouldBankrupt:       !isSolvent, // <--- If they aren't solvent after liquidating everything, game over.
	}
}
