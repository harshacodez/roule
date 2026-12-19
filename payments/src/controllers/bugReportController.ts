import type { Context } from "elysia";
import {
  emailProvidedButInvalid,
  sanitizeAuthAnonymousFlag,
  sanitizeDescription,
  sanitizeImageFilename,
  sanitizeOptionalEmail,
  sanitizeOptionalPageUrl,
  sanitizeOptionalUserId,
  sniffImage,
} from "../helpers/sanitizeBugReport";
import {
  postBugReportToDiscord,
  type BugReportDiscordPayload,
} from "../services/discordBugReport";

const MIN_DESC = 12;
const MAX_DESC = 4000;
const MAX_FILE_BYTES = 4 * 1024 * 1024;

/**
 * POST multipart/form-data: description (required), email?, pageUrl?, screenshot? (image file).
 * Public endpoint — no auth. Delivers sanitized content to DISCORD_BUGS_WEBHOOK.
 */
export const submitBugReport = async (c: Context) => {
  const webhook = process.env.DISCORD_BUGS_WEBHOOK?.trim();
  if (!webhook) {
    c.set.status = 503;
    return { ok: false as const, message: "Bug reports are temporarily unavailable." };
  }

  let fd: FormData;
  try {
    fd = await c.request.formData();
  } catch {
    c.set.status = 400;
    return { ok: false as const, message: "Invalid form data." };
  }

  const rawDesc = fd.get("description");
  if (typeof rawDesc !== "string") {
    c.set.status = 400;
    return { ok: false as const, message: "Description is required." };
  }

  const description = sanitizeDescription(rawDesc, MAX_DESC);
  if (description.length < MIN_DESC) {
    c.set.status = 400;
    return {
      ok: false as const,
      message: `Please describe the issue in at least ${MIN_DESC} characters.`,
    };
  }

  const rawEmail = fd.get("email");
  if (typeof rawEmail === "string" && emailProvidedButInvalid(rawEmail)) {
    c.set.status = 400;
    return {
      ok: false as const,
      message: "Please enter a valid email address or leave the field blank.",
    };
  }
  const email =
    typeof rawEmail === "string" ? sanitizeOptionalEmail(rawEmail, 254) : undefined;

  const rawPage = fd.get("pageUrl");
  const pageUrl =
    typeof rawPage === "string" ? sanitizeOptionalPageUrl(rawPage) : undefined;

  const userAgent = c.request.headers.get("user-agent")?.trim().slice(0, 512) || undefined;

  const rawUserId = fd.get("userId");
  const userId = sanitizeOptionalUserId(rawUserId);
  const authAnonymous = sanitizeAuthAnonymousFlag(fd.get("authAnonymous"));

  const shot = fd.get("screenshot");
  let image: BugReportDiscordPayload["image"];
  if (shot instanceof File && shot.size > 0) {
    if (shot.size > MAX_FILE_BYTES) {
      c.set.status = 400;
      return { ok: false as const, message: "Screenshot must be 4 MB or smaller." };
    }
    const buf = new Uint8Array(await shot.arrayBuffer());
    const sniffed = sniffImage(buf);
    if (!sniffed) {
      c.set.status = 400;
      return {
        ok: false as const,
        message: "Screenshot must be a PNG, JPEG, GIF, or WebP image.",
      };
    }
    image = {
      buffer: buf,
      filename: sanitizeImageFilename(shot.name, sniffed.ext),
      contentType: sniffed.mime,
    };
  }

  try {
    await postBugReportToDiscord(webhook, {
      description,
      email,
      pageUrl,
      userAgent,
      userId,
      authAnonymous,
      image,
    });
    console.log("[bug-report] delivered to Discord", {
      hasEmail: Boolean(email),
      hasImage: Boolean(image),
      hasUserId: Boolean(userId),
    });
  } catch (e) {
    console.error("[bug-report] Discord webhook failed", e);
    c.set.status = 502;
    return {
      ok: false as const,
      message: "Could not deliver your report. Please try again in a few minutes.",
    };
  }

  return { ok: true as const };
};
