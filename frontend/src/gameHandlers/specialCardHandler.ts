import { GetJailPosition, getPositionPath } from "@/data/monopolyThemes"
import { useMonopolyStore } from "@/stores/monopolyStore"
const monopolyStore = useMonopolyStore.getState()

export interface Handling {
  HandlingNumber: number
  Collection?: boolean
  Money?: number
  Position?: number
}

export interface ImpCard {
  Title: string
  Description: string
  Handling: Handling
  Id: string
}

export interface ImpCardGetter {
  Theme: string
  ImpCards: ImpCard[]
}

/*
--------------------------------------------------
Treasure Cards (Community Chest)
--------------------------------------------------

HANDLING TYPES:
1 => Move players to a specific position
2 => Pay/Collect from every player
3 => Pardon Card
4 => Pay/Receive money for something
*/

export const treasureCards: ImpCardGetter = {
  Theme: "default",
  ImpCards: [
    {
      Title: "Inheritance",
      Description: "You inherit $100",
      Handling: {
        HandlingNumber: 4,
        Money: 100,
      },
      Id: "default-t1",
    },
    {
      Title: "Income Tax Refund",
      Description: "You get a $20 income tax refund",
      Handling: {
        HandlingNumber: 4,
        Money: 20,
      },
      Id: "default-t2",
    },
    {
      Title: "Life Insurance",
      Description: "Life Insurance matures, collect $100",
      Handling: {
        HandlingNumber: 4,
        Money: 100,
      },
      Id: "default-t3",
    },
    {
      Title: "Doctor's Fee",
      Description: "Doctor's fee, pay $50",
      Handling: {
        HandlingNumber: 4,
        Money: -50,
      },
      Id: "default-t4",
    },
    {
      Title: "House Repair",
      Description: "Pay $40 per house and $115 per hotel you own",
      Handling: {
        HandlingNumber: 4,
      },
      Id: "default-t5",
    },
    {
      Title: "Lottery",
      Description: "You win the lottery, collect $100",
      Handling: {
        HandlingNumber: 4,
        Money: 100,
      },
      Id: "default-t6",
    },
    {
      Title: "Birthday",
      Description: "It's your birthday, collect $10 from each player",
      Handling: {
        HandlingNumber: 2,
        Money: 10,
      },
      Id: "default-t7",
    },
    {
      Title: "School Fee",
      Description: "School fee, pay $50",
      Handling: {
        HandlingNumber: 4,
        Money: -50,
      },
      Id: "default-t8",
    },
  ],
}

/*
--------------------------------------------------
Surprise Cards (Chance)
--------------------------------------------------
*/

// Ancient theme variants — same mechanics as default, with ancient-flavored text.
const ancientTreasureCards: ImpCard[] = [
  { Title: "Royal Inheritance", Description: "An old decree is uncovered. Receive 100 from the royal treasury.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "ancient-t1" },
  { Title: "Tribute Refund", Description: "The scribes discover you overpaid your tribute. Receive 20 back.", Handling: { HandlingNumber: 4, Money: 20 }, Id: "ancient-t2" },
  { Title: "Ancestor Blessing", Description: "Offerings in your name bring favor. Collect 100 in gifts.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "ancient-t3" },
  { Title: "Physician's Visit", Description: "You summon the royal physician. Pay a fee of 50.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "ancient-t4" },
  { Title: "Restoration of Estates", Description: "Restore your villas and insulae. Pay 40 per house and 115 per palace you own.", Handling: { HandlingNumber: 4 }, Id: "ancient-t5" },
  { Title: "Festival of Fortune", Description: "The city festival favors you. Collect 100 in gifts and offerings.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "ancient-t6" },
  { Title: "Name Day Celebration", Description: "On your name day, each noble sends 10 in tribute.", Handling: { HandlingNumber: 2, Money: 10 }, Id: "ancient-t7" },
  { Title: "Academy Tuition", Description: "You sponsor scholars at the academy. Pay 50 in silver.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "ancient-t8" },
]

const ancientSurpriseCards: ImpCard[] = [
  { Title: "Procession to GO", Description: "Join the imperial procession to GO and receive 200 talents of tribute.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "ancient-s1" },
  { Title: "Cast into the Jail", Description: "The council decrees your arrest. Go directly to Jail; do not pass GO, do not collect 200.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "ancient-s2" },
  { Title: "Royal Pardon", Description: "An imperial seal grants you a single royal pardon from Jail. Keep this until needed.", Handling: { HandlingNumber: 3 }, Id: "ancient-s3" },
  { Title: "Temple Dividend", Description: "The temple priests share surplus offerings. Collect 50 from the treasury.", Handling: { HandlingNumber: 4, Money: 50 }, Id: "ancient-s4" },
  { Title: "Chariot Speeding Fine", Description: "Your chariot raced too swiftly through the market. Pay a fine of 15.", Handling: { HandlingNumber: 4, Money: -15 }, Id: "ancient-s5" },
  { Title: "Consult the Oracles (Go Back 3 Spaces)", Description: "The omens are unclear. Retrace your steps and go back three spaces.", Handling: { HandlingNumber: 1, Position: -3 }, Id: "ancient-s6" },
  { Title: "Advance to Random City", Description: "Winds and caravans alter their course. Advance your token to a random city.", Handling: { HandlingNumber: 1 }, Id: "ancient-s7" },
]

// European theme
const europeanTreasureCards: ImpCard[] = [
  { Title: "European Inheritance", Description: "A distant relative leaves you €100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "european-t1" },
  { Title: "VAT Refund", Description: "You receive a €20 VAT refund.", Handling: { HandlingNumber: 4, Money: 20 }, Id: "european-t2" },
  { Title: "Travel Insurance Payout", Description: "Your travel insurance matures. Collect €100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "european-t3" },
  { Title: "Doctor's Fee", Description: "Pay €50 for a doctor's visit abroad.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "european-t4" },
  { Title: "Hotel Renovation", Description: "Pay €40 per house and €115 per hotel you own.", Handling: { HandlingNumber: 4 }, Id: "european-t5" },
  { Title: "EuroMillions", Description: "You win the EuroMillions. Collect €100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "european-t6" },
  { Title: "Birthday in Paris", Description: "It's your birthday. Collect €10 from each player.", Handling: { HandlingNumber: 2, Money: 10 }, Id: "european-t7" },
  { Title: "Language School Fee", Description: "Pay €50 for language classes.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "european-t8" },
]
const europeanSurpriseCards: ImpCard[] = [
  { Title: "Advance to GO", Description: "Advance to GO, collect €200.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "european-s1" },
  { Title: "Go to Jail", Description: "Go directly to Jail. Do not pass GO, do not collect €200.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "european-s2" },
  { Title: "Release Card", Description: "This card may be kept until needed.", Handling: { HandlingNumber: 3 }, Id: "european-s3" },
  { Title: "Bank Dividend", Description: "The bank pays you a dividend of €50.", Handling: { HandlingNumber: 4, Money: 50 }, Id: "european-s4" },
  { Title: "Speeding Fine", Description: "Speeding fine on the autobahn, pay €15.", Handling: { HandlingNumber: 4, Money: -15 }, Id: "european-s5" },
  { Title: "Go Back 3 Spaces", Description: "Missed your connection. Move back three spaces.", Handling: { HandlingNumber: 1, Position: -3 }, Id: "european-s6" },
  { Title: "Advance to Random City", Description: "Advance token to a random city.", Handling: { HandlingNumber: 1 }, Id: "european-s7" },
]

// Asian theme
const asianTreasureCards: ImpCard[] = [
  { Title: "Family Fortune", Description: "Your family sends you $100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "asian-t1" },
  { Title: "Tax Refund", Description: "You get a $20 tax refund.", Handling: { HandlingNumber: 4, Money: 20 }, Id: "asian-t2" },
  { Title: "Lucky Red Envelope", Description: "Receive $100 in a red envelope.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "asian-t3" },
  { Title: "Clinic Fee", Description: "Pay $50 at the clinic.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "asian-t4" },
  { Title: "Property Repair", Description: "Pay $40 per house and $115 per hotel you own.", Handling: { HandlingNumber: 4 }, Id: "asian-t5" },
  { Title: "Dragon Lottery", Description: "You win the dragon lottery. Collect $100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "asian-t6" },
  { Title: "Lunar New Year", Description: "Collect $10 from each player for the new year.", Handling: { HandlingNumber: 2, Money: 10 }, Id: "asian-t7" },
  { Title: "Temple Donation", Description: "Pay $50 in temple donations.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "asian-t8" },
]
const asianSurpriseCards: ImpCard[] = [
  { Title: "Advance to GO", Description: "Advance to GO, collect $200.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "asian-s1" },
  { Title: "Go to Jail", Description: "Go directly to Jail. Do not pass GO, do not collect $200.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "asian-s2" },
  { Title: "Release Card", Description: "This card may be kept until needed.", Handling: { HandlingNumber: 3 }, Id: "asian-s3" },
  { Title: "Dividend", Description: "Bank pays you a dividend of $50.", Handling: { HandlingNumber: 4, Money: 50 }, Id: "asian-s4" },
  { Title: "Speeding Fine", Description: "Speeding fine, pay $15.", Handling: { HandlingNumber: 4, Money: -15 }, Id: "asian-s5" },
  { Title: "Go Back 3 Spaces", Description: "Move back three spaces.", Handling: { HandlingNumber: 1, Position: -3 }, Id: "asian-s6" },
  { Title: "Advance to Random City", Description: "Advance token to a random city.", Handling: { HandlingNumber: 1 }, Id: "asian-s7" },
]

// American theme
const americanTreasureCards: ImpCard[] = [
  { Title: "Inheritance", Description: "You inherit $100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "american-t1" },
  { Title: "Income Tax Refund", Description: "You get a $20 income tax refund.", Handling: { HandlingNumber: 4, Money: 20 }, Id: "american-t2" },
  { Title: "Life Insurance", Description: "Life insurance matures, collect $100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "american-t3" },
  { Title: "Doctor's Fee", Description: "Doctor's fee, pay $50.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "american-t4" },
  { Title: "House Repair", Description: "Pay $40 per house and $115 per hotel you own.", Handling: { HandlingNumber: 4 }, Id: "american-t5" },
  { Title: "Powerball", Description: "You win the Powerball. Collect $100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "american-t6" },
  { Title: "Birthday", Description: "It's your birthday. Collect $10 from each player.", Handling: { HandlingNumber: 2, Money: 10 }, Id: "american-t7" },
  { Title: "School Fee", Description: "School fee, pay $50.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "american-t8" },
]
const americanSurpriseCards: ImpCard[] = [
  { Title: "Advance to GO", Description: "Advance to GO, collect $200.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "american-s1" },
  { Title: "Go to Jail", Description: "Go directly to Jail. Do not pass GO, do not collect $200.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "american-s2" },
  { Title: "Release Card", Description: "This card may be kept until needed.", Handling: { HandlingNumber: 3 }, Id: "american-s3" },
  { Title: "Dividend", Description: "Bank pays you a dividend of $50.", Handling: { HandlingNumber: 4, Money: 50 }, Id: "american-s4" },
  { Title: "Speeding Fine", Description: "Speeding fine, pay $15.", Handling: { HandlingNumber: 4, Money: -15 }, Id: "american-s5" },
  { Title: "Go Back 3 Spaces", Description: "Move back three spaces.", Handling: { HandlingNumber: 1, Position: -3 }, Id: "american-s6" },
  { Title: "Advance to Random City", Description: "Advance token to a random city.", Handling: { HandlingNumber: 1 }, Id: "american-s7" },
]

// African theme
const africanTreasureCards: ImpCard[] = [
  { Title: "Safari Inheritance", Description: "A relative leaves you $100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "african-t1" },
  { Title: "Tax Refund", Description: "You receive a $20 tax refund.", Handling: { HandlingNumber: 4, Money: 20 }, Id: "african-t2" },
  { Title: "Diamond Find", Description: "You strike it lucky. Collect $100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "african-t3" },
  { Title: "Clinic Fee", Description: "Pay $50 at the clinic.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "african-t4" },
  { Title: "Lodge Repair", Description: "Pay $40 per house and $115 per hotel you own.", Handling: { HandlingNumber: 4 }, Id: "african-t5" },
  { Title: "Safari Lottery", Description: "You win the safari lottery. Collect $100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "african-t6" },
  { Title: "Celebration", Description: "Each player gives you $10 for your celebration.", Handling: { HandlingNumber: 2, Money: 10 }, Id: "african-t7" },
  { Title: "School Fee", Description: "School fee, pay $50.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "african-t8" },
]
const africanSurpriseCards: ImpCard[] = [
  { Title: "Advance to GO", Description: "Advance to GO, collect $200.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "african-s1" },
  { Title: "Go to Jail", Description: "Go directly to Jail. Do not pass GO, do not collect $200.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "african-s2" },
  { Title: "Release Card", Description: "This card may be kept until needed.", Handling: { HandlingNumber: 3 }, Id: "african-s3" },
  { Title: "Dividend", Description: "Bank pays you a dividend of $50.", Handling: { HandlingNumber: 4, Money: 50 }, Id: "african-s4" },
  { Title: "Speeding Fine", Description: "Speeding fine, pay $15.", Handling: { HandlingNumber: 4, Money: -15 }, Id: "african-s5" },
  { Title: "Go Back 3 Spaces", Description: "Move back three spaces.", Handling: { HandlingNumber: 1, Position: -3 }, Id: "african-s6" },
  { Title: "Advance to Random City", Description: "Advance token to a random city.", Handling: { HandlingNumber: 1 }, Id: "african-s7" },
]

// Space theme
const spaceTreasureCards: ImpCard[] = [
  { Title: "Salvaged Cargo", Description: "Salvage rights grant you 100 credits.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "space-t1" },
  { Title: "Tax Refund", Description: "Station admin refunds 20 credits.", Handling: { HandlingNumber: 4, Money: 20 }, Id: "space-t2" },
  { Title: "Insurance Payout", Description: "Your hull insurance pays out 100 credits.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "space-t3" },
  { Title: "Med Bay Fee", Description: "Pay 50 credits at the med bay.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "space-t4" },
  { Title: "Station Repairs", Description: "Pay 40 credits per outpost and 115 per station you own.", Handling: { HandlingNumber: 4 }, Id: "space-t5" },
  { Title: "Lucky Draw", Description: "You win the crew lottery. Collect 100 credits.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "space-t6" },
  { Title: "Crew Birthday", Description: "Each crew member chips in 10 credits.", Handling: { HandlingNumber: 2, Money: 10 }, Id: "space-t7" },
  { Title: "Training Fee", Description: "Pay 50 credits for pilot training.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "space-t8" },
]
const spaceSurpriseCards: ImpCard[] = [
  { Title: "Warp to GO", Description: "Warp to GO and collect 200 credits.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "space-s1" },
  { Title: "Detention", Description: "Go directly to Detention. Do not pass GO, do not collect 200.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "space-s2" },
  { Title: "Pardon Chip", Description: "This pardon chip may be kept until needed.", Handling: { HandlingNumber: 3 }, Id: "space-s3" },
  { Title: "Dividend", Description: "Central bank pays you 50 credits.", Handling: { HandlingNumber: 4, Money: 50 }, Id: "space-s4" },
  { Title: "Speeding Fine", Description: "Docking violation. Pay 15 credits.", Handling: { HandlingNumber: 4, Money: -15 }, Id: "space-s5" },
  { Title: "Reverse Thrust (Go Back 3)", Description: "Reverse thrusters engage. Go back three spaces.", Handling: { HandlingNumber: 1, Position: -3 }, Id: "space-s6" },
  { Title: "Warp to Random Port", Description: "Advance your token to a random port.", Handling: { HandlingNumber: 1 }, Id: "space-s7" },
]

// Nature theme
const natureTreasureCards: ImpCard[] = [
  { Title: "Grant Money", Description: "Conservation grant pays you $100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "nature-t1" },
  { Title: "Carbon Credit Refund", Description: "You receive a $20 carbon credit refund.", Handling: { HandlingNumber: 4, Money: 20 }, Id: "nature-t2" },
  { Title: "Eco Insurance", Description: "Eco insurance matures. Collect $100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "nature-t3" },
  { Title: "Vet Fee", Description: "Pay $50 at the wildlife vet.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "nature-t4" },
  { Title: "Habitat Restoration", Description: "Pay $40 per shelter and $115 per sanctuary you own.", Handling: { HandlingNumber: 4 }, Id: "nature-t5" },
  { Title: "Green Lottery", Description: "You win the green lottery. Collect $100.", Handling: { HandlingNumber: 4, Money: 100 }, Id: "nature-t6" },
  { Title: "Earth Day", Description: "Each player donates $10 to your cause.", Handling: { HandlingNumber: 2, Money: 10 }, Id: "nature-t7" },
  { Title: "Education Fee", Description: "Pay $50 for environmental education.", Handling: { HandlingNumber: 4, Money: -50 }, Id: "nature-t8" },
]
const natureSurpriseCards: ImpCard[] = [
  { Title: "Advance to GO", Description: "Advance to GO, collect $200.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "nature-s1" },
  { Title: "Go to Jail", Description: "Go directly to Jail. Do not pass GO, do not collect $200.", Handling: { HandlingNumber: 1, Money: 200 }, Id: "nature-s2" },
  { Title: "Release Card", Description: "This card may be kept until needed.", Handling: { HandlingNumber: 3 }, Id: "nature-s3" },
  { Title: "Dividend", Description: "Bank pays you a dividend of $50.", Handling: { HandlingNumber: 4, Money: 50 }, Id: "nature-s4" },
  { Title: "Eco Fine", Description: "Pay $15 for an eco violation.", Handling: { HandlingNumber: 4, Money: -15 }, Id: "nature-s5" },
  { Title: "Go Back 3 Spaces", Description: "Move back three spaces.", Handling: { HandlingNumber: 1, Position: -3 }, Id: "nature-s6" },
  { Title: "Advance to Random City", Description: "Advance token to a random city.", Handling: { HandlingNumber: 1 }, Id: "nature-s7" },
]

/** Theme-agnostic card registry (built-in themes only; custom themes use default) */
const CARD_DECKS: Record<string, { surprise: ImpCard[]; treasure: ImpCard[] }> = {
  ancient: { surprise: ancientSurpriseCards, treasure: ancientTreasureCards },
  european: { surprise: europeanSurpriseCards, treasure: europeanTreasureCards },
  asian: { surprise: asianSurpriseCards, treasure: asianTreasureCards },
  american: { surprise: americanSurpriseCards, treasure: americanTreasureCards },
  african: { surprise: africanSurpriseCards, treasure: africanTreasureCards },
  space: { surprise: spaceSurpriseCards, treasure: spaceTreasureCards },
  nature: { surprise: natureSurpriseCards, treasure: natureTreasureCards },
}

export const surpriseCards: ImpCardGetter = {
  Theme: "default",
  ImpCards: [
    {
      Title: "Advance to GO",
      Description: "Advance to GO, collect $200",
      Handling: {
        HandlingNumber: 1,
        Money: 200,
      },
      Id: "default-s1",
    },
    {
      Title: "Go to Jail",
      Description: "Go directly to Jail. Do not pass GO, do not collect $200",
      Handling: {
        HandlingNumber: 1,
        Money: 200,
      },
      Id: "default-s2",
    },
    {
      Title: "Release Card",
      Description: "This card may be kept until needed",
      Handling: {
        HandlingNumber: 3,
      },
      Id: "default-s3",
    },
    {
      Title: "Dividend",
      Description: "Bank pays you a dividend of $50",
      Handling: {
        HandlingNumber: 4,
        Money: 50,
      },
      Id: "default-s4",
    },
    {
      Title: "Speeding Fine",
      Description: "Speeding fine, pay $15",
      Handling: {
        HandlingNumber: 4,
        Money: -15,
      },
      Id: "default-s5",
    },
    {
      Title: "Go Back 3 Spaces",
      Description: "Move back three spaces",
      Handling: {
        HandlingNumber: 1,
        Position: -3,
      },
      Id: "default-s6",
    },
    {
      Title: "Advance to Random City",
      Description: "Advance token to a random city",
      Handling: {
        HandlingNumber: 1,
      },
      Id: "default-s7",
    },
  ],
}

// Populate default in theme-agnostic registry
CARD_DECKS.default = { surprise: surpriseCards.ImpCards, treasure: treasureCards.ImpCards }

/*
--------------------------------------------------
Public API
--------------------------------------------------
*/

export function getSpecialCard(theme: string): [ImpCard, number] {
  const deck = CARD_DECKS[theme] ?? CARD_DECKS.default
  const cards = deck.surprise
  if (cards.length === 0) return [{ Title: "", Description: "", Handling: { HandlingNumber: 0 }, Id: "" }, 0]
  const index = Math.floor(Math.random() * cards.length)
  return [cards[index], index]
}

export function getTreasureCard(theme: string): [ImpCard, number] {
  const deck = CARD_DECKS[theme] ?? CARD_DECKS.default
  const cards = deck.treasure
  if (cards.length === 0) return [{ Title: "", Description: "", Handling: { HandlingNumber: 0 }, Id: "" }, 0]
  const index = Math.floor(Math.random() * cards.length)
  return [cards[index], index]
}

/*
--------------------------------------------------
Internal Helpers
--------------------------------------------------
*/

/**
 * Infers theme from a special card id. Card ids follow "{theme}-{type}{number}" (e.g. "ancient-t1", "default-s2").
 * Theme-agnostic and future-proof: any new theme (e.g. "space-s1") works without code changes.
 * @returns theme string, or "default" if cardId has no hyphen (legacy ids)
 */
export function themeFromCardId(cardId: string): string {
  if (!cardId) return 'default'
  const idx = cardId.indexOf('-')
  return idx > 0 ? cardId.slice(0, idx) : 'default'
}

/** Returns all special cards for a theme. Theme-agnostic: falls back to default for unknown themes. */
function getAllCardsByTheme(theme: string): ImpCard[] {
  const deck = CARD_DECKS[theme] ?? CARD_DECKS.default
  return [...deck.surprise, ...deck.treasure]
}

/** Returns card by id for a theme. Theme-agnostic: searches theme deck first, then default fallback. */
export function getCardById(id: string, theme: string): ImpCard {
  const cards = getAllCardsByTheme(theme)
  let card = cards.find((c) => c.Id === id)
  if (card) return card
  // Fallback to default deck for unknown theme or legacy ids
  const defaultCards = getAllCardsByTheme("default")
  card = defaultCards.find((c) => c.Id === id)
  return card ?? { Title: "", Description: "", Handling: { HandlingNumber: 0 }, Id: "" }
}

/**
 * True if the card has no direct money effect (e.g. Release Card / Royal Pardon — HandlingNumber 3).
 * Used to avoid attributing balance-sync or prior-turn deductions to the card in the money-per-roll tracker.
 */
export function cardHasNoMoneyEffect(card: ImpCard): boolean {
  return card.Handling.HandlingNumber === 3
}

function specialCardEngine(cardId: string, playerId: string, position?: number) {
  const theme = themeFromCardId(cardId) || monopolyStore.theme || 'default'
  const card = getCardById(cardId, theme)

  console.log('[SpecialCard] Card:', card, 'playerId:', playerId, 'position:', position)
  if (card.Handling.HandlingNumber == 1) {
    // Theme-agnostic: GO variants (backend PlayerMover treats same as Advance to GO)
    if (card.Title.includes("GO")) {
      const currentPos = monopolyStore.getPlayer(playerId)?.position ?? 0
      const path = getPositionPath(currentPos, 0, theme)
      monopolyStore.setTokenMovePath(path.length > 1 ? { playerId, path } : null)
      monopolyStore.changePlayerPosition(playerId, 0)
    } else if (card.Title.includes("Jail") || card.Title.includes("Detention")) {
      const jailPosition = GetJailPosition(theme)
      console.log('[SpecialCard] Moving player to jail. Jail position:', jailPosition, 'playerId:', playerId)
      const currentPos = monopolyStore.getPlayer(playerId)?.position ?? 0
      const path = getPositionPath(currentPos, jailPosition, theme)
      monopolyStore.setTokenMovePath(path.length > 1 ? { playerId, path } : null)
      monopolyStore.changePlayerPosition(playerId, jailPosition)
      monopolyStore.setJailIndicatorPlayer(playerId)
      monopolyStore.setShowJailIndicator(true)
    } else if (
      card.Title.includes("Random City") ||
      card.Title.includes("Random Port") ||
      card.Title.includes("Random Mansion")
    ) {
      if (position !== undefined) {
        const currentPos = monopolyStore.getPlayer(playerId)?.position ?? 0
        const path = getPositionPath(currentPos, position, theme)
        monopolyStore.setTokenMovePath(path.length > 1 ? { playerId, path } : null)
        monopolyStore.changePlayerPosition(playerId, position)
      }
    } else if (
      card.Title.includes("Go Back 3 Spaces") ||
      card.Title.includes("Reverse Thrust") ||
      card.Title === "Back 3"
    ) {
      if (position !== undefined) {
        const currentPos = monopolyStore.getPlayer(playerId)?.position ?? 0
        const path = getPositionPath(currentPos, position, theme)
        monopolyStore.setTokenMovePath(path.length > 1 ? { playerId, path } : null)
        monopolyStore.changePlayerPosition(playerId, position)
      } else {
        const currentPosition = monopolyStore.getPlayer(playerId)?.position
        if (currentPosition !== undefined) {
          const targetPos = (currentPosition - 3 + 40) % 40
          const path = getPositionPath(currentPosition, targetPos, theme)
          monopolyStore.setTokenMovePath(path.length > 1 ? { playerId, path } : null)
          monopolyStore.changePlayerPosition(playerId, targetPos)
        }
      }
    }
  } else if (card.Handling.HandlingNumber == 2) {
    const money = card.Handling.Money;
    if (money) {
      if (card.Title.includes("Birthday")) {
        console.log("Birthday card pulled. Waiting for backend updates.");
        /*
        const players = monopolyStore.monopolyPlayers;

        players.forEach((player) => {
          if (player.playerId == playerId) {
            monopolyStore.changePlayerMoney(player.playerId, player.money + (players.length - 1) * money);
          } else {
            monopolyStore.changePlayerMoney(player.playerId, player.money - money);
          }
        })
        */
      }
    }
  } else if (card.Handling.HandlingNumber == 3) {
    monopolyStore.addPropertiesToPlayer(playerId, [420])
  } else if (card.Handling.HandlingNumber == 4) {
    if (
      card.Title.includes("House Repair") ||
      card.Title.includes("Restoration") ||
      card.Title.includes("Renovation") ||
      card.Title.includes("Habitat")
    ) {
      /*
      const properties = monopolyStore.getPlayerOwns(playerId);
      let repairCost = 0;
      const propertyLevels = monopolyStore.getPositionLevelMap();
      const playerMoney = monopolyStore.getPlayerMoney(playerId);

      properties.forEach((property) => {
        const level = propertyLevels.get(property) || 0;
        if (level > 0 && level < 5) {
          repairCost += 40;
        } else if (level == 5) {
          repairCost += 115;
        }
      })

      monopolyStore.changePlayerMoney(playerId, playerMoney - repairCost);
      */
    } else {
      // const money = card.Handling.Money;
      // const playerMoney = monopolyStore.getPlayerMoney(playerId);

      // monopolyStore.changePlayerMoney(playerId, playerMoney + money!);
    }
  }
}

export { specialCardEngine }