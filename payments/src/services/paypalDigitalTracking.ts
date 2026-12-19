import axios from "axios";

/**
 * After capture, tells PayPal the order was fulfilled without a physical carrier.
 * Uses Orders v2 POST /track (carrier OTHER + reference id as tracking_number).
 * Docs: https://developer.paypal.com/docs/tracking/orders-api/integrate/
 *
 * Failures are logged only — never throws to payment flow.
 */
export async function reportPayPalDigitalTracking(params: {
  baseUrl: string;
  accessToken: string;
  orderId: string;
  captureId: string;
  itemName: string;
  itemSku: string;
}): Promise<void> {
  const { baseUrl, accessToken, orderId, captureId, itemName, itemSku } = params;
  const trackingNumber = captureId.slice(0, 64);
  try {
    await axios.post(
      `${baseUrl}/v2/checkout/orders/${orderId}/track`,
      {
        capture_id: captureId,
        tracking_number: trackingNumber,
        carrier: "OTHER",
        carrier_name_other: "Digital goods — instant in-app delivery",
        notify_payer: false,
        items: [
          {
            name: itemName,
            quantity: "1",
            sku: itemSku,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        timeout: 15000,
      }
    );
    console.log("[paypal:track] digital fulfillment reported", { orderId, captureId });
  } catch (e: unknown) {
    const ax = e as { response?: { status?: number; data?: unknown } };
    console.error("[paypal:track] failed", {
      orderId,
      captureId,
      httpStatus: ax.response?.status,
      body: ax.response?.data,
      err: e instanceof Error ? e.message : String(e),
    });
  }
}
