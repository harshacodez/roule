package monopoly

import (
	"math"
	"roule/data"
	pb "roule/proto"

	"github.com/thoas/go-funk"
)

// CalculateUpgradePrice calculates upgrade/house building price based on highest property price
// in the same country/color group.
//
// All properties in same country have the same upgrade cost.
// Prices are in multiples of 25 (until $100) or 50 (above $100).
func CalculateUpgradePrice(highestPrice float64) int {
	hPrice := math.Max(0, math.Round(highestPrice))

	if hPrice < 70 {
		return 25
	}
	if hPrice < 120 {
		return 50
	}
	if hPrice <= 200 {
		return 100
	}
	if hPrice <= 300 {
		return 150
	}
	if hPrice <= 400 {
		return 200
	}
	if hPrice <= 500 {
		return 250
	}
	if hPrice <= 600 {
		return 300
	}

	// Above $600: increase by $50 per $100 bracket
	bracket := math.Floor((hPrice - 600) / 100)
	return 300 + int(bracket+1)*50
}

// CalculateRent calculates rent using a precise tier system with 4 reference cards.
// Extended to handle higher prices beyond $400.
// Rents are rounded to nearest 10.
//
// level: 0 = base, 1-4 = houses, 5 = hotel
func CalculateRent(price float64, level int) int {
	price = math.Max(0, math.Round(price))
	// Clamp level between 0 and 5
	if level < 0 {
		level = 0
	} else if level > 5 {
		level = 5
	}

	// internal struct to hold reference data
	type refCard struct {
		price float64
		rents []float64
	}

	// Four reference cards with exact rents
	refs := []refCard{
		{price: 120, rents: []float64{8, 45, 120, 350, 500, 650}},
		{price: 180, rents: []float64{14, 70, 200, 550, 750, 950}},
		{price: 350, rents: []float64{35, 175, 500, 1100, 1300, 1500}},
		{price: 400, rents: []float64{50, 200, 600, 1400, 1700, 2000}},
	}

	var rentRaw float64

	if price <= 120 {
		// Scale proportionally below $120
		rentRaw = (refs[0].rents[level] * price) / 120
	} else if price <= 180 {
		// Interpolate between $120 and $180
		t := (price - 120) / (180 - 120)
		rentRaw = refs[0].rents[level]*(1-t) + refs[1].rents[level]*t
	} else if price <= 350 {
		// Interpolate between $180 and $350
		t := (price - 180) / (350 - 180)
		rentRaw = refs[1].rents[level]*(1-t) + refs[2].rents[level]*t
	} else if price <= 400 {
		// Interpolate between $350 and $400
		t := (price - 350) / (400 - 350)
		rentRaw = refs[2].rents[level]*(1-t) + refs[3].rents[level]*t
	} else {
		// Above $400: controlled growth based on price tiers
		baseRent400 := refs[3].rents[level]

		if price <= 500 {
			// $400-$500: moderate increase (25% max)
			growth := ((price - 400) / 100) * 0.25
			rentRaw = baseRent400 * (1 + growth)
		} else if price <= 600 {
			// $500-$600: slower growth
			base500 := baseRent400 * 1.25
			growth := ((price - 500) / 100) * 0.15
			rentRaw = base500 * (1 + growth)
		} else {
			// Above $600: very conservative growth
			base600 := baseRent400 * 1.25 * 1.15
			extraBrackets := math.Floor((price - 600) / 100)
			rentRaw = base600 * (1 + extraBrackets*0.1)
		}
	}

	// Round to nearest 10, minimum $10 for properties > $0
	rounded := math.Round(rentRaw/10) * 10

	if price > 0 {
		return int(math.Max(10, rounded))
	}
	return 0
}

func CalculatePropertyRent(diceTotal int, propertyOwner string, currentPlayer string, theme string, players []*pb.Player, position int) int {
	var rentCost int

	var ownerProps []int32

	for _, player := range players {
		if player.Uid == propertyOwner {
			ownerProps = append(ownerProps, player.Owns...)
		}
	}

	propertySubtype := data.EffectiveSubtype(data.GetCardDetails(position, theme))

	if propertySubtype == "port" {
		portPositions := data.GetPositionsBySubtype("port", theme)
		noOfPorts := 0

		for _, portPos := range portPositions {
			if funk.Contains(ownerProps, int32(portPos)) {
				noOfPorts++
			}
		}

		switch noOfPorts {
		case 1:
			rentCost = 25
		case 2:
			rentCost = 50
		case 3:
			rentCost = 100
		case 4:
			rentCost = 200
		}
	}

	if propertySubtype == "company" {
		companyPositions := data.GetPositionsBySubtype("company", theme)
		noOfCompanies := 0

		for _, companyPos := range companyPositions {
			if funk.Contains(ownerProps, int32(companyPos)) {
				noOfCompanies++
			}
		}

		switch noOfCompanies {
		case 1:
			rentCost = 4 * diceTotal
		case 2:
			rentCost = 10 * diceTotal
		}
	}

	return rentCost
}
