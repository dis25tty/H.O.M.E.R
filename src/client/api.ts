let token = "";
export async function api(
  path: string,
  body?: unknown,
  method = body === undefined ? "GET" : "POST",
): Promise<any> {
  if (!token) {
    const r = await fetch("/api/session");
    token = (await r.json()).csrf;
  }
  const form = body instanceof FormData;
  const r = await fetch("/api" + path, {
    method,
    ...(path === "/state" ? {signal: AbortSignal.timeout(15000)} : {}),
    headers: {
      "X-Homer-CSRF": token,
      ...(!form && body !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
    },
    body: body === undefined ? undefined : form ? body : JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || "Request failed");
  return data;
}
