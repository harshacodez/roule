import { Context } from "elysia";
import { db } from "../firebase";
import { countMissingCatalogSkus } from "../services/catalogPurchases";

/** Returns whether the user can still buy the $24.99 unlock-all bundle. */
export const getPurchaseAllEligibility = async (c: Context) => {
  const decodedToken = (c as { decodedToken?: { uid: string } }).decodedToken;
  if (!decodedToken?.uid) {
    c.set.status = 401;
    return { message: "Unauthorized" };
  }

  const snap = await db.collection("purchases").doc(decodedToken.uid).get();
  const missingCount = countMissingCatalogSkus(snap.data()?.purchases);

  return {
    eligible: missingCount > 0,
    missingCount,
  };
};
