/**
 * Calculate upgrade/house building price based on highest property price
 * in the same country/color group.
 *
 * All properties in same country have the same upgrade cost.
 * Prices are in multiples of 25 (until $100) or 50 (above $100).
 */
function calculateUpgradePrice(highestPrice: number): number {
  highestPrice = Math.max(0, Math.round(highestPrice));

  if (highestPrice < 70) return 25;
  if (highestPrice < 120) return 50;
  if (highestPrice <= 200) return 100;
  if (highestPrice <= 300) return 150;
  if (highestPrice <= 400) return 200;
  if (highestPrice <= 500) return 250;
  if (highestPrice <= 600) return 300;

  // Above $600: increase by $50 per $100 bracket
  const bracket = Math.floor((highestPrice - 600) / 100);
  return 300 + (bracket + 1) * 50;
}

/**
 * Calculate rent using precise tier system with 4 reference cards.
 * Extended to handle higher prices beyond $400.
 * Rents are rounded to nearest 10.
 *
 * level: 0 = base, 1-4 = houses, 5 = hotel
 */
function calculateRent(price: number, level: number): number {
  price = Math.max(0, Math.round(price));
  level = Math.min(Math.max(Math.round(level), 0), 5);

  // Four reference cards with exact rents you provided
  const refs = [
    { price: 120, rents: [8, 45, 120, 350, 500, 650] },
    { price: 180, rents: [14, 70, 200, 550, 750, 950] },
    { price: 350, rents: [35, 175, 500, 1100, 1300, 1500] },
    { price: 400, rents: [50, 200, 600, 1400, 1700, 2000] },
  ];

  let rentRaw: number;

  if (price <= 120) {
    // Scale proportionally below $120
    rentRaw = (refs[0].rents[level] * price) / 120;
  } else if (price <= 180) {
    // Interpolate between $120 and $180
    const t = (price - 120) / (180 - 120);
    rentRaw = refs[0].rents[level] * (1 - t) + refs[1].rents[level] * t;
  } else if (price <= 350) {
    // Interpolate between $180 and $350
    const t = (price - 180) / (350 - 180);
    rentRaw = refs[1].rents[level] * (1 - t) + refs[2].rents[level] * t;
  } else if (price <= 400) {
    // Interpolate between $350 and $400
    const t = (price - 350) / (400 - 350);
    rentRaw = refs[2].rents[level] * (1 - t) + refs[3].rents[level] * t;
  } else {
    // Above $400: controlled growth based on price tiers
    const baseRent400 = refs[3].rents[level];

    if (price <= 500) {
      // $400-$500: moderate increase (25% max)
      const growth = ((price - 400) / 100) * 0.25;
      rentRaw = baseRent400 * (1 + growth);
    } else if (price <= 600) {
      // $500-$600: slower growth
      const base500 = baseRent400 * 1.25;
      const growth = ((price - 500) / 100) * 0.15;
      rentRaw = base500 * (1 + growth);
    } else {
      // Above $600: very conservative growth
      const base600 = baseRent400 * 1.25 * 1.15;
      const extraBrackets = Math.floor((price - 600) / 100);
      rentRaw = base600 * (1 + extraBrackets * 0.1);
    }
  }

  // Round to nearest 10, minimum $10 for properties > $0
  const rounded = Math.round(rentRaw / 10) * 10;
  return price > 0 ? Math.max(10, rounded) : 0;
}

export { calculateRent, calculateUpgradePrice };
