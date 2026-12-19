import { Context } from "elysia";
import axios from "axios"

const PAYMENT_URL = process.env.POLAR_URL
const FRONTEND_URL = process.env.FRONTEND_URL

export const checkout = async (c: Context) => {
  const { productId, userId } = c.body as { productId: string; userId: string };
  const decodedToken = (c as any).decodedToken;
  try {
    const resp = await axios.post(
      `${PAYMENT_URL}/checkouts`,
      {
        product_id: productId,
        success_url: `${FRONTEND_URL}/success`,
        cancel_url: `${FRONTEND_URL}/cancel`,
        external_customer_id: decodedToken.uid,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.POLAR_ACCESS_TOKEN}`,
        },
      }
    );


    const data = resp.data;

    return {
      url: data.url,
    };
  } catch (error: unknown) {
    const ax = error as { response?: { data?: unknown; status?: number } };
    const status = ax?.response?.status ?? 500;
    const data = ax?.response?.data;
    c.set.status = status >= 400 && status < 600 ? status : 500;
    const msg = typeof data === "object" && data !== null && "message" in data
      ? String((data as { message?: unknown }).message)
      : typeof data === "string"
        ? data
        : "Checkout failed";
    return { message: msg || "Checkout failed" };
  }
}