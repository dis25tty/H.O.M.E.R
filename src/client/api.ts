import { voiceLanguage } from "./voice";
import { cloudSession, supabase } from "./supabase";

async function clearRejectedSession() {
  token = "";
  await supabase?.auth.signOut({ scope: "local" });
}

let token = "";
export async function api(
  path: string,
  body?: unknown,
  method = body === undefined ? "GET" : "POST",
): Promise<any> {
  const session = await cloudSession();
  if (!token) {
    const r = await fetch("/api/session", {
      headers: session
        ? { Authorization: `Bearer ${session.access_token}` }
        : undefined,
    });
    if (!r.ok) {
      if (r.status === 401) await clearRejectedSession();
      throw new Error("Please sign in again.");
    }
    token = (await r.json()).csrf;
  }
  if (path === "/chat" && body && typeof body === "object") {
    body = { ...body, language: voiceLanguage() };
  }
  const form = body instanceof FormData;
  const r = await fetch("/api" + path, {
    method,
    ...(path === "/state" ? {signal: AbortSignal.timeout(15000)} : {}),
    headers: {
      "X-Homer-CSRF": token,
      ...(session
        ? { Authorization: `Bearer ${session.access_token}` }
        : {}),
      ...(!form && body !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
    },
    body: body === undefined ? undefined : form ? body as FormData : JSON.stringify(body),
  });
  if (r.status === 401) {
    await clearRejectedSession();
    throw new Error("Your session expired. Please sign in again.");
  }
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || "Request failed");
  return data;
}
