import "./loadEnv";

import axios from "axios";
import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { db } from "./firebase";
import { auth } from "./firebase";
import { validateEvent, WebhookVerificationError } from '@polar-sh/sdk/webhooks'
import isAuthenticated from "./middleware/isAuthenticated";
import requireRealUser from "./middleware/requireRealUser";
import { buy, getBalance, getPurchases, purchaseCheck } from "./controllers/buyControllers";
import { createOrder, captureOrder } from "./controllers/paypalController";
import { createPurchaseAllCheckout } from "./controllers/purchaseAllCheckoutController";
import { getPurchaseAllEligibility } from "./controllers/purchaseAllEligibilityController";
import { notifyPolarPaymentSuccessFireAndForget } from "./services/discordPaymentNotify";
import { submitBugReport } from "./controllers/bugReportController";
import { mergeGuestBalance } from "./controllers/mergeGuestController";

const app = new Elysia()
  .onError(({ code, error, set }) => {
    if (code === "VALIDATION") {
      set.status = 400;
      const msg = error?.message || "Invalid request";
      const details = (error as { all?: unknown[] })?.all;
      return details?.length ? { message: msg, details } : { message: msg };
    }
    throw error;
  })
  .use(
    cors({
      origin: (request) => {
        const origin = request.headers.get("origin");
        if (!origin) {
          return false;
        }
        if (
          origin == process.env.CORS_ORIGINS
        ) {
          return true;
        }
        return false; // fallback
      },
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  )
  .get("/", () => "Roule payments API")
  .post("/webhook", async ({ request, headers, set }) => {
  try {
    // Clone the request to read the body
    const clonedRequest = request.clone();
    const rawBody = await clonedRequest.text();

    const event = validateEvent(
      rawBody,
      headers as Record<string, string>,
      process.env.POLAR_WEBHOOK_SECRET!
    );


    const parsedBody = JSON.parse(rawBody);

    console.log(parsedBody.type == "order.paid");
    console.log(parsedBody.data.product.name);

    if (parsedBody.type == "order.paid") {
      if (parsedBody.data.paid == true) {
        const balanceRef = db.collection('balance').doc(parsedBody.data.customer.external_id);
        const balanceDoc = await balanceRef.get();

        const currentBalance = balanceDoc.data()?.balance || 0;
        const productValue = parseInt(
          String(parsedBody.data.product.name).split(" ")[0] ?? "",
          10
        );

        await balanceRef.set({
          balance: currentBalance + productValue,
        });

        if (Number.isFinite(productValue) && productValue > 0) {
          const productName =
            typeof parsedBody.data?.product?.name === "string"
              ? parsedBody.data.product.name
              : undefined;
          notifyPolarPaymentSuccessFireAndForget({
            userId: String(parsedBody.data.customer.external_id),
            coinsAdded: productValue,
            productName,
          });
        }
      }
    }

    return { success: true };
  } catch (error) {
    if (error instanceof WebhookVerificationError) {
      console.error("Webhook verification failed:", error);
      set.status = 401;
      return { error: "Invalid webhook signature" };
    }
    console.error("Error processing webhook:", error);
    set.status = 500;
    return { error: "Webhook processing failed" };
  }
  })
  .post("/api/bug-report", submitBugReport)
  // Coin purchases and PayPal require a real (non-anonymous) user so coins are not lost.
  .use(isAuthenticated)
  .use(requireRealUser)
  .post("/api/buy", buy)
  .post("/api/checkout", createOrder)
  .post("/api/purchase-all/checkout", createPurchaseAllCheckout)
  .get("/api/purchase-all/eligibility", getPurchaseAllEligibility)
  .post("/api/capture-order/:orderId", captureOrder)
  .post("/api/merge-guest-balance", mergeGuestBalance)
  .use(isAuthenticated)
  .get("/api/purchases/:productType", getPurchases)
  .get("/api/balance", getBalance)
  .post("/api/purchase-check", purchaseCheck);

app.compile();

const rawPort = Number(process.env.PORT);
const PORT =
  Number.isFinite(rawPort) && rawPort > 0 && rawPort < 65536 ? rawPort : 3500;

function serveOrExit() {
  try {
    Bun.serve({
      hostname: "0.0.0.0",
      port: PORT,
      fetch(req) {
        try {
          const u = new URL(req.url);
          // Bun-level log: always runs (Elysia onRequest/hooks can be skipped in some chains).
          console.log(`[http] ${req.method} ${u.pathname}${u.search}`);
        } catch {
          console.log(`[http] ${req.method} (bad URL)`);
        }
        return app.fetch(req);
      },
    });
  } catch (e: unknown) {
    const code =
      typeof e === "object" && e !== null && "code" in e
        ? String((e as { code: unknown }).code)
        : "";
    if (code === "EADDRINUSE") {
      console.error(
        `[boot] Port ${PORT} is already in use (another roule-payments / bun still running?).`
      );
      console.error(
        `[boot] Fix: close that terminal, or kill the PID. Windows examples:`
      );
      console.error(`        netstat -ano | findstr ":${PORT}"`);
      console.error(`        taskkill /PID <pid> /F`);
      console.error(
        `        Or: Get-NetTCPConnection -LocalPort ${PORT} | Select-Object OwningProcess`
      );
      console.error(
        `[boot] Or use a different port: set PORT=3501 in .env and point your frontend PAYMENTS_URL at it.`
      );
      process.exit(1);
    }
    throw e;
  }
}

serveOrExit();

console.log(
  `🦊 Listening on http://0.0.0.0:${PORT} — [http] from Bun fetch; PayPal [paypal] / [paypal:core]. Test: curl http://127.0.0.1:${PORT}/`
);
