import type { Plan } from "../data";

/** Stable SKU + name for PayPal line items and tracking (must match across create → track). */
export function paypalDigitalLineItem(plan: Plan): { name: string; sku: string } {
  if (plan.fulfillment === "catalog") {
    return {
      sku: "ROULE_PURCHASE_ALL",
      name: "roule.io — full catalog unlock (digital)",
    };
  }
  return {
    sku: `ROULE_COINS_${plan.id}`,
    name: `${plan.coins} roule.io coins (digital)`,
  };
}
