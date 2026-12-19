
interface Product {
    price: number,
    name: string,
    type: string,
}

/** Pay $X (priceUsd) → coins and/or catalog unlocks. Used for PayPal checkout. */
export interface Plan {
    id: string;
    priceUsd: number;
    coins: number;
    /** coins = add balance; catalog = unlock every static store item (dice, boards, decks). */
    fulfillment: "coins" | "catalog";
}

export const PURCHASE_ALL_PLAN_ID = "purchase_all";

export const plans: Plan[] = [
    { id: "350", priceUsd: 2.99, coins: 350, fulfillment: "coins" },
    { id: "600", priceUsd: 4.99, coins: 600, fulfillment: "coins" },
    { id: "1250", priceUsd: 9.99, coins: 1250, fulfillment: "coins" },
    { id: "3000", priceUsd: 24.99, coins: 3000, fulfillment: "coins" },
    { id: "7800", priceUsd: 49.99, coins: 7800, fulfillment: "coins" },
    { id: "16000", priceUsd: 99.99, coins: 16000, fulfillment: "coins" },
    {
        id: PURCHASE_ALL_PLAN_ID,
        priceUsd: 24.99,
        coins: 0,
        fulfillment: "catalog",
    },
];

export const products: Product[] = [{
    price: 300,
    name: "Lava",
    type: "dice"
},
{
    price: 300,
    name: "Hearts",
    type: "dice"
}, {
    price: 300,
    name: "Forest",
    type: "dice"
}, {
    price: 300,
    name: "Cyberpunk",
    type: "dice"
}, {
    price: 300,
    name: "Ruby",
    type: "dice"
}, {
    price: 300,
    name: "Wood",
    type: "dice"
}, {
    price: 500,
    name: "Royal",
    type: "ludo"
}, {

    price: 500,
    name: "Comic",
    type: "ludo"
}, {
    price: 500,
    name: "Sakura",
    type: "ludo"
}, {
    price: 500,
    name: "Space",
    type: "ludo"
}, {
    name: "Halloween",
    type: "ludo",
    price: 500
}, {
    name: "Candyland",
    type: "ludo",
    price: 500
}, {
    name: "Graffiti",
    type: "ludo",
    price: 500
}, {
    name: "Minimal",
    type: "uno",
    price: 600
}, {
    name: "folk",
    type: "uno",
    price: 600
}, {
    name: "Neon",
    type: "uno",
    price: 600
}, {
    name: "Arcade",
    type: "uno",
    price: 600
}, {
    name: "Casino",
    type: "uno",
    price: 600
}, {
    name: "Royal",
    type: "uno",
    price: 600
},
// Tycoon / Monopoly board themes (product names must match frontend optionIdToProductName). Ancient/Nature/Space 750; Asian/European/American/African 500.
{ name: "Ancient", type: "monopoly", price: 750 },
{ name: "Space", type: "monopoly", price: 750 },
{ name: "Nature", type: "monopoly", price: 750 },
{ name: "Asian", type: "monopoly", price: 500 },
{ name: "European", type: "monopoly", price: 500 },
{ name: "American", type: "monopoly", price: 500 },
{ name: "African", type: "monopoly", price: 500 },
// Premium game pieces (product names must match frontend optionIdToProductName(..., "token"))
{ name: "Robot", type: "token", price: 300 },
{ name: "Star", type: "token", price: 300 },
{ name: "Donut", type: "token", price: 300 },
{ name: "Watermelon", type: "token", price: 300 },
{ name: "Rocket", type: "token", price: 300 },
{ name: "Car", type: "token", price: 300 },
{ name: "Ship", type: "token", price: 300 },
{ name: "Bee", type: "token", price: 300 },
{ name: "Duck", type: "token", price: 300 },
]