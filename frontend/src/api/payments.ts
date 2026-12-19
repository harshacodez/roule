import { getCurrentUser } from "@/firebase/firebase";
import { PAYMENTS_URL } from "@/constants";
import { apiGet, apiPost, isApiError } from "@/lib/api";
import history from "@/history";
import { FREE_TOKEN_IDS } from "@/components/CustomizationDialog/options";

export type ProductType = "dice" | "ludo" | "uno" | "monopoly" | "token" | "all";

export interface PurchaseItem {
  productId: string;
  productType: string;
  purchaseDate?: string;
}

/** GET /api/purchases/:productType - returns list of purchased product IDs (or full objects when productType is "all") */
export async function getPurchases(
  productType: ProductType
): Promise<{ purchases: string[] } | { purchases: PurchaseItem[] }> {
  const user = await getCurrentUser();
  if (!user) {
    return { purchases: [] };
  }
  const token = await user.getIdToken();
  return apiGet<{ purchases: string[] } | { purchases: PurchaseItem[] }>(
    `${PAYMENTS_URL}/api/purchases/${productType}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
}

/** POST /api/purchase-check - check if user owns a specific product */
export async function purchaseCheck(
  productId: string,
  productType: string
): Promise<{ purchased: boolean }> {
  const user = await getCurrentUser();
  if (!user) {
    return { purchased: false };
  }
  const token = await user.getIdToken();
  return apiPost<{ purchased: boolean }>(
    `${PAYMENTS_URL}/api/purchase-check`,
    { productId, productType },
    { headers: { Authorization: `Bearer ${token}` } }
  );
}

/** Option IDs that are free (no purchase required). Key = game, value = option ids. */
export const FREE_OPTION_IDS: Record<string, string[]> = {
  dice: ["default"],
  ludo: ["default"],
  monopoly: ["default"],
  uno: ["classic"],
  token: [...FREE_TOKEN_IDS],
};

/**
 * Map option id (e.g. "sakura") to product name for checkout (e.g. "Sakura").
 * Used when user clicks Buy on a locked theme/deck.
 */
/** Resolve optionId + productType to backend product name. Must match roule-payments products. Custom boards use optionId as productId. */
export function optionIdToProductName(
  optionId: string,
  productType: "ludo" | "uno" | "monopoly" | "token"
): string | null {
  if (productType === "token") {
    const map: Record<string, string> = {
      robot: "Robot",
      star: "Star",
      donut: "Donut",
      watermelon: "Watermelon",
      rocket: "Rocket",
      car: "Car",
      ship: "Ship",
      bee: "Bee",
      duck: "Duck",
    };
    return map[optionId] ?? null;
  }
  if (productType === "monopoly") {
    const map: Record<string, string> = {
      ancient: "Ancient",
      space: "Space",
      nature: "Nature",
      asian: "Asian",
      european: "European",
      american: "American",
      african: "African",
    };
    if (map[optionId]) return map[optionId];
    // Custom board: productId is the theme/board id (e.g. UUID)
    return optionId;
  }
  const map: Record<string, string> =
    productType === "ludo"
      ? {
        sakura: "Sakura",
        space: "Space",
        halloween: "Halloween",
        candyland: "Candyland",
        graffiti: "Graffiti",
        royal: "Royal",
        comic: "Comic",
      }
      : {
        minimal: "Minimal",
        folk: "folk",
        neon: "Neon",
        arcade: "Arcade",
        casino: "Casino",
        royal: "Royal",
        egyptian: "Royal",
      };
  return map[optionId] ?? null;
}

const MONOPOLY_750_IDS = ["ancient", "nature", "space"];
const MONOPOLY_500_IDS = ["asian", "european", "american", "african"];

/** Price in coins for a purchasable option. Returns null if free. Custom monopoly boards cost 300. */
export function getProductPrice(
  optionId: string,
  productType: "ludo" | "uno" | "monopoly" | "token"
): number | null {
  const free = FREE_OPTION_IDS[productType] ?? [];
  if (free.includes(optionId)) return null;
  if (productType === "token") {
    return optionIdToProductName(optionId, "token") ? 300 : null;
  }
  if (productType === "ludo") {
    return ["sakura", "space", "halloween", "candyland", "graffiti", "royal", "comic"].includes(optionId) ? 500 : null;
  }
  if (productType === "monopoly") {
    if (MONOPOLY_750_IDS.includes(optionId)) return 750;
    if (MONOPOLY_500_IDS.includes(optionId)) return 500;
    // Custom board (e.g. UUID): 300 coins
    return 300;
  }
  return ["minimal", "folk", "neon", "arcade", "casino", "royal", "egyptian"].includes(optionId) ? 600 : null;
}

/** GET /api/balance - returns user's coin balance. Always returns a number (0 if null/undefined). */
export async function getBalance(): Promise<{ balance: number }> {
  const user = await getCurrentUser();
  if (!user) {
    return { balance: 0 };
  }
  const token = await user.getIdToken();
  const data = await apiGet<{ balance?: number | null }>(
    `${PAYMENTS_URL}/api/balance`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const raw = data?.balance;
  return { balance: typeof raw === "number" ? raw : 0 };
}

/**
 * Move coin balance from a guest Firebase uid into the signed-in account.
 * Call after signing into an existing Google/email account that could not be linked (same uid).
 */
export async function mergeGuestBalance(anonymousUid: string): Promise<{
  mergedCoins: number;
  newBalance: number;
}> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("You must be signed in");
  }
  const token = await user.getIdToken();
  return apiPost<{ mergedCoins: number; newBalance: number }>(
    `${PAYMENTS_URL}/api/merge-guest-balance`,
    { anonymousUid },
    { headers: { Authorization: `Bearer ${token}` } }
  );
}

/** PayPal coin plan IDs and display info. planId is sent to POST /api/checkout. */
export const PAYPAL_PURCHASE_ALL_PLAN_ID = "purchase_all";

export const PAYPAL_COIN_PLANS: Record<
  string,
  { coins: number; price: number; title: string }
> = {
  "350": { coins: 350, price: 2.99, title: "350 Coins" },
  "600": { coins: 600, price: 4.99, title: "600 Coins" },
  "1250": { coins: 1250, price: 9.99, title: "1,250 Coins" },
  "3000": { coins: 3000, price: 24.99, title: "3,000 Coins" },
  "7800": { coins: 7800, price: 49.99, title: "7,800 Coins" },
  "16000": { coins: 16000, price: 99.99, title: "16,000 Coins" },
  [PAYPAL_PURCHASE_ALL_PLAN_ID]: {
    coins: 0,
    price: 24.99,
    title: "Unlock everything",
  },
};

/** Generate a unique custom_id for PayPal order reconciliation. */
function buildCustomId(userId: string, planId: string): string {
  return `${userId}_${planId}_${Date.now()}`;
}

/** Start PayPal checkout for a coin plan. Redirects to PayPal; no return value on success. */
export async function startPayPalCheckout(planId: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("You must be signed in to make a purchase");
  }
  if (planId === PAYPAL_PURCHASE_ALL_PLAN_ID) {
    history.push(`/checkout?planId=${PAYPAL_PURCHASE_ALL_PLAN_ID}`);
    return;
  }
  const token = await user.getIdToken();
  const customId = buildCustomId(user.uid, planId);
  const data = await apiPost<{ url?: string; orderId?: string }>(
    `${PAYMENTS_URL}/api/checkout`,
    { planId, custom_id: customId },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (data?.url) {
    window.location.href = data.url;
  } else {
    throw new Error("Checkout failed");
  }
}

export interface PurchaseAllEligibility {
  eligible: boolean;
  missingCount: number;
}

export async function getPurchaseAllEligibility(): Promise<PurchaseAllEligibility> {
  const user = await getCurrentUser();
  if (!user || user.isAnonymous) {
    return { eligible: false, missingCount: 0 };
  }
  const token = await user.getIdToken();
  return apiGet<PurchaseAllEligibility>(
    `${PAYMENTS_URL}/api/purchase-all/eligibility`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
}

/**
 * Create a PayPal order for SDK flow (no redirect). Returns the PayPal order ID
 * for use with PayPalButtons createOrder. Use for in-page checkout.
 */
export async function getPayPalOrderId(planId: string): Promise<string> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("You must be signed in to make a purchase");
  }
  const token = await user.getIdToken();
  if (planId === PAYPAL_PURCHASE_ALL_PLAN_ID) {
    const data = await apiPost<{
      url?: string;
      orderId?: string;
      message?: string;
    }>(`${PAYMENTS_URL}/api/purchase-all/checkout`, {}, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const orderId = data?.orderId;
    if (!orderId) {
      throw new Error(
        typeof data?.message === "string" ? data.message : "Checkout failed"
      );
    }
    return orderId;
  }
  const customId = buildCustomId(user.uid, planId);
  const data = await apiPost<{ url?: string; orderId?: string }>(
    `${PAYMENTS_URL}/api/checkout`,
    { planId, custom_id: customId },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const orderId = data?.orderId;
  if (!orderId) {
    throw new Error(data?.url ? "Use redirect flow" : "Checkout failed");
  }
  return orderId;
}

export interface CaptureOrderResult {
  status: string;
  plan: string;
  coinsAdded: number;
  itemsGranted?: number;
  purchaseAll?: boolean;
}

/** Capture PayPal order after return from PayPal (on success page). */
export async function capturePayPalOrder(
  orderId: string
): Promise<CaptureOrderResult> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("You must be signed in");
  }
  const token = await user.getIdToken();
  return apiPost<CaptureOrderResult>(
    `${PAYMENTS_URL}/api/capture-order/${orderId}`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
}

export interface BuyResult {
  message: string;
  newBalance: number;
}

export interface BuyError {
  message: string;
  status?: number;
}

/** Extract user-friendly message from API errors (400, 401, 404, 422, etc). */
export function getPaymentErrorMessage(err: unknown): string {
  if (isApiError(err)) {
    const data = err.response?.data as { message?: string; error?: string } | undefined;
    const msg = typeof data?.message === "string" ? data.message : typeof data?.error === "string" ? data.error : null;
    if (msg) return msg;
    if (err.response?.status === 422) return "Invalid request. Please try again.";
    if (err.response?.status === 401) return "You must be signed in to make a purchase.";
    if (err.response?.status === 404) return "Product not found.";
    if (err.response?.status === 400) return "Invalid request. Please try again.";
  }
  return (err as Error)?.message || "Purchase failed";
}

/** POST /api/buy - purchase with coins. productId = backend product name (e.g. "Sakura"), productType = "ludo" | "uno" | "dice" | "monopoly". */
export async function buyWithCoins(
  productId: string,
  productType: "ludo" | "uno" | "dice" | "monopoly" | "token"
): Promise<BuyResult> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("You must be signed in to make a purchase");
  }
  const token = await user.getIdToken();
  return apiPost<BuyResult>(
    `${PAYMENTS_URL}/api/buy`,
    { productId, productType },
    { headers: { Authorization: `Bearer ${token}` } }
  );
}

/** @deprecated Use startPayPalCheckout(planId) for coin plans and navigate to /checkout. */
export async function startCheckout(productId: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) {
    return;
  }
  const token = await user.getIdToken();
  const data = await apiPost<{ url?: string }>(
    `${PAYMENTS_URL}/api/checkout`,
    { productId, userId: user.uid },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (data?.url) {
    window.location.href = data.url;
  }
}

/**
 * Build list of option IDs the user can select (free + purchased).
 * Backend returns product names; we normalize to lowercase to match option ids.
 * UNO: backend product "Royal" is stored as "royal"; app historically used option id "egyptian" for the Royal deck — we map both so existing purchases still count.
 */
const PRODUCT_NAME_TO_OPTION_IDS_UNO: Record<string, string[]> = {
  royal: ["royal", "egyptian"],
};

export function buildOwnedOptionIds(
  productType: "ludo" | "uno" | "dice" | "monopoly" | "token",
  purchasesPayload: { purchases: string[] } | { purchases: PurchaseItem[] }
): string[] {
  const free = FREE_OPTION_IDS[productType] ?? [];
  const raw = purchasesPayload.purchases;
  if (!Array.isArray(raw) || raw.length === 0) {
    return free;
  }
  const isLikelyUuid = (id: string) => id.length > 20 && id.includes("-");
  let purchased =
    typeof raw[0] === "string"
      ? (raw as string[]).map((p) => (productType === "monopoly" && isLikelyUuid(p) ? p : p.toLowerCase()))
      : (raw as PurchaseItem[]).map((p) => (productType === "monopoly" && isLikelyUuid(p.productId) ? p.productId : p.productId.toLowerCase()));
  if (productType === "uno") {
    const expanded: string[] = [];
    for (const p of purchased) {
      expanded.push(p);
      const aliases = PRODUCT_NAME_TO_OPTION_IDS_UNO[p];
      if (aliases) {
        expanded.push(...aliases);
      }
    }
    purchased = expanded;
  }
  const set = new Set<string>([...free, ...purchased]);
  return Array.from(set);
}
