import { Context, status } from "elysia";
import { db, auth } from "../firebase";

/**
 * After a guest signs into an existing Google/email account, move Firestore
 * balance from the anonymous uid into the signed-in account.
 */
export async function mergeGuestBalance(c: Context) {
  const body = c.body as { anonymousUid?: string } | null | undefined;
  const anonymousUid =
    typeof body?.anonymousUid === "string" ? body.anonymousUid.trim() : "";
  const decodedToken = (c as { decodedToken?: { uid: string } }).decodedToken;
  const permanentUid = decodedToken?.uid;

  if (!permanentUid) {
    return status(401, { error: "Unauthorized" });
  }
  if (!anonymousUid || anonymousUid === permanentUid) {
    return status(400, { error: "Invalid anonymousUid" });
  }

  try {
    const anonUser = await auth.getUser(anonymousUid);
    const isAnonymousOnly =
      anonUser.providerData.length === 1 &&
      anonUser.providerData[0]?.providerId === "anonymous";
    if (!isAnonymousOnly) {
      return status(403, { error: "Not a guest account" });
    }
  } catch {
    return status(400, { error: "Guest user not found" });
  }

  const balanceCol = db.collection("balance");
  const anonRef = balanceCol.doc(anonymousUid);
  const permRef = balanceCol.doc(permanentUid);

  let mergedCoins = 0;
  await db.runTransaction(async (tx) => {
    const anonSnap = await tx.get(anonRef);
    const permSnap = await tx.get(permRef);
    const rawAnon = anonSnap.data()?.balance;
    const rawPerm = permSnap.data()?.balance;
    const anonCoins =
      typeof rawAnon === "number"
        ? rawAnon
        : typeof rawAnon === "string"
          ? parseInt(rawAnon, 10)
          : 0;
    const permCoins =
      typeof rawPerm === "number"
        ? rawPerm
        : typeof rawPerm === "string"
          ? parseInt(rawPerm, 10)
          : 0;
    if (!Number.isFinite(anonCoins) || anonCoins <= 0) {
      return;
    }
    mergedCoins = Math.floor(anonCoins);
    tx.set(permRef, { balance: permCoins + mergedCoins }, { merge: true });
    tx.delete(anonRef);
  });

  const finalSnap = await permRef.get();
  const rawBal = finalSnap.data()?.balance;
  const newBalance =
    typeof rawBal === "number"
      ? rawBal
      : typeof rawBal === "string"
        ? parseInt(rawBal, 10)
        : 0;

  return status(200, { mergedCoins, newBalance });
}
