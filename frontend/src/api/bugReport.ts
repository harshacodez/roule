import { PAYMENTS_URL } from "@/constants";
import { auth, getCurrentUser } from "@/firebase/firebase";

export type BugReportResult =
  | { ok: true }
  | { ok: false; message: string };

/** Attach Firebase uid + anonymous flag (from the client session, not cookies). */
async function attachFirebaseSessionToFormData(fd: FormData): Promise<void> {
  try {
    let u = auth.currentUser;
    if (!u) u = await getCurrentUser();
    if (u?.uid) {
      fd.append("userId", u.uid);
      fd.append("authAnonymous", u.isAnonymous ? "1" : "0");
    }
  } catch {
    /* reporting still works when auth is unavailable */
  }
}

/**
 * POST multipart/form-data to roule-payments. No auth — same origin/CORS as payments.
 * Automatically includes Firebase `userId` + guest flag when a session exists.
 */
export async function submitBugReport(formData: FormData): Promise<BugReportResult> {
  await attachFirebaseSessionToFormData(formData);
  const res = await fetch(`${PAYMENTS_URL}/api/bug-report`, {
    method: "POST",
    body: formData,
  });

  let data: { message?: string; ok?: boolean } = {};
  try {
    const text = await res.text();
    if (text) data = JSON.parse(text) as typeof data;
  } catch {
    /* ignore */
  }

  const message =
    typeof data.message === "string" && data.message.length > 0
      ? data.message
      : "Something went wrong. Please try again.";

  if (!res.ok) {
    return { ok: false, message };
  }

  if (data.ok === false) {
    return { ok: false, message };
  }

  return { ok: true };
}
