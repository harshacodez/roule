/**
 * Server-side sanitization for user-submitted bug reports before Discord.
 */

const URL_SAFE_MAX = 2048;

/** Remove C0 control chars except tab/newline; strip other problematic Unicode. */
export function stripControlAndFormatChars(input: string): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\u202e|\u200f|\u200e/g, "");
}

/**
 * Break Discord mention / ping patterns so reports cannot ping roles, @everyone, or users.
 * (Combined with allowed_mentions: { parse: [] } on the webhook payload.)
 */
export function neutralizeDiscordPings(text: string): string {
  return text
    .replace(/@everyone/gi, "@\u200beveryone")
    .replace(/@here/gi, "@\u200bhere")
    .replace(/<@!?(\d{5,25})>/g, "[user]")
    .replace(/<#(\d{5,25})>/g, "[channel]")
    .replace(/<@&(\d{5,25})>/g, "[role]");
}

export function normalizeWhitespace(text: string): string {
  return text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
}

export function clampString(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max - 1) + "…";
}

export function sanitizeDescription(raw: string, maxLen: number): string {
  const normalized = normalizeWhitespace(stripControlAndFormatChars(raw));
  return clampString(neutralizeDiscordPings(normalized), maxLen);
}

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

export function sanitizeOptionalEmail(raw: string | undefined, maxLen: number): string | undefined {
  if (raw === undefined) return undefined;
  const t = normalizeWhitespace(stripControlAndFormatChars(raw));
  if (t.length === 0) return undefined;
  const clipped = t.slice(0, Math.min(maxLen, 254));
  if (!EMAIL_RE.test(clipped)) return undefined;
  return clipped;
}

/** True when the user typed something in the email field but it is not a valid address. */
export function emailProvidedButInvalid(raw: string | undefined): boolean {
  if (raw === undefined || typeof raw !== "string") return false;
  const t = normalizeWhitespace(stripControlAndFormatChars(raw));
  if (t.length === 0) return false;
  return sanitizeOptionalEmail(raw, 254) === undefined;
}

export function sanitizeOptionalPageUrl(raw: string | undefined): string | undefined {
  if (raw === undefined) return undefined;
  const t = normalizeWhitespace(stripControlAndFormatChars(raw));
  if (t.length === 0) return undefined;
  let url: URL;
  try {
    url = new URL(t);
  } catch {
    return undefined;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
  const href = url.href;
  return href.length > URL_SAFE_MAX ? href.slice(0, URL_SAFE_MAX - 1) + "…" : href;
}

const SAFE_FILENAME_RE = /^[a-zA-Z0-9._-]+$/;

export function sanitizeImageFilename(name: string | undefined, fallbackExt: string): string {
  const base = (name ?? "screenshot").split(/[/\\]/).pop() ?? "screenshot";
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  const stem = cleaned.length > 0 ? cleaned : "screenshot";
  if (SAFE_FILENAME_RE.test(stem) && stem.includes(".")) return stem;
  const ext = fallbackExt.replace(/[^a-z0-9]/gi, "") || "png";
  return `${stem}.${ext}`;
}

/** Firebase Auth UIDs are alphanumeric strings (typical length ~28). */
const FIREBASE_UID_RE = /^[a-zA-Z0-9]{6,128}$/;

export function sanitizeOptionalUserId(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const t = stripControlAndFormatChars(raw).trim();
  if (t.length === 0) return undefined;
  if (!FIREBASE_UID_RE.test(t)) return undefined;
  return t;
}

export function sanitizeAuthAnonymousFlag(raw: unknown): boolean | undefined {
  if (raw === "1" || raw === "true") return true;
  if (raw === "0" || raw === "false") return false;
  return undefined;
}

export function sniffImage(buffer: Uint8Array): { mime: string; ext: string } | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { mime: "image/png", ext: "png" };
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x38) {
    return { mime: "image/gif", ext: "gif" };
  }
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return { mime: "image/webp", ext: "webp" };
  }
  return null;
}
