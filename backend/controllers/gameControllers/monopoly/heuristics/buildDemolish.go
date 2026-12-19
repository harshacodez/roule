package heuristics

import (
	"math"
)

// --- Structs for Input/Output ---

type PropertyData struct {
	Position     int     `json:"position"`
	CurrentLevel int     `json:"currentLevel"` // 0: Base, 1-4: Houses, 5: Hotel
	Price        float64 `json:"price"`        // Base card price
}

type SetData struct {
	Name       string         `json:"name"`
	BuildPrice float64        `json:"buildPrice"`
	Properties []PropertyData `json:"property"`
}

type PropertyUpdate struct {
	Position int `json:"position"`
	Level    int `json:"level"`
}

// BuildResult holds the final instructions for the UI
type BuildResult struct {
	Updates    []PropertyUpdate `json:"updates"`
	MoneyDelta float64          `json:"moneyDelta"` // Negative = Money Spent. Positive = Money Raised.
}

// --- Main Function ---

// ShouldBuildOrDemolish calculates the optimal distribution of houses/hotels.
func ShouldBuildOrDemolish(
	sets []SetData,
	startMoney float64,
	currentMoney float64,
	numSets int,
	propertiesOwned int,
	evenBuild bool, // TRUE = strict Monopoly rules. FALSE = pure ROI Min-Maxing.
	calculateRent func(price float64, level int) float64, // The injected rent calculator
) BuildResult {

	initialMoney := currentMoney // Track this to calculate the final delta

	// 1. SETUP STATE TRACKING
	stateMap := make(map[int]int)        // position -> live level
	originalMap := make(map[int]int)     // position -> starting level
	prices := make(map[int]float64)      // position -> property price
	buildPrices := make(map[int]float64) // position -> build cost
	setGroupings := make(map[int][]int)  // setIndex -> list of positions

	for i, s := range sets {
		for _, p := range s.Properties {
			stateMap[p.Position] = p.CurrentLevel
			originalMap[p.Position] = p.CurrentLevel
			prices[p.Position] = p.Price
			buildPrices[p.Position] = s.BuildPrice
			setGroupings[i] = append(setGroupings[i], p.Position)
		}
	}

	// 2. DEFINE ECONOMIC ZONES (Inflation Scaling)
	if startMoney < 1 {
		startMoney = 1500
	}

	// Safety Buffer: We refuse to build if it drops our cash below this.
	// Panic Buffer: We MUST demolish if our cash drops below this.
	bufferPercent := 0.15
	if numSets >= 2 || propertiesOwned > 6 {
		bufferPercent = 0.25 // Mid game
	}
	if numSets >= 3 || propertiesOwned > 10 {
		bufferPercent = 0.40 // Late game (Hotels are out, need deep pockets)
	}

	safetyBuffer := startMoney * bufferPercent
	panicBuffer := safetyBuffer * 0.5 // Desperation line

	// --- PHASE 1: DEMOLITION (Survival Mode) ---
	// If we are extremely poor, we must liquidate houses to stay afloat.
	for currentMoney < panicBuffer {

		bestPosToDemolish := -1
		lowestPain := math.MaxFloat64 // We want to minimize pain

		// Look across all sets for the best house to sell
		for _, positions := range setGroupings {
			var candidates []int

			if evenBuild {
				// Must sell from the HIGHEST level in the set to maintain balance
				maxLvl := -1
				for _, pos := range positions {
					if stateMap[pos] > maxLvl {
						maxLvl = stateMap[pos]
					}
				}
				if maxLvl > 0 {
					for _, pos := range positions {
						if stateMap[pos] == maxLvl {
							candidates = append(candidates, pos)
						}
					}
				}
			} else {
				// Can sell ANY house from ANY property
				for _, pos := range positions {
					if stateMap[pos] > 0 {
						candidates = append(candidates, pos)
					}
				}
			}

			// Evaluate the "Pain" of selling each candidate
			for _, pos := range candidates {
				lvl := stateMap[pos]
				cashGained := buildPrices[pos] * 0.5

				rentBefore := calculateRent(prices[pos], lvl)
				rentAfter := calculateRent(prices[pos], lvl-1)
				rentLost := rentBefore - rentAfter

				// Pain = (Rent Lost) / (Cash Gained)
				pain := rentLost / cashGained

				if pain < lowestPain {
					lowestPain = pain
					bestPosToDemolish = pos
				} else if pain == lowestPain && bestPosToDemolish != -1 {
					// Tie-breaker: Sell the one with the LOWEST base price first
					if prices[pos] < prices[bestPosToDemolish] {
						bestPosToDemolish = pos
					}
				}
			}
		}

		if bestPosToDemolish == -1 {
			break // No more houses to sell anywhere
		}

		// Execute Demolition
		currentMoney += (buildPrices[bestPosToDemolish] * 0.5)
		stateMap[bestPosToDemolish]--
	}

	// --- PHASE 2: CONSTRUCTION (ROI Maximization) ---
	// If we have excess cash above our safety buffer, we invest it where ROI is highest.
	for currentMoney > safetyBuffer {

		bestPosToBuild := -1
		highestROI := -1.0 // We want to maximize ROI
		var costToBuild float64

		// Look across all sets for the best house to build
		for _, positions := range setGroupings {
			var candidates []int

			if evenBuild {
				// Must build on the LOWEST level in the set to maintain balance
				minLvl := 99
				for _, pos := range positions {
					if stateMap[pos] < minLvl {
						minLvl = stateMap[pos]
					}
				}
				if minLvl < 5 { // 5 is Hotel max
					for _, pos := range positions {
						if stateMap[pos] == minLvl {
							candidates = append(candidates, pos)
						}
					}
				}
			} else {
				// Can build on ANY property that isn't a Hotel yet
				for _, pos := range positions {
					if stateMap[pos] < 5 {
						candidates = append(candidates, pos)
					}
				}
			}

			// Evaluate the ROI of building on each candidate
			for _, pos := range candidates {
				buildCost := buildPrices[pos]

				// Can we afford it without breaking the safety buffer?
				if (currentMoney - buildCost) >= safetyBuffer {

					lvl := stateMap[pos]
					rentBefore := calculateRent(prices[pos], lvl)
					rentAfter := calculateRent(prices[pos], lvl+1)
					rentGained := rentAfter - rentBefore

					// ROI = (Rent Gained) / (Build Cost)
					roi := rentGained / buildCost

					if roi > highestROI {
						highestROI = roi
						bestPosToBuild = pos
						costToBuild = buildCost
					} else if roi == highestROI && bestPosToBuild != -1 {
						// Tie-breaker: Build on the HIGHEST base price property first
						if prices[pos] > prices[bestPosToBuild] {
							bestPosToBuild = pos
							costToBuild = buildCost
						}
					}
				}
			}
		}

		if bestPosToBuild == -1 {
			break // Cannot afford any more legal upgrades, or everything is maxed out
		}

		// Execute Construction
		currentMoney -= costToBuild
		stateMap[bestPosToBuild]++
	}

	// --- 3. FORMAT OUTPUT ---

	updates := []PropertyUpdate{}

	// Only return properties whose levels ACTUALLY changed
	for pos, liveLevel := range stateMap {
		if liveLevel != originalMap[pos] {
			updates = append(updates, PropertyUpdate{
				Position: pos,
				Level:    liveLevel,
			})
		}
	}

	// Calculate the net cash difference
	moneyDelta := currentMoney - initialMoney

	return BuildResult{
		Updates:    updates,
		MoneyDelta: moneyDelta,
	}
}
