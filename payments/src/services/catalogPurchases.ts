import type { Timestamp } from "firebase-admin/firestore";
import { products } from "../data";

export interface PurchaseEntry {
  productId: string;
  productType: string;
  purchaseDate?: Date | Timestamp;
}

function purchaseKey(p: { productId: string; productType: string }): string {
  return `${p.productType}\u0000${p.productId}`;
}

/** Every static catalog SKU from `data.products` (dice, ludo, uno, monopoly themes). */
export function getCatalogSkus(): { productId: string; productType: string }[] {
  return products.map((p) => ({ productId: p.name, productType: p.type }));
}

function toDate(
  d: Date | Timestamp | undefined,
  fallback: Date
): Date {
  if (d instanceof Date) return d;
  if (d && typeof (d as Timestamp).toDate === "function") {
    return (d as Timestamp).toDate();
  }
  return fallback;
}

function parseExistingEntries(raw: unknown): PurchaseEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: PurchaseEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    if (typeof o.productId !== "string" || typeof o.productType !== "string") continue;
    out.push({
      productId: o.productId,
      productType: o.productType,
      purchaseDate: o.purchaseDate as PurchaseEntry["purchaseDate"],
    });
  }
  return out;
}

/**
 * Deduplicate by (productType, productId); merge catalog SKUs. Preserves earliest-known purchaseDate per key when present.
 */
export function mergeCatalogPurchases(
  existingRaw: unknown,
  grantedAt: Date
): { productId: string; productType: string; purchaseDate: Date }[] {
  const catalog = getCatalogSkus();
  const existing = parseExistingEntries(existingRaw);
  const map = new Map<
    string,
    { productId: string; productType: string; purchaseDate: Date }
  >();

  for (const e of existing) {
    const k = purchaseKey(e);
    const prev = map.get(k);
    const d = toDate(e.purchaseDate, grantedAt);
    if (!prev || d < prev.purchaseDate) {
      map.set(k, { productId: e.productId, productType: e.productType, purchaseDate: d });
    }
  }

  for (const c of catalog) {
    const k = purchaseKey(c);
    if (!map.has(k)) {
      map.set(k, { productId: c.productId, productType: c.productType, purchaseDate: grantedAt });
    }
  }

  return Array.from(map.values());
}

export function countMissingCatalogSkus(existingRaw: unknown): number {
  const keys = new Set<string>();
  for (const e of parseExistingEntries(existingRaw)) {
    keys.add(purchaseKey(e));
  }
  let missing = 0;
  for (const c of getCatalogSkus()) {
    if (!keys.has(purchaseKey(c))) missing++;
  }
  return missing;
}
