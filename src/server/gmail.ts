import { z } from "zod";
import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { Store, now } from "./db.js";
import { readCredential, saveCredential } from "./security.js";
import { addTransaction, parseTransactionAlert } from "./money.js";
export const gmailDefaults = {
  from: new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10),
  to: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  senders: [] as string[],
  categories: [
    "Transaction alerts",
    "Job alerts",
    "Application updates",
    "Interview invitations",
    "Other review",
  ],
  enabled: false,
};
export type Fetcher = typeof fetch;
export function oauthClient(s: Store) {
  if (process.env.GOOGLE_CLIENT_ID)
    return {
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
    };
  return readCredential(s, "gmailClient");
}
export function clientConfigured(s: Store) {
  return (
    !!process.env.GOOGLE_CLIENT_ID ||
    !!s.db
      .prepare("SELECT name FROM credentials WHERE name='gmailClient'")
      .get()
  );
}
export function configureClient(s: Store, input: unknown) {
  if (process.env.GOOGLE_CLIENT_ID)
    throw new Error(
      "The OAuth client is configured through environment variables. Update it there.",
    );
  if (s.setting<any>("gmailStatus", {}).connected)
    throw new Error("Disconnect Gmail before replacing its OAuth client.");
  const parsed = z
    .object({
      installed: z.object({
        client_id: z
          .string()
          .max(300)
          .regex(/^[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/),
        client_secret: z.string().min(1).max(300),
      }),
    })
    .safeParse(input);
  if (!parsed.success)
    throw new Error(
      "Choose the original Desktop app OAuth JSON downloaded from Google. Web clients and service-account keys are not supported.",
    );
  saveCredential(s, "gmailClient", parsed.data.installed);
  s.set("oauth", null);
  s.audit("gmail.client-configured", "settings");
  return { configured: true };
}
export function authStart(s: Store, redirect: string) {
  if (!oauthClient(s)?.client_id)
    throw new Error(
      "Complete the Gmail setup steps in Settings and upload your Google Desktop OAuth JSON there.",
    );
  const state = randomBytes(32).toString("hex"),
    verifier = randomBytes(32).toString("base64url");
  s.set("oauth", { state, verifier, expires: Date.now() + 600000 });
  const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  u.search = new URLSearchParams({
    client_id: oauthClient(s).client_id,
    redirect_uri: redirect,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/gmail.readonly",
    access_type: "offline",
    prompt: "consent",
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  }).toString();
  return u.toString();
}
export async function authFinish(
  s: Store,
  code: string,
  state: string,
  redirect: string,
) {
  const session = s.setting<any>("oauth", null);
  s.set("oauth", null);
  if (
    !session ||
    session.expires < Date.now() ||
    state.length !== session.state.length ||
    !timingSafeEqual(Buffer.from(state), Buffer.from(session.state))
  )
    throw new Error(
      "OAuth session expired or invalid. Start connection again.",
    );
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: oauthClient(s)?.client_id || "",
      client_secret: oauthClient(s)?.client_secret || "",
      code,
      code_verifier: session.verifier,
      redirect_uri: redirect,
      grant_type: "authorization_code",
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok)
    throw new Error(
      "Google refused authorization. Check Desktop client configuration and test-user access.",
    );
  const data = await response.json();
  if (!data.refresh_token)
    throw new Error(
      "No refresh token received. Revoke existing grant and reconnect with offline consent.",
    );
  saveCredential(s, "gmail", {
    ...data,
    expires: Date.now() + data.expires_in * 1000,
  });
  s.set("gmail", { ...s.setting("gmail", gmailDefaults), enabled: true });
  s.set("gmailStatus", { connected: true, lastSync: null, error: null });
}
export async function gmailRequest(
  s: Store,
  path: string,
  fetcher: Fetcher = fetch,
) {
  const day = new Date().toISOString().slice(0, 10);
  const quota = s.setting<any>("gmailDailyRequests", { day, count: 0 });
  if (quota.day !== day) {
    quota.day = day;
    quota.count = 0;
  }
  if (quota.count >= 2000)
    throw new Error(
      "Local Gmail daily request cap reached (2,000). Synchronization resumes after UTC midnight.",
    );
  quota.count++;
  s.set("gmailDailyRequests", quota);
  let token = readCredential(s, "gmail");
  if (!token) throw new Error("Gmail is disconnected. Connect in Settings.");
  if (token.expires < Date.now() + 60000) {
    const r = await fetcher("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        client_id: oauthClient(s)?.client_id || "",
        client_secret: oauthClient(s)?.client_secret || "",
        refresh_token: token.refresh_token,
        grant_type: "refresh_token",
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!r.ok)
      throw new Error(
        "Gmail refresh failed. Reconnect; Google testing grants may expire after seven days.",
      );
    const data = await r.json();
    token = { ...token, ...data, expires: Date.now() + data.expires_in * 1000 };
    saveCredential(s, "gmail", token);
  }
  const r = await fetcher(
    "https://gmail.googleapis.com/gmail/v1/users/me/" + path,
    {
      headers: { Authorization: `Bearer ${token.access_token}` },
      signal: AbortSignal.timeout(20000),
    },
  );
  if (!r.ok) {
    const error = new Error(
      `Gmail HTTP ${r.status}. ${r.status === 401 ? "Reconnect your account." : r.status === 429 ? "Rate limited; background retry is scheduled." : "Check API access in Google Cloud."}`,
    ) as Error & { status: number };
    error.status = r.status;
    throw error;
  }
  return r.json();
}
export function classify(text: string) {
  if (/interview|schedule a call|meet with.*team/i.test(text))
    return "Interview invitations";
  if (
    /application.*(?:received|update|status)|regret to inform|not.*moving forward/i.test(
      text,
    )
  )
    return "Application updates";
  if (/debited|credited|transaction|refund|payment|purchase/i.test(text))
    return "Transaction alerts";
  if (/job alert|jobs for you|hiring|vacancy|new jobs/i.test(text))
    return "Job alerts";
  return "Other review";
}
export function plainBody(part: any): string {
  if (part.mimeType === "text/plain" && part.body?.data)
    return Buffer.from(part.body.data, "base64url").toString("utf8");
  const parts = (part.parts || []).map(plainBody).filter(Boolean);
  if (parts.length) return parts.join("\n");
  if (part.mimeType === "text/html" && part.body?.data)
    return Buffer.from(part.body.data, "base64url")
      .toString("utf8")
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&");
  return "";
}
export function ingestMessage(s: Store, message: any, config = gmailDefaults) {
  if (s.key("gmail", message.id)) return { duplicate: true };
  const headers = message.payload?.headers || [];
  const header = (n: string) =>
    headers.find((h: any) => h.name.toLowerCase() === n)?.value || "";
  const sender = header("from");
  const address = (sender.match(/<([^>]+)>/)?.[1] || sender)
    .toLowerCase()
    .trim();
  if (!config.senders.some((x) => x.toLowerCase() === address))
    return { skipped: true };
  const text =
    plainBody(message.payload || {}).slice(0, 50000) || message.snippet || "";
  const subject = header("subject");
  const category = classify(subject + "\n" + text);
  if (!config.categories.includes(category)) return { skipped: true };
  const timestamp = new Date(
    Number(message.internalDate) || Date.now(),
  ).toISOString();
  return s.transaction(() => {
    const email = s.put("email", {
      gmailId: message.id,
      sender,
      subject,
      text,
      category,
      timestamp,
      reviewed: false,
      links: [
        ...new Set<string>(text.match(/https:\/\/[^\s<>"')]+/g) || []),
      ].slice(0, 30),
    });
    s.unique("gmail", message.id, email.id);
    if (category === "Transaction alerts") {
      const parsed = parseTransactionAlert(text, message.id, timestamp);
      if (parsed)
        try {
          addTransaction(s, parsed);
        } catch {
          s.put(
            "email",
            {
              ...email,
              extractionError:
                "Transaction extraction needs manual correction.",
            },
            email.id,
          );
        }
    }
    if (["Application updates", "Interview invitations"].includes(category)) {
      const candidates = s
        .all("packet")
        .filter((p) =>
          (subject + " " + text)
            .toLowerCase()
            .includes(p.jobSnapshot.company.toLowerCase()),
        );
      s.put(
        "email",
        { ...email, packetCandidates: candidates.map((p) => p.id) },
        email.id,
      );
    }
    return { email };
  });
}
export async function syncGmail(
  s: Store,
  requestRaw: (path: string) => Promise<any> = (path) => gmailRequest(s, path),
) {
  const config = s.setting("gmail", gmailDefaults);
  if (!config.enabled) return;
  if (!config.senders.length)
    throw new Error(
      "Add exact sender email addresses in Gmail settings before syncing.",
    );
  const epoch = s.setting("gmailEpoch", "initial");
  const request = async (path: string) => {
    const current = () =>
      epoch === s.setting("gmailEpoch", "initial") &&
      s.setting("gmail", gmailDefaults).enabled &&
      !s.setting("profile", { paused: false }).paused;
    if (!current())
      throw Object.assign(new Error("Sync cancelled"), { cancelled: true });
    const result = await requestRaw(path);
    if (!current())
      throw Object.assign(new Error("Sync cancelled"), { cancelled: true });
    return result;
  };
  let cp = s.setting<any>("gmailCheckpoint", null);
  try {
    if (!cp) {
      const profile = await request("profile");
      cp = { mode: "initial", page: "", baseline: profile.historyId };
      s.set("gmailCheckpoint", cp);
    }
    const params = new URLSearchParams({ maxResults: "50" });
    if (cp.page) params.set("pageToken", cp.page);
    let page: any;
    if (cp.mode === "initial") {
      params.set(
        "q",
        `after:${config.from.replaceAll("-", "/")} before:${config.to.replaceAll("-", "/")} {${config.senders.map((x) => "from:" + x).join(" ")}}`,
      );
      page = await request("messages?" + params);
      for (const m of page.messages || []) {
        if (!s.key("gmail", m.id))
          ingestMessage(
            s,
            await request(`messages/${encodeURIComponent(m.id)}?format=full`),
            config,
          );
      }
    } else {
      params.set("startHistoryId", cp.historyId);
      params.set("historyTypes", "messageAdded");
      page = await request("history?" + params);
      const ids = [
        ...new Set<string>(
          (page.history || []).flatMap((h: any) =>
            (h.messagesAdded || []).map((m: any) => m.message.id),
          ),
        ),
      ];
      for (const id of ids)
        if (!s.key("gmail", id)) {
          const msg = await request(
            `messages/${encodeURIComponent(id)}?format=full`,
          );
          if (Number(msg.internalDate) >= Date.parse(config.from))
            ingestMessage(s, msg, config);
        }
    }
    if (page.nextPageToken) {
      s.set("gmailCheckpoint", { ...cp, page: page.nextPageToken });
      return { more: true };
    }
    s.set("gmailCheckpoint", {
      mode: "history",
      historyId:
        cp.mode === "initial" ? cp.baseline : page.historyId || cp.historyId,
      page: "",
    });
    s.set("gmailStatus", { connected: true, lastSync: now(), error: null });
    return { more: cp.mode === "initial" };
  } catch (e: any) {
    if (e.cancelled) return { more: false };
    if (e.status === 404 && cp?.mode === "history") {
      s.set("gmailCheckpoint", null);
      s.set("gmail", {
        ...config,
        to: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      });
      return { more: true };
    }
    s.set("gmailStatus", { ...s.setting("gmailStatus", {}), error: e.message });
    throw e;
  }
}
export async function disconnect(s: Store, deleteData: boolean) {
  s.set("gmailEpoch", randomBytes(16).toString("hex"));
  s.set("gmail", { ...s.setting("gmail", gmailDefaults), enabled: false });
  const token = readCredential(s, "gmail");
  let revoked = false;
  if (token) {
    try {
      const r = await fetch("https://oauth2.googleapis.com/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ token: token.refresh_token }),
        signal: AbortSignal.timeout(15000),
      });
      revoked = r.ok;
    } catch {
      /* Local disconnect must still work offline. */
    }
  }
  s.db.prepare("DELETE FROM credentials WHERE name='gmail'").run();
  s.set("gmail", { ...s.setting("gmail", gmailDefaults), enabled: false });
  s.set("gmailCheckpoint", null);
  s.set("gmailStatus", {
    connected: false,
    error: revoked
      ? null
      : "Local credentials removed. Verify/revoke access in your Google Account if offline revocation failed.",
  });
  if (deleteData) {
    for (const e of s.all("email")) s.remove(e.id);
    for (const t of s.all("transaction").filter((t) => t.source === "Gmail"))
      s.remove(t.id);
  }
  s.audit("gmail.disconnected", "gmail");
  return { revoked };
}
