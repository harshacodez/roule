import axios from "axios";

const clientId = process.env.PAYPAL_CLIENT_ID;
const secret = process.env.PAYPAL_CLIENT_SECRET;
const isSandbox = process.env.PAYPAL_MODE !== "production";
const baseUrl = isSandbox
  ? "https://api-m.sandbox.paypal.com"
  : "https://api-m.paypal.com";
const tokenUrl = `${baseUrl}/v1/oauth2/token`;
const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:5173";

const log = (msg: string, extra?: Record<string, unknown>) => {
  if (extra !== undefined) {
    console.log(`[paypal:core] ${msg}`, extra);
  } else {
    console.log(`[paypal:core] ${msg}`);
  }
};

export async function getPayPalAccessToken(): Promise<string> {
  if (!clientId?.trim() || !secret?.trim()) {
    log("getPayPalAccessToken: missing PAYPAL_CLIENT_ID or PAYPAL_CLIENT_SECRET");
  }
  const credentials = Buffer.from(`${clientId}:${secret}`).toString("base64");
  let response;
  try {
    response = await axios.post(
      tokenUrl,
      new URLSearchParams({ grant_type: "client_credentials" }),
      {
        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );
  } catch (e: unknown) {
    const ax = e as { response?: { status?: number; data?: unknown } };
    log("getPayPalAccessToken request failed", {
      httpStatus: ax.response?.status,
      body: ax.response?.data,
      err: e instanceof Error ? e.message : String(e),
    });
    throw e;
  }
  const token = response.data?.access_token;
  if (!token) {
    log("getPayPalAccessToken: no access_token in response", {
      status: response.status,
    });
    throw new Error("Failed to get PayPal access token");
  }
  log("getPayPalAccessToken ok", { sandbox: isSandbox });
  return token;
}

export async function createPayPalOrder(params: {
  amountUsd: string;
  customId: string;
  /** Single digital line item (must match SKUs used in post-capture /track). */
  digitalItem: { name: string; sku: string };
}): Promise<{ url: string; orderId: string }> {
  log("createPayPalOrder start", {
    amountUsd: params.amountUsd,
    customId: params.customId,
    sandbox: isSandbox,
    returnUrl: `${FRONTEND_URL}/success`,
    sku: params.digitalItem.sku,
  });
  const accessToken = await getPayPalAccessToken();
  const orderData = {
    intent: "CAPTURE",
    purchase_units: [
      {
        amount: {
          currency_code: "USD",
          value: params.amountUsd,
          breakdown: {
            item_total: {
              currency_code: "USD",
              value: params.amountUsd,
            },
          },
        },
        custom_id: params.customId,
        items: [
          {
            name: params.digitalItem.name,
            description: "Digital product — delivered in your roule.io account; no shipping.",
            quantity: "1",
            category: "DIGITAL_GOODS",
            sku: params.digitalItem.sku,
            unit_amount: {
              currency_code: "USD",
              value: params.amountUsd,
            },
          },
        ],
      },
    ],
    application_context: {
      shipping_preference: "NO_SHIPPING",
      user_action: "PAY_NOW",
      return_url: `${FRONTEND_URL}/success`,
      cancel_url: `${FRONTEND_URL}/cancel`,
    },
  };

  let response;
  try {
    response = await axios.post(
      `${baseUrl}/v2/checkout/orders`,
      orderData,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (e: unknown) {
    const ax = e as { response?: { status?: number; data?: unknown } };
    log("createPayPalOrder PayPal API error", {
      httpStatus: ax.response?.status,
      body: ax.response?.data,
      err: e instanceof Error ? e.message : String(e),
    });
    throw e;
  }

  if (response.status !== 201) {
    log("createPayPalOrder failed: status not 201", {
      status: response.status,
      data: response.data,
    });
    throw new Error("Failed to create order");
  }

  const orderJson = response.data;
  const approvalUrl = orderJson.links?.find(
    (link: { rel: string }) => link.rel === "approve"
  )?.href;

  if (!approvalUrl) {
    log("createPayPalOrder failed: no approve link", {
      orderId: orderJson.id,
      links: orderJson.links,
    });
    throw new Error("No approval URL in order response");
  }

  log("createPayPalOrder ok", { orderId: orderJson.id });
  return { url: approvalUrl, orderId: orderJson.id };
}
