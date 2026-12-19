import { Context } from "elysia";
import { db } from "../firebase";
import { PURCHASE_ALL_PLAN_ID, plans } from "../data";
import { countMissingCatalogSkus } from "../services/catalogPurchases";
import { createPayPalOrder } from "./paypalOrderCore";
import { paypalDigitalLineItem } from "../services/paypalPlanDigitalItem";

const log = (msg: string, extra?: Record<string, unknown>) => {
  if (extra !== undefined) {
    console.log(`[paypal:purchase-all] ${msg}`, extra);
  } else {
    console.log(`[paypal:purchase-all] ${msg}`);
  }
};

/**
 * Starts PayPal checkout for the $24.99 "unlock entire catalog" bundle.
 * Body optional: { custom_id?: string } — otherwise server builds custom_id.
 */
export const createPurchaseAllCheckout = async (c: Context) => {
  const decodedToken = (c as { decodedToken?: { uid: string } }).decodedToken;
  if (!decodedToken?.uid) {
    log("checkout rejected: unauthorized");
    c.set.status = 401;
    return { message: "Unauthorized" };
  }

  const uid = decodedToken.uid;
  const purchasesSnap = await db.collection("purchases").doc(uid).get();
  const missing = countMissingCatalogSkus(purchasesSnap.data()?.purchases);
  if (missing === 0) {
    log("checkout rejected: user already owns full catalog", { uid });
    c.set.status = 400;
    return {
      message: "You already own every unlock in this bundle.",
    };
  }

  const plan = plans.find((p) => p.id === PURCHASE_ALL_PLAN_ID);
  if (!plan || plan.fulfillment !== "catalog") {
    log("checkout failed: purchase_all plan missing or wrong fulfillment type");
    c.set.status = 500;
    return { message: "Purchase-all plan misconfigured" };
  }

  const body = (c.body as { custom_id?: string } | null | undefined) ?? {};
  const customIdFromBody = body.custom_id;
  const customId =
    typeof customIdFromBody === "string" && customIdFromBody.trim() !== ""
      ? customIdFromBody.trim()
      : `${uid}|${PURCHASE_ALL_PLAN_ID}|${Date.now()}`;

  log("checkout start", { uid, missingSkus: missing, customId });

  try {
    const digitalItem = paypalDigitalLineItem(plan);
    const out = await createPayPalOrder({
      amountUsd: plan.priceUsd.toFixed(2),
      customId,
      digitalItem,
    });
    log("checkout ok", { orderId: out.orderId, uid });
    return out;
  } catch (error: unknown) {
    const ax = error as { response?: { data?: unknown; status?: number } };
    const status = ax?.response?.status ?? 500;
    const data = ax?.response?.data;
    log("checkout failed", {
      uid,
      httpStatus: status,
      paypalBody: data,
      err: error instanceof Error ? error.message : String(error),
    });
    c.set.status = status >= 400 && status < 600 ? status : 500;
    const msg =
      typeof data === "object" &&
      data !== null &&
      "message" in data
        ? String((data as { message?: unknown }).message)
        : typeof data === "string"
          ? data
          : "Checkout failed";
    return { message: msg || "Checkout failed" };
  }
};
