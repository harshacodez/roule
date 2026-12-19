import axios from "axios";

const WEBHOOK_URL = process.env.DISCORD_PAYMENT_WEBHOOK_URL;

type DiscordEmbedField = { name: string; value: string; inline?: boolean };

/**
 * Posts a rich message to a Discord channel webhook.
 * Set DISCORD_PAYMENT_WEBHOOK_URL in the environment (server-side only).
 * Failures are logged; they never throw to callers.
 */
export async function postDiscordPaymentEmbed(fields: DiscordEmbedField[], title: string): Promise<void> {
  if (!WEBHOOK_URL?.trim()) {
    console.log(
      "[discordPaymentNotify] DISCORD_PAYMENT_WEBHOOK_URL not set; skipping Discord post"
    );
    return;
  }
  try {
    console.log("[discordPaymentNotify] posting webhook…", { title });
    await axios.post(
      WEBHOOK_URL.trim(),
      {
        embeds: [
          {
            title,
            color: 0x57f287,
            fields,
            footer: { text: "roule.io · payments" },
            timestamp: new Date().toISOString(),
          },
        ],
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 8000,
      }
    );
    console.log("[discordPaymentNotify] webhook ok");
  } catch (e) {
    console.error("[discordPaymentNotify] webhook failed", e);
  }
}

export function notifyPayPalPaymentSuccessFireAndForget(payload: {
  userId: string;
  orderId: string;
  planId: string;
  priceUsd: number;
  fulfillment: "coins" | "catalog";
  coinsAdded: number;
  itemsGranted?: number;
  sandbox: boolean;
}): void {
  const lines: DiscordEmbedField[] = [
    { name: "Channel", value: "PayPal", inline: true },
    { name: "Environment", value: payload.sandbox ? "Sandbox" : "Production", inline: true },
    { name: "Amount", value: `USD ${payload.priceUsd.toFixed(2)}`, inline: true },
    { name: "Plan", value: payload.planId, inline: true },
    {
      name: "Fulfillment",
      value: payload.fulfillment === "catalog" ? "Unlock-all catalog" : "Coins",
      inline: true,
    },
    { name: "User ID", value: `\`${payload.userId}\``, inline: false },
    { name: "PayPal order", value: `\`${payload.orderId}\``, inline: false },
  ];
  if (payload.fulfillment === "coins") {
    lines.push({
      name: "Coins credited",
      value: String(payload.coinsAdded),
      inline: true,
    });
  } else if (typeof payload.itemsGranted === "number") {
    lines.push({
      name: "Items granted",
      value: String(payload.itemsGranted),
      inline: true,
    });
  }
  console.log("[discordPaymentNotify] notifyPayPalPaymentSuccessFireAndForget", {
    planId: payload.planId,
    orderId: payload.orderId,
  });
  void postDiscordPaymentEmbed(lines, "Successful payment");
}

export function notifyPolarPaymentSuccessFireAndForget(payload: {
  userId: string;
  coinsAdded: number;
  productName?: string;
}): void {
  const lines: DiscordEmbedField[] = [
    { name: "Channel", value: "Polar", inline: true },
    { name: "Coins credited", value: String(payload.coinsAdded), inline: true },
    { name: "User ID", value: `\`${payload.userId}\``, inline: false },
  ];
  if (payload.productName) {
    lines.push({ name: "Product", value: payload.productName.slice(0, 256), inline: false });
  }
  void postDiscordPaymentEmbed(lines, "Successful payment");
}
