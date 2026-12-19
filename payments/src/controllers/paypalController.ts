import { Context } from "elysia";
import axios from "axios";
import { db } from "../firebase";
import { plans, PURCHASE_ALL_PLAN_ID } from "../data";
import {
  countMissingCatalogSkus,
  mergeCatalogPurchases,
} from "../services/catalogPurchases";
import {
  createPayPalOrder,
  getPayPalAccessToken,
} from "./paypalOrderCore";
import { notifyPayPalPaymentSuccessFireAndForget } from "../services/discordPaymentNotify";
import { reportPayPalDigitalTracking } from "../services/paypalDigitalTracking";
import { paypalDigitalLineItem } from "../services/paypalPlanDigitalItem";

const isSandbox = process.env.PAYPAL_MODE !== "production";
const baseUrl = isSandbox
  ? "https://api-m.sandbox.paypal.com"
  : "https://api-m.paypal.com";

const log = (msg: string, extra?: Record<string, unknown>) => {
  if (extra !== undefined) {
    console.log(`[paypal] ${msg}`, extra);
  } else {
    console.log(`[paypal] ${msg}`);
  }
};

interface CaptureClientPayload {
  status: string;
  plan: string;
  coinsAdded: number;
  itemsGranted?: number;
  purchaseAll?: boolean;
}

/**
 * Create a PayPal order (checkout). Returns { url, orderId }.
 * Body: { planId, custom_id? }. User is taken from decodedToken.uid.
 */
export const createOrder = async (c: Context) => {
  const body = (c.body as { planId?: string; custom_id?: string }) ?? {};
  const { planId, custom_id: customIdFromBody } = body;
  const decodedToken = (c as { decodedToken?: { uid: string } }).decodedToken;

  if (!planId || typeof planId !== "string") {
    log("createOrder rejected: bad planId");
    c.set.status = 400;
    return { message: "Missing or invalid planId" };
  }
  if (!decodedToken?.uid) {
    log("createOrder rejected: unauthorized");
    c.set.status = 401;
    return { message: "Unauthorized" };
  }

  const plan = plans.find((p) => p.id === planId);
  if (!plan) {
    log("createOrder rejected: plan not found", { planId });
    c.set.status = 400;
    return { message: "Plan not found" };
  }

  if (plan.id === PURCHASE_ALL_PLAN_ID) {
    log("createOrder rejected: purchase_all must use /api/purchase-all/checkout");
    c.set.status = 400;
    return {
      message:
        "Use POST /api/purchase-all/checkout for the unlock-all bundle.",
    };
  }

  const amountUsd = plan.priceUsd.toFixed(2);
  const customId =
    typeof customIdFromBody === "string" && customIdFromBody.trim() !== ""
      ? customIdFromBody.trim()
      : `${decodedToken.uid}|${planId}`;

  log("createOrder start", {
    planId,
    amountUsd,
    sandbox: isSandbox,
    userId: decodedToken.uid,
  });

  try {
    const digitalItem = paypalDigitalLineItem(plan);
    const out = await createPayPalOrder({ amountUsd, customId, digitalItem });
    log("createOrder ok", { orderId: out.orderId, planId });
    return out;
  } catch (error: unknown) {
    const ax = error as { response?: { data?: unknown; status?: number } };
    const status = ax?.response?.status ?? 500;
    const data = ax?.response?.data;
    log("createOrder failed", {
      planId,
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

function parseCustomId(customId: string): { userId: string; planId: string } | null {
  if (customId.includes("|")) {
    const segs = customId.split("|");
    const userId = segs[0]?.trim() ?? "";
    const planId = segs[1]?.trim() ?? "";
    if (userId && planId) return { userId, planId };
    return null;
  }
  const parts = customId.split("_");
  if (parts.length >= 3) {
    const userId = parts[0] ?? "";
    const planId = parts[1] ?? "";
    if (userId && planId) return { userId, planId };
  }
  return null;
}

/**
 * Capture a PayPal order after user approval. Fulfills coins or catalog bundle.
 */
export const captureOrder = async (c: Context) => {
  const { orderId } = c.params as { orderId: string };
  const decodedToken = (c as { decodedToken?: { uid: string } }).decodedToken;

  if (!orderId) {
    log("captureOrder rejected: missing orderId param");
    c.set.status = 400;
    return { message: "Missing orderId" };
  }
  if (!decodedToken?.uid) {
    log("captureOrder rejected: unauthorized", { orderId });
    c.set.status = 401;
    return { message: "Unauthorized" };
  }

  const fulfillRef = db.collection("paypalFulfillments").doc(orderId);

  try {
    log("captureOrder start", {
      orderId,
      authUid: decodedToken.uid,
      sandbox: isSandbox,
    });

    const existing = await fulfillRef.get();
    if (existing.exists) {
      const data = existing.data();
      if (decodedToken.uid !== data?.userId) {
        log("captureOrder rejected: fulfillment belongs to other user", {
          orderId,
          authUid: decodedToken.uid,
          fulfillmentUserId: data?.userId,
        });
        c.set.status = 403;
        return { message: "Order belongs to another account" };
      }
      const payload = data?.clientPayload as CaptureClientPayload | undefined;
      if (payload) {
        log("captureOrder idempotent: returning stored fulfillment", {
          orderId,
          plan: payload.plan,
          coinsAdded: payload.coinsAdded,
        });
        return payload;
      }
      log("captureOrder warn: fulfillment doc exists but no clientPayload", {
        orderId,
      });
    }

    log("captureOrder calling PayPal capture API", { orderId });
    const accessToken = await getPayPalAccessToken();
    const response = await axios.post(
      `${baseUrl}/v2/checkout/orders/${orderId}/capture`,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.status !== 201) {
      log("captureOrder PayPal response not 201", {
        orderId,
        status: response.status,
        data: response.data,
      });
      c.set.status = 500;
      return {
        message: "Failed to capture order",
        response: response.data ?? response.statusText,
      };
    }

    const orderJson = response.data;
    const purchaseUnit = orderJson.purchase_units?.[0];
    const capture = purchaseUnit?.payments?.captures?.[0];
    const customId = capture?.custom_id ?? purchaseUnit?.custom_id;
    const orderStatus = orderJson.status;

    log("captureOrder PayPal capture response", {
      orderId,
      orderStatus,
      customId: typeof customId === "string" ? customId : null,
      captureId: capture?.id,
      amount: capture?.amount,
    });

    if (orderStatus !== "COMPLETED" || !capture) {
      log("captureOrder rejected: not COMPLETED or missing capture object", {
        orderId,
        orderStatus,
      });
      c.set.status = 500;
      return { message: "Capture not completed", status: orderStatus };
    }

    if (!customId || typeof customId !== "string") {
      log("captureOrder rejected: missing custom_id on PayPal capture", {
        orderId,
      });
      c.set.status = 500;
      return { message: "Missing custom_id on order" };
    }

    const parsed = parseCustomId(customId);
    if (!parsed) {
      log("captureOrder rejected: parseCustomId failed", {
        orderId,
        customId,
      });
      c.set.status = 500;
      return { message: "Invalid custom_id format" };
    }

    const { userId, planId } = parsed;
    if (decodedToken.uid !== userId) {
      log("captureOrder rejected: custom_id user !== auth user", {
        orderId,
        customIdUserId: userId,
        authUid: decodedToken.uid,
      });
      c.set.status = 403;
      return { message: "Order does not match signed-in user" };
    }

    const plan = plans.find((p) => p.id === planId);
    if (!plan) {
      log("captureOrder rejected: planId not in catalog", { orderId, planId });
      c.set.status = 500;
      return { message: "Plan not found for custom_id" };
    }

    const currency = capture.amount?.currency_code;
    const valueRaw = capture.amount?.value;
    const valueStr =
      typeof valueRaw === "string"
        ? valueRaw
        : valueRaw != null
          ? String(valueRaw)
          : "";
    if (currency !== "USD" || !valueStr) {
      log("captureOrder rejected: bad currency/amount", {
        orderId,
        currency,
        valueStr,
      });
      c.set.status = 400;
      return { message: "Invalid capture currency or amount" };
    }
    const expected = plan.priceUsd.toFixed(2);
    if (valueStr !== expected) {
      log("captureOrder rejected: amount mismatch", {
        orderId,
        planId,
        expectedUsd: expected,
        capturedUsd: valueStr,
      });
      c.set.status = 400;
      return { message: "Paid amount does not match catalog price" };
    }

    const captureIdForTracking =
      typeof capture.id === "string" ? capture.id : "";

    let clientPayload: CaptureClientPayload | undefined;
    const checkoutLogRef = db.collection("checkouts").doc();
    let recordedNewPayPalFulfillment = false;

    await db.runTransaction(async (tx) => {
      const snap = await tx.get(fulfillRef);
      if (snap.exists) {
        const prior = snap.data()?.clientPayload as CaptureClientPayload | undefined;
        const priorUid = snap.data()?.userId as string | undefined;
        if (prior && priorUid === userId) {
          log("captureOrder tx: fulfillment already written (concurrent); using prior", {
            orderId,
            plan: prior.plan,
          });
          clientPayload = prior;
          return;
        }
        throw new Error("CONFLICT_FULFILLMENT");
      }

      recordedNewPayPalFulfillment = true;
      log("captureOrder tx: recording new fulfillment", {
        orderId,
        planId,
        fulfillment: plan.fulfillment,
      });

      if (plan.fulfillment === "catalog") {
        const purchaseRef = db.collection("purchases").doc(userId);
        const purchaseSnap = await tx.get(purchaseRef);
        const grantedAt = new Date();
        const itemsGranted = countMissingCatalogSkus(
          purchaseSnap.data()?.purchases
        );
        const merged = mergeCatalogPurchases(
          purchaseSnap.data()?.purchases,
          grantedAt
        );

        tx.set(purchaseRef, { purchases: merged }, { merge: true });

        clientPayload = {
          status: "COMPLETED",
          plan: planId,
          coinsAdded: 0,
          itemsGranted,
          purchaseAll: true,
        };
      } else {
        const balanceRef = db.collection("balance").doc(userId);
        const balanceSnap = await tx.get(balanceRef);
        const currentBalance = balanceSnap.data()?.balance ?? 0;
        const newBalance = currentBalance + plan.coins;

        tx.set(balanceRef, { balance: newBalance });

        clientPayload = {
          status: "COMPLETED",
          plan: planId,
          coinsAdded: plan.coins,
        };
      }

      tx.set(fulfillRef, {
        userId,
        orderId,
        planId,
        fulfillment: plan.fulfillment,
        priceUsd: plan.priceUsd,
        createdAt: new Date(),
        clientPayload,
      });

      tx.set(checkoutLogRef, {
        userId,
        orderId,
        planId,
        priceUsd: plan.priceUsd,
        coinsAdded: plan.fulfillment === "coins" ? plan.coins : 0,
        fulfillment: plan.fulfillment,
        status: orderStatus,
        createdAt: new Date(),
      });
    });

    if (!clientPayload) {
      log("captureOrder failed: no clientPayload after transaction", { orderId });
      c.set.status = 500;
      return { message: "Fulfillment failed" };
    }

    log("captureOrder success", {
      orderId,
      planId,
      newFulfillment: recordedNewPayPalFulfillment,
      coinsAdded: clientPayload.coinsAdded,
      itemsGranted: clientPayload.itemsGranted,
      purchaseAll: clientPayload.purchaseAll,
    });

    if (recordedNewPayPalFulfillment) {
      log("captureOrder scheduling Discord notify", { orderId, planId });
      notifyPayPalPaymentSuccessFireAndForget({
        userId,
        orderId,
        planId,
        priceUsd: plan.priceUsd,
        fulfillment: plan.fulfillment,
        coinsAdded: clientPayload.coinsAdded,
        itemsGranted: clientPayload.itemsGranted,
        sandbox: isSandbox,
      });
      if (captureIdForTracking) {
        const line = paypalDigitalLineItem(plan);
        void reportPayPalDigitalTracking({
          baseUrl,
          accessToken,
          orderId,
          captureId: captureIdForTracking,
          itemName: line.name,
          itemSku: line.sku,
        });
      }
    } else {
      log("captureOrder skip Discord (not a new fulfillment record)", { orderId });
    }

    return clientPayload;
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.message === "CONFLICT_FULFILLMENT"
    ) {
      log("captureOrder conflict: fulfillment doc mismatch", { orderId });
      c.set.status = 409;
      return { message: "Order fulfillment conflict" };
    }
    const ax = error as { response?: { data?: unknown; status?: number } };
    const status = ax?.response?.status ?? 500;
    const data = ax?.response?.data;
    log("captureOrder error", {
      orderId,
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
          : "Capture failed";
    return { message: msg || "Capture failed" };
  }
};
