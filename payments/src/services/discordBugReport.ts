type DiscordEmbedField = { name: string; value: string; inline?: boolean };

const MAX_EMBED_DESCRIPTION = 4096;
const MAX_FIELD_VALUE = 1024;

function tailContinuationFields(remainder: string): DiscordEmbedField[] {
  if (remainder.length === 0) return [];
  const out: DiscordEmbedField[] = [];
  for (let i = 0; i < remainder.length; i += MAX_FIELD_VALUE) {
    const part = remainder.slice(i, i + MAX_FIELD_VALUE);
    out.push({
      name: `Continued (${out.length + 1})`,
      value: part,
      inline: false,
    });
  }
  return out;
}

export type BugReportDiscordPayload = {
  description: string;
  email?: string;
  pageUrl?: string;
  userAgent?: string;
  /** Firebase Auth user id when the client sent a session */
  userId?: string;
  /** Whether that session was anonymous (informational; client-supplied). */
  authAnonymous?: boolean;
  image?: { buffer: Uint8Array; filename: string; contentType: string };
};

/**
 * Posts a rich embed (+ optional screenshot) to the bugs Discord webhook.
 * Uses multipart/form-data per Discord webhook file API.
 */
export async function postBugReportToDiscord(
  webhookUrl: string,
  payload: BugReportDiscordPayload
): Promise<void> {
  const full = payload.description;
  const head = full.slice(0, MAX_EMBED_DESCRIPTION);
  const tail = full.length > MAX_EMBED_DESCRIPTION ? full.slice(MAX_EMBED_DESCRIPTION) : "";

  const accountLine = (() => {
    if (!payload.userId) return "_No Firebase session (signed out or not sent)_";
    const uid = `\`${payload.userId}\``;
    if (payload.authAnonymous === true) return `${uid}\n*Guest / anonymous session*`;
    if (payload.authAnonymous === false) return `${uid}\n*Registered / linked account*`;
    return uid;
  })();

  const fields: DiscordEmbedField[] = [
    {
      name: "Firebase user",
      value: clampField(accountLine),
      inline: false,
    },
    {
      name: "Contact",
      value: payload.email ? `\`${payload.email}\`` : "_Not provided_",
      inline: true,
    },
    {
      name: "Page",
      value: payload.pageUrl
        ? clampField(payload.pageUrl)
        : "_Unknown_",
      inline: false,
    },
  ];

  if (payload.userAgent?.trim()) {
    fields.push({
      name: "User-Agent",
      value: clampField(payload.userAgent.trim()),
      inline: false,
    });
  }

  fields.push(...tailContinuationFields(tail));

  const embedUrl =
    payload.pageUrl && /^https?:\/\//i.test(payload.pageUrl) ? payload.pageUrl : undefined;

  const embed = {
    title: "New bug report",
    url: embedUrl,
    description: head.length > 0 ? head : "—",
    color: 0xf59e0b,
    fields,
    footer: { text: "roule.io · bug reports" },
    timestamp: new Date().toISOString(),
  };

  const body = {
    username: "roule.io Bugbot",
    avatar_url: "https://cdn.discordapp.com/embed/avatars/0.png",
    allowed_mentions: { parse: [] as string[] },
    embeds: [embed],
  };

  const discordForm = new FormData();
  discordForm.append("payload_json", JSON.stringify(body));

  if (payload.image && payload.image.buffer.byteLength > 0) {
    const blob = new Blob([payload.image.buffer], { type: payload.image.contentType });
    discordForm.append("files[0]", blob, payload.image.filename);
  }

  const res = await fetch(webhookUrl, {
    method: "POST",
    body: discordForm,
  });

  if (!res.ok) {
    const snippet = (await res.text()).slice(0, 300);
    throw new Error(`Discord webhook ${res.status}: ${snippet}`);
  }
}

function clampField(s: string): string {
  if (s.length <= MAX_FIELD_VALUE) return s;
  return s.slice(0, MAX_FIELD_VALUE - 1) + "…";
}
