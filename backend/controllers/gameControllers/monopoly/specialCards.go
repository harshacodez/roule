package monopoly

import (
	"math/rand"
	"roule/data"
	pb "roule/proto"
	"strings"

	"github.com/thoas/go-funk"
)

type Handling struct {
	HandlingNumber int
	Collection     bool
	Money          int
	Position       int
}

type ImpCard struct {
	Title       string
	Description string
	Handling    Handling
	Id          string
}

type ImpCardGetter struct {
	Theme    string
	ImpCards []ImpCard
}

/*
--------------------------------------------------
Treasure Cards (Community Chest)
--------------------------------------------------
*/

/*
HANDLING TYPES:
1 => Move players to a specific position
2 => Pay/Collect from every player
3 => Pardon Card
4 => Pay/Receive money for something

*/

var treasureCards = ImpCardGetter{
	Theme: "default",
	ImpCards: []ImpCard{
		{
			Title:       "Inheritance",
			Description: "You inherit $100",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          100,
			},
			Id: "default-t1",
		},
		{
			Title:       "Income Tax Refund",
			Description: "You get a $20 income tax refund",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          20,
			},
			Id: "default-t2",
		},
		{
			Title:       "Life Insurance",
			Description: "Life Insurance matures, collect $100",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          100,
			},
			Id: "default-t3",
		},
		{
			Title:       "Doctor's Fee",
			Description: "Doctor's fee, pay $50",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          -50,
			},
			Id: "default-t4",
		},
		{
			Title:       "House Repair",
			Description: "Pay $40 per house and $115 per hotel you own",
			Handling: Handling{
				HandlingNumber: 4,
			},
			Id: "default-t5",
		},
		{
			Title:       "Lottery",
			Description: "You win the lottery, collect $100",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          100,
			},
			Id: "default-t6",
		},
		{
			Title:       "Birthday",
			Description: "It's your birthday, collect $10 from each player",
			Handling: Handling{
				HandlingNumber: 2,
				Money:          10,
			},
			Id: "default-t7",
		},
		{
			Title:       "School Fee",
			Description: "School fee, pay $50",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          -50,
			},
			Id: "default-t8",
		},
	},
}

// Ancient theme variants — same mechanics as default, with ancient-flavored text.
var ancientTreasureCards = ImpCardGetter{
	Theme: "ancient",
	ImpCards: []ImpCard{
		{
			Title:       "Royal Inheritance",
			Description: "An old decree is uncovered. Receive 100 from the royal treasury.",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          100,
			},
			Id: "ancient-t1",
		},
		{
			Title:       "Tribute Refund",
			Description: "The scribes discover you overpaid your tribute. Receive 20 back.",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          20,
			},
			Id: "ancient-t2",
		},
		{
			Title:       "Ancestor Blessing",
			Description: "Offerings in your name bring favor. Collect 100 in gifts.",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          100,
			},
			Id: "ancient-t3",
		},
		{
			Title:       "Physician’s Visit",
			Description: "You summon the royal physician. Pay a fee of 50.",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          -50,
			},
			Id: "ancient-t4",
		},
		{
			Title:       "Restoration of Estates",
			Description: "Restore your villas and insulae. Pay 40 per house and 115 per palace you own.",
			Handling: Handling{
				HandlingNumber: 4,
			},
			Id: "ancient-t5",
		},
		{
			Title:       "Festival of Fortune",
			Description: "The city festival favors you. Collect 100 in gifts and offerings.",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          100,
			},
			Id: "ancient-t6",
		},
		{
			Title:       "Name Day Celebration",
			Description: "On your name day, each noble sends 10 in tribute.",
			Handling: Handling{
				HandlingNumber: 2,
				Money:          10,
			},
			Id: "ancient-t7",
		},
		{
			Title:       "Academy Tuition",
			Description: "You sponsor scholars at the academy. Pay 50 in silver.",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          -50,
			},
			Id: "ancient-t8",
		},
	},
}

/*
--------------------------------------------------
Surprise Cards (Chance)
--------------------------------------------------
*/

var surpriseCards = ImpCardGetter{
	Theme: "default",
	ImpCards: []ImpCard{
		{
			Title:       "Advance to GO",
			Description: "Advance to GO, collect $200",
			Handling: Handling{
				HandlingNumber: 1,
				Money:          200,
			},
			Id: "default-s1",
		},
		{
			Title:       "Go to Jail",
			Description: "Go directly to Jail. Do not pass GO, do not collect $200",
			Handling: Handling{
				HandlingNumber: 1,
				Money:          200,
			},
			Id: "default-s2",
		},
		{
			Title:       "Release Card",
			Description: "This card may be kept until needed",
			Handling: Handling{
				HandlingNumber: 3,
			},
			Id: "default-s3",
		},
		{
			Title:       "Dividend",
			Description: "Bank pays you a dividend of $50",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          50,
			},
			Id: "default-s4",
		},
		{
			Title:       "Speeding Fine",
			Description: "Speeding fine, pay $15",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          -15,
			},
			Id: "default-s5",
		},
		{
			Title:       "Go Back 3 Spaces",
			Description: "Move back three spaces",
			Handling: Handling{
				HandlingNumber: 1,
				Position:       -3,
			},
			Id: "default-s6",
		},
		{
			Title:       "Advance to Random City",
			Description: "Advance token to a random city",
			Handling: Handling{
				HandlingNumber: 1,
			},
			Id: "default-s7",
		},
	},
}

// Ancient theme variants — same mechanics as default, but with ancient flavor text.
var ancientSurpriseCards = ImpCardGetter{
	Theme: "ancient",
	ImpCards: []ImpCard{
		{
			Title:       "Procession to GO",
			Description: "Join the imperial procession to GO and receive 200 talents of tribute.",
			Handling: Handling{
				HandlingNumber: 1,
				Money:          200,
			},
			Id: "ancient-s1",
		},
		{
			Title:       "Cast into the Jail",
			Description: "The council decrees your arrest. Go directly to Jail; do not pass GO, do not collect 200.",
			Handling: Handling{
				HandlingNumber: 1,
				Money:          200,
			},
			Id: "ancient-s2",
		},
		{
			Title:       "Royal Pardon",
			Description: "An imperial seal grants you a single royal pardon from Jail. Keep this until needed.",
			Handling: Handling{
				HandlingNumber: 3,
			},
			Id: "ancient-s3",
		},
		{
			Title:       "Temple Dividend",
			Description: "The temple priests share surplus offerings. Collect 50 from the treasury.",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          50,
			},
			Id: "ancient-s4",
		},
		{
			Title:       "Chariot Speeding Fine",
			Description: "Your chariot raced too swiftly through the market. Pay a fine of 15.",
			Handling: Handling{
				HandlingNumber: 4,
				Money:          -15,
			},
			Id: "ancient-s5",
		},
		{
			Title:       "Consult the Oracles (Go Back 3 Spaces)",
			Description: "The omens are unclear. Retrace your steps and go back three spaces.",
			Handling: Handling{
				HandlingNumber: 1,
				Position:       -3,
			},
			Id: "ancient-s6",
		},
		{
			Title:       "Advance to Random City",
			Description: "Winds and caravans alter their course. Advance your token to a random city.",
			Handling: Handling{
				HandlingNumber: 1,
			},
			Id: "ancient-s7",
		},
	},
}

/*
--------------------------------------------------
European theme (continental travel flavor)
--------------------------------------------------
*/

var europeanTreasureCards = ImpCardGetter{
	Theme: "european",
	ImpCards: []ImpCard{
		{Title: "European Inheritance", Description: "A distant relative leaves you €100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "european-t1"},
		{Title: "VAT Refund", Description: "You receive a €20 VAT refund.", Handling: Handling{HandlingNumber: 4, Money: 20}, Id: "european-t2"},
		{Title: "Travel Insurance Payout", Description: "Your travel insurance matures. Collect €100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "european-t3"},
		{Title: "Doctor's Fee", Description: "Pay €50 for a doctor's visit abroad.", Handling: Handling{HandlingNumber: 4, Money: -50}, Id: "european-t4"},
		{Title: "Hotel Renovation", Description: "Pay €40 per house and €115 per hotel you own.", Handling: Handling{HandlingNumber: 4}, Id: "european-t5"},
		{Title: "EuroMillions", Description: "You win the EuroMillions. Collect €100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "european-t6"},
		{Title: "Birthday in Paris", Description: "It's your birthday. Collect €10 from each player.", Handling: Handling{HandlingNumber: 2, Money: 10}, Id: "european-t7"},
		{Title: "Language School Fee", Description: "Pay €50 for language classes.", Handling: Handling{HandlingNumber: 4, Money: -50}, Id: "european-t8"},
	},
}

var europeanSurpriseCards = ImpCardGetter{
	Theme: "european",
	ImpCards: []ImpCard{
		{Title: "Advance to GO", Description: "Advance to GO, collect €200.", Handling: Handling{HandlingNumber: 1, Money: 200}, Id: "european-s1"},
		{Title: "Go to Jail", Description: "Go directly to Jail. Do not pass GO, do not collect €200.", Handling: Handling{HandlingNumber: 1, Money: 200}, Id: "european-s2"},
		{Title: "Release Card", Description: "This card may be kept until needed.", Handling: Handling{HandlingNumber: 3}, Id: "european-s3"},
		{Title: "Bank Dividend", Description: "The bank pays you a dividend of €50.", Handling: Handling{HandlingNumber: 4, Money: 50}, Id: "european-s4"},
		{Title: "Speeding Fine", Description: "Speeding fine on the autobahn, pay €15.", Handling: Handling{HandlingNumber: 4, Money: -15}, Id: "european-s5"},
		{Title: "Go Back 3 Spaces", Description: "Missed your connection. Move back three spaces.", Handling: Handling{HandlingNumber: 1, Position: -3}, Id: "european-s6"},
		{Title: "Advance to Random City", Description: "Advance token to a random city.", Handling: Handling{HandlingNumber: 1}, Id: "european-s7"},
	},
}

/*
--------------------------------------------------
Asian theme (trade & cities flavor)
--------------------------------------------------
*/

var asianTreasureCards = ImpCardGetter{
	Theme: "asian",
	ImpCards: []ImpCard{
		{Title: "Family Fortune", Description: "Your family sends you $100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "asian-t1"},
		{Title: "Tax Refund", Description: "You get a $20 tax refund.", Handling: Handling{HandlingNumber: 4, Money: 20}, Id: "asian-t2"},
		{Title: "Lucky Red Envelope", Description: "Receive $100 in a red envelope.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "asian-t3"},
		{Title: "Clinic Fee", Description: "Pay $50 at the clinic.", Handling: Handling{HandlingNumber: 4, Money: -50}, Id: "asian-t4"},
		{Title: "Property Repair", Description: "Pay $40 per house and $115 per hotel you own.", Handling: Handling{HandlingNumber: 4}, Id: "asian-t5"},
		{Title: "Dragon Lottery", Description: "You win the dragon lottery. Collect $100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "asian-t6"},
		{Title: "Lunar New Year", Description: "Collect $10 from each player for the new year.", Handling: Handling{HandlingNumber: 2, Money: 10}, Id: "asian-t7"},
		{Title: "Temple Donation", Description: "Pay $50 in temple donations.", Handling: Handling{HandlingNumber: 4, Money: -50}, Id: "asian-t8"},
	},
}

var asianSurpriseCards = ImpCardGetter{
	Theme: "asian",
	ImpCards: []ImpCard{
		{Title: "Advance to GO", Description: "Advance to GO, collect $200.", Handling: Handling{HandlingNumber: 1, Money: 200}, Id: "asian-s1"},
		{Title: "Go to Jail", Description: "Go directly to Jail. Do not pass GO, do not collect $200.", Handling: Handling{HandlingNumber: 1, Money: 200}, Id: "asian-s2"},
		{Title: "Release Card", Description: "This card may be kept until needed.", Handling: Handling{HandlingNumber: 3}, Id: "asian-s3"},
		{Title: "Dividend", Description: "Bank pays you a dividend of $50.", Handling: Handling{HandlingNumber: 4, Money: 50}, Id: "asian-s4"},
		{Title: "Speeding Fine", Description: "Speeding fine, pay $15.", Handling: Handling{HandlingNumber: 4, Money: -15}, Id: "asian-s5"},
		{Title: "Go Back 3 Spaces", Description: "Move back three spaces.", Handling: Handling{HandlingNumber: 1, Position: -3}, Id: "asian-s6"},
		{Title: "Advance to Random City", Description: "Advance token to a random city.", Handling: Handling{HandlingNumber: 1}, Id: "asian-s7"},
	},
}

/*
--------------------------------------------------
American theme (US cities flavor)
--------------------------------------------------
*/

var americanTreasureCards = ImpCardGetter{
	Theme: "american",
	ImpCards: []ImpCard{
		{Title: "Inheritance", Description: "You inherit $100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "american-t1"},
		{Title: "Income Tax Refund", Description: "You get a $20 income tax refund.", Handling: Handling{HandlingNumber: 4, Money: 20}, Id: "american-t2"},
		{Title: "Life Insurance", Description: "Life insurance matures, collect $100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "american-t3"},
		{Title: "Doctor's Fee", Description: "Doctor's fee, pay $50.", Handling: Handling{HandlingNumber: 4, Money: -50}, Id: "american-t4"},
		{Title: "House Repair", Description: "Pay $40 per house and $115 per hotel you own.", Handling: Handling{HandlingNumber: 4}, Id: "american-t5"},
		{Title: "Powerball", Description: "You win the Powerball. Collect $100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "american-t6"},
		{Title: "Birthday", Description: "It's your birthday. Collect $10 from each player.", Handling: Handling{HandlingNumber: 2, Money: 10}, Id: "american-t7"},
		{Title: "School Fee", Description: "School fee, pay $50.", Handling: Handling{HandlingNumber: 4, Money: -50}, Id: "american-t8"},
	},
}

var americanSurpriseCards = ImpCardGetter{
	Theme: "american",
	ImpCards: []ImpCard{
		{Title: "Advance to GO", Description: "Advance to GO, collect $200.", Handling: Handling{HandlingNumber: 1, Money: 200}, Id: "american-s1"},
		{Title: "Go to Jail", Description: "Go directly to Jail. Do not pass GO, do not collect $200.", Handling: Handling{HandlingNumber: 1, Money: 200}, Id: "american-s2"},
		{Title: "Release Card", Description: "This card may be kept until needed.", Handling: Handling{HandlingNumber: 3}, Id: "american-s3"},
		{Title: "Dividend", Description: "Bank pays you a dividend of $50.", Handling: Handling{HandlingNumber: 4, Money: 50}, Id: "american-s4"},
		{Title: "Speeding Fine", Description: "Speeding fine, pay $15.", Handling: Handling{HandlingNumber: 4, Money: -15}, Id: "american-s5"},
		{Title: "Go Back 3 Spaces", Description: "Move back three spaces.", Handling: Handling{HandlingNumber: 1, Position: -3}, Id: "american-s6"},
		{Title: "Advance to Random City", Description: "Advance token to a random city.", Handling: Handling{HandlingNumber: 1}, Id: "american-s7"},
	},
}

/*
--------------------------------------------------
African theme (safari & cities flavor)
--------------------------------------------------
*/

var africanTreasureCards = ImpCardGetter{
	Theme: "african",
	ImpCards: []ImpCard{
		{Title: "Safari Inheritance", Description: "A relative leaves you $100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "african-t1"},
		{Title: "Tax Refund", Description: "You receive a $20 tax refund.", Handling: Handling{HandlingNumber: 4, Money: 20}, Id: "african-t2"},
		{Title: "Diamond Find", Description: "You strike it lucky. Collect $100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "african-t3"},
		{Title: "Clinic Fee", Description: "Pay $50 at the clinic.", Handling: Handling{HandlingNumber: 4, Money: -50}, Id: "african-t4"},
		{Title: "Lodge Repair", Description: "Pay $40 per house and $115 per hotel you own.", Handling: Handling{HandlingNumber: 4}, Id: "african-t5"},
		{Title: "Safari Lottery", Description: "You win the safari lottery. Collect $100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "african-t6"},
		{Title: "Celebration", Description: "Each player gives you $10 for your celebration.", Handling: Handling{HandlingNumber: 2, Money: 10}, Id: "african-t7"},
		{Title: "School Fee", Description: "School fee, pay $50.", Handling: Handling{HandlingNumber: 4, Money: -50}, Id: "african-t8"},
	},
}

var africanSurpriseCards = ImpCardGetter{
	Theme: "african",
	ImpCards: []ImpCard{
		{Title: "Advance to GO", Description: "Advance to GO, collect $200.", Handling: Handling{HandlingNumber: 1, Money: 200}, Id: "african-s1"},
		{Title: "Go to Jail", Description: "Go directly to Jail. Do not pass GO, do not collect $200.", Handling: Handling{HandlingNumber: 1, Money: 200}, Id: "african-s2"},
		{Title: "Release Card", Description: "This card may be kept until needed.", Handling: Handling{HandlingNumber: 3}, Id: "african-s3"},
		{Title: "Dividend", Description: "Bank pays you a dividend of $50.", Handling: Handling{HandlingNumber: 4, Money: 50}, Id: "african-s4"},
		{Title: "Speeding Fine", Description: "Speeding fine, pay $15.", Handling: Handling{HandlingNumber: 4, Money: -15}, Id: "african-s5"},
		{Title: "Go Back 3 Spaces", Description: "Move back three spaces.", Handling: Handling{HandlingNumber: 1, Position: -3}, Id: "african-s6"},
		{Title: "Advance to Random City", Description: "Advance token to a random city.", Handling: Handling{HandlingNumber: 1}, Id: "african-s7"},
	},
}

/*
--------------------------------------------------
Space theme (sci‑fi flavor)
--------------------------------------------------
*/

var spaceTreasureCards = ImpCardGetter{
	Theme: "space",
	ImpCards: []ImpCard{
		{Title: "Salvaged Cargo", Description: "Salvage rights grant you 100 credits.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "space-t1"},
		{Title: "Tax Refund", Description: "Station admin refunds 20 credits.", Handling: Handling{HandlingNumber: 4, Money: 20}, Id: "space-t2"},
		{Title: "Insurance Payout", Description: "Your hull insurance pays out 100 credits.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "space-t3"},
		{Title: "Med Bay Fee", Description: "Pay 50 credits at the med bay.", Handling: Handling{HandlingNumber: 4, Money: -50}, Id: "space-t4"},
		{Title: "Station Repairs", Description: "Pay 40 credits per outpost and 115 per station you own.", Handling: Handling{HandlingNumber: 4}, Id: "space-t5"},
		{Title: "Lucky Draw", Description: "You win the crew lottery. Collect 100 credits.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "space-t6"},
		{Title: "Crew Birthday", Description: "Each crew member chips in 10 credits.", Handling: Handling{HandlingNumber: 2, Money: 10}, Id: "space-t7"},
		{Title: "Training Fee", Description: "Pay 50 credits for pilot training.", Handling: Handling{HandlingNumber: 4, Money: -50}, Id: "space-t8"},
	},
}

var spaceSurpriseCards = ImpCardGetter{
	Theme: "space",
	ImpCards: []ImpCard{
		{Title: "Warp to GO", Description: "Warp to GO and collect 200 credits.", Handling: Handling{HandlingNumber: 1, Money: 200}, Id: "space-s1"},
		{Title: "Detention", Description: "Go directly to Detention. Do not pass GO, do not collect 200.", Handling: Handling{HandlingNumber: 1, Money: 200}, Id: "space-s2"},
		{Title: "Pardon Chip", Description: "This pardon chip may be kept until needed.", Handling: Handling{HandlingNumber: 3}, Id: "space-s3"},
		{Title: "Dividend", Description: "Central bank pays you 50 credits.", Handling: Handling{HandlingNumber: 4, Money: 50}, Id: "space-s4"},
		{Title: "Speeding Fine", Description: "Docking violation. Pay 15 credits.", Handling: Handling{HandlingNumber: 4, Money: -15}, Id: "space-s5"},
		{Title: "Reverse Thrust (Go Back 3)", Description: "Reverse thrusters engage. Go back three spaces.", Handling: Handling{HandlingNumber: 1, Position: -3}, Id: "space-s6"},
		{Title: "Warp to Random Port", Description: "Advance your token to a random port.", Handling: Handling{HandlingNumber: 1}, Id: "space-s7"},
	},
}

/*
--------------------------------------------------
Nature theme (eco / environmental flavor)
--------------------------------------------------
*/

var natureTreasureCards = ImpCardGetter{
	Theme: "nature",
	ImpCards: []ImpCard{
		{Title: "Grant Money", Description: "Conservation grant pays you $100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "nature-t1"},
		{Title: "Carbon Credit Refund", Description: "You receive a $20 carbon credit refund.", Handling: Handling{HandlingNumber: 4, Money: 20}, Id: "nature-t2"},
		{Title: "Eco Insurance", Description: "Eco insurance matures. Collect $100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "nature-t3"},
		{Title: "Vet Fee", Description: "Pay $50 at the wildlife vet.", Handling: Handling{HandlingNumber: 4, Money: -50}, Id: "nature-t4"},
		{Title: "Habitat Restoration", Description: "Pay $40 per shelter and $115 per sanctuary you own.", Handling: Handling{HandlingNumber: 4}, Id: "nature-t5"},
		{Title: "Green Lottery", Description: "You win the green lottery. Collect $100.", Handling: Handling{HandlingNumber: 4, Money: 100}, Id: "nature-t6"},
		{Title: "Earth Day", Description: "Each player donates $10 to your cause.", Handling: Handling{HandlingNumber: 2, Money: 10}, Id: "nature-t7"},
		{Title: "Education Fee", Description: "Pay $50 for environmental education.", Handling: Handling{HandlingNumber: 4, Money: -50}, Id: "nature-t8"},
	},
}

var natureSurpriseCards = ImpCardGetter{
	Theme: "nature",
	ImpCards: []ImpCard{
		{Title: "Advance to GO", Description: "Advance to GO, collect $200.", Handling: Handling{HandlingNumber: 1, Money: 200}, Id: "nature-s1"},
		{Title: "Go to Jail", Description: "Go directly to Jail. Do not pass GO, do not collect $200.", Handling: Handling{HandlingNumber: 1, Money: 200}, Id: "nature-s2"},
		{Title: "Release Card", Description: "This card may be kept until needed.", Handling: Handling{HandlingNumber: 3}, Id: "nature-s3"},
		{Title: "Dividend", Description: "Bank pays you a dividend of $50.", Handling: Handling{HandlingNumber: 4, Money: 50}, Id: "nature-s4"},
		{Title: "Eco Fine", Description: "Pay $15 for an eco violation.", Handling: Handling{HandlingNumber: 4, Money: -15}, Id: "nature-s5"},
		{Title: "Go Back 3 Spaces", Description: "Move back three spaces.", Handling: Handling{HandlingNumber: 1, Position: -3}, Id: "nature-s6"},
		{Title: "Advance to Random City", Description: "Advance token to a random city.", Handling: Handling{HandlingNumber: 1}, Id: "nature-s7"},
	},
}

/*
--------------------------------------------------
Theme-agnostic card registry (built-in themes only; custom themes use default)
--------------------------------------------------
*/

var cardDecks = map[string]struct {
	surprise ImpCardGetter
	treasure ImpCardGetter
}{
	"default":  {surprise: surpriseCards, treasure: treasureCards},
	"ancient":  {surprise: ancientSurpriseCards, treasure: ancientTreasureCards},
	"european": {surprise: europeanSurpriseCards, treasure: europeanTreasureCards},
	"asian":    {surprise: asianSurpriseCards, treasure: asianTreasureCards},
	"american": {surprise: americanSurpriseCards, treasure: americanTreasureCards},
	"african":  {surprise: africanSurpriseCards, treasure: africanTreasureCards},
	"space":    {surprise: spaceSurpriseCards, treasure: spaceTreasureCards},
	"nature":   {surprise: natureSurpriseCards, treasure: natureTreasureCards},
}

/*
--------------------------------------------------
Public API
--------------------------------------------------
*/

func GetSpecialCard(theme string) (ImpCard, string) {
	deck, ok := cardDecks[theme]
	if !ok {
		deck = cardDecks["default"]
	}
	return getCardByTheme(theme, deck.surprise)
}

func GetTreasureCard(theme string) (ImpCard, string) {
	deck, ok := cardDecks[theme]
	if !ok {
		deck = cardDecks["default"]
	}
	return getCardByTheme(theme, deck.treasure)
}

/*
--------------------------------------------------
Internal Helpers
--------------------------------------------------
*/

func getCardByTheme(theme string, getter ImpCardGetter) (ImpCard, string) {
	if getter.Theme != theme && getter.Theme != "default" {
		return ImpCard{}, ""
	}

	if len(getter.ImpCards) == 0 {
		return ImpCard{}, ""
	}

	index := rand.Intn(len(getter.ImpCards))
	return getter.ImpCards[index], getter.ImpCards[index].Id
}

// getCardById returns a card by id. Theme-agnostic: infers theme from cardId prefix (e.g. "ancient-s1", "space-t2").
// Custom themes (not in cardDecks) fall back to default. cardType is "Surprise" or "Treasure".
func getCardById(cardId string, cardType string) ImpCard {
	theme := "default"
	if idx := strings.Index(cardId, "-"); idx > 0 {
		if _, ok := cardDecks[cardId[:idx]]; ok {
			theme = cardId[:idx]
		}
	}

	deck, ok := cardDecks[theme]
	if !ok {
		deck = cardDecks["default"]
	}

	var cards []ImpCard
	switch cardType {
	case "Surprise":
		cards = deck.surprise.ImpCards
	case "Treasure":
		cards = deck.treasure.ImpCards
	}

	for _, card := range cards {
		if card.Id == cardId {
			return card
		}
	}

	// Fallback: search default deck for unknown theme or legacy ids
	if theme != "default" {
		defaultDeck := cardDecks["default"]
		switch cardType {
		case "Surprise":
			cards = defaultDeck.surprise.ImpCards
		case "Treasure":
			cards = defaultDeck.treasure.ImpCards
		}
		for _, card := range cards {
			if card.Id == cardId {
				return card
			}
		}
	}
	return ImpCard{}
}

// IsCardFineAndAmount returns whether the card is a fine that goes to the vacation pot (Chance/Community Chest fees like Speeding Fine, School Fee, Doctor's Fee),
// and the amount to add to the pot. House Repair / Restoration of Estates do not go to the pot. cardType is "Surprise" or "Treasure".
func IsCardFineAndAmount(cardId string, cardType string) (isFine bool, amount int) {
	card := getCardById(cardId, cardType)
	if card.Handling.HandlingNumber != 4 || card.Handling.Money >= 0 {
		return false, 0
	}
	// Exclude per-house/per-hotel cards (all themes: House Repair, Restoration, Renovation, Lodge Repair, etc.)
	if strings.Contains(card.Title, "Repair") || strings.Contains(card.Title, "Restoration") || strings.Contains(card.Title, "Renovation") || strings.Contains(card.Title, "Habitat") {
		return false, 0
	}
	return true, -card.Handling.Money
}

func SpecialCardEngine(cardName string, players []*pb.Player, theme string, currentPlayerId string, positionStatus []*pb.PositionStatus) (handlingId string, updatedPlayers []*pb.Player, title string, position int32) {
	var card ImpCard

	var cardId string

	switch cardName {
	case "Surprise":
		cardDetails, cardIdm := GetSpecialCard(theme)

		card = cardDetails
		cardId = cardIdm
	case "Treasure":
		cardDetails, cardIdm := GetTreasureCard(theme)

		card = cardDetails
		cardId = cardIdm
	default:
		return "", nil, "", 0
	}

	switch card.Handling.HandlingNumber {
	case 1:
		currentPlayer := funk.Find(players, func(player *pb.Player) bool {
			return player.Uid == currentPlayerId
		})

		if currentPlayer == nil {
			return "", nil, "", 0
		}

		title, updatedPlayer, position := PlayerMover(currentPlayer.(*pb.Player), card, theme)

		var updatedPlayers []*pb.Player

		for _, player := range players {
			if player.Uid == currentPlayerId {
				updatedPlayers = append(updatedPlayers, updatedPlayer)
			} else {
				updatedPlayers = append(updatedPlayers, player)
			}
		}

		return cardId, updatedPlayers, title, position
	case 2:
		updatedPlayers = PlayerTransaction(players, currentPlayerId, card)
		return cardId, updatedPlayers, "", position
	case 3:
		var updatedPlayers []*pb.Player
		for _, player := range players {
			if player.Uid == currentPlayerId {
				player.Owns = append(player.Owns, 420)
			}
			updatedPlayers = append(updatedPlayers, player)
		}
		return cardId, updatedPlayers, "", position
	case 4:
		updatedPlayers = playerMoneyUpdater(players, currentPlayerId, card, positionStatus)
		return cardId, updatedPlayers, "", position

	}
	return "", nil, "", position

}

func PlayerMover(player *pb.Player, card ImpCard, theme string) (title string, updatedPlayer *pb.Player, position int32) {
	// "Advance to GO" variants: any card title containing "GO"
	if strings.Contains(card.Title, "GO") {
		player.Position = 0
		*player.Money += 200
		return "Advance to GO", player, 0
	} else if strings.Contains(card.Title, "Jail") || strings.Contains(card.Title, "Straight to Jail") {
		player.Position = int32(data.GetJailPosition(theme))
		return "Go to Jail", player, player.Position
	} else if strings.Contains(card.Title, "Random City") || strings.Contains(card.Title, "Random Mansion") || strings.Contains(card.Title, "Random Port") {
		randomCity := data.GetRandomCity(theme)

		player.Position = int32(data.GetCityPosition(randomCity.Name, theme))

		updatedTitle := card.Title
		if strings.Contains(card.Title, "Random City") {
			updatedTitle = strings.Replace(card.Title, "Random City", randomCity.Name, 1)
		} else if strings.Contains(card.Title, "Random Mansion") {
			updatedTitle = strings.Replace(card.Title, "Random Mansion", randomCity.Name, 1)
		} else if strings.Contains(card.Title, "Random Port") {
			updatedTitle = strings.Replace(card.Title, "Random Port", randomCity.Name, 1)
		}
		return updatedTitle, player, player.Position
	} else if strings.Contains(card.Title, "Go Back 3 Spaces") || card.Title == "Back 3" || strings.Contains(card.Title, "Reverse Thrust") {
		player.Position -= 3
		return "Go Back 3 Spaces", player, player.Position
	}
	return "", nil, 0
}

func PlayerTransaction(players []*pb.Player, currentPlayerId string, card ImpCard) (updatedPlayers []*pb.Player) {
	cardMoney := card.Handling.Money
	totalChangeForCurrent := int32(0)

	// Deduct once per unique opponent only (avoids double deduction if Players has duplicate Uids)
	deductedUids := make(map[string]bool)

	// First pass: Deduct from each unique opponent once
	for _, player := range players {
		if player.Uid == currentPlayerId {
			continue
		}
		if deductedUids[player.Uid] {
			continue // already deducted for this opponent (duplicate entry)
		}
		if !player.IsBankrupt && !player.IsKicked && player.Money != nil {
			*player.Money -= int32(cardMoney)
			totalChangeForCurrent += int32(cardMoney)
			deductedUids[player.Uid] = true
		}
	}

	// Second pass: Apply total change to current player (once)
	for _, player := range players {
		if player.Uid == currentPlayerId {
			if player.Money != nil {
				*player.Money += totalChangeForCurrent
			}
			break
		}
	}

	return players
}

func playerMoneyUpdater(players []*pb.Player, currentPlayerId string, card ImpCard, positionStatus []*pb.PositionStatus) (updatedPlayers []*pb.Player) {
	cardMoney := card.Handling.Money

	// Theme-agnostic: per-house/hotel repair cards (default House Repair, ancient Restoration, nature Habitat, european Hotel Renovation, etc.)
	if strings.Contains(card.Title, "House Repair") || strings.Contains(card.Title, "Restoration") || strings.Contains(card.Title, "Renovation") || strings.Contains(card.Title, "Habitat") {
		deductionAmount := 0
		for _, player := range players {
			if player.Uid == currentPlayerId {
				playerProperties := player.Owns
				for _, property := range playerProperties {
					var status int32

					for _, s := range positionStatus {
						if s.Position == &property {
							status = *s.Level
						}
					}

					if status > 0 && status < 5 {
						deductionAmount += 40
					} else if status == 5 {
						deductionAmount += 115
					}

				}

				*player.Money -= int32(deductionAmount)

				break

			}
		}
		return players

	}

	for _, player := range players {
		if player.Uid == currentPlayerId {
			*player.Money += int32(cardMoney)
			break
		}
	}

	return players
}
