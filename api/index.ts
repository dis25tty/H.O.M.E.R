import { createClient } from "@supabase/supabase-js";
import type { Request, Response } from "express";
import { createApp } from "../src/server/app.js";
import { CloudStore } from "../src/server/cloud-store.js";
import type { Store } from "../src/server/db.js";

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

export default async function handler(req: Request, res: Response) {
  try {
    const authorization = req.headers.authorization || "";
    const accessToken = authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";
    if (!accessToken)
      return res.status(401).json({ error: "Sign in to open H.O.M.E.R." });

    const admin = createClient(
      required("SUPABASE_URL"),
      required("SUPABASE_SERVICE_ROLE_KEY"),
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const { data, error } = await admin.auth.getUser(accessToken);
    if (error || !data.user)
      return res.status(401).json({ error: "Your session is no longer valid." });
    const owners = required("OWNER_EMAILS")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);
    if (!data.user.email || !owners.includes(data.user.email.toLowerCase()))
      return res.status(403).json({ error: "This H.O.M.E.R is private." });

    const store = await CloudStore.load(admin, data.user.id);
    const host = req.headers.host || "";
    const origin = `https://${host}`;
    const app = createApp(store as unknown as Store, 4317, {
      cloud: true,
      publicOrigin: origin,
    });
    let flushed = false;
    const flush = async () => {
      if (flushed) return;
      flushed = true;
      await store.flush();
    };
    const originalEnd = res.end.bind(res) as (...args: any[]) => Response;
    let ending = false;
    (res as any).end = (...args: any[]) => {
      if (ending) return res;
      ending = true;
      void flush()
        .then(() => originalEnd(...args))
        .catch((flushError) => {
          if (!res.headersSent) {
            const body = JSON.stringify({
              error:
                flushError instanceof Error
                  ? flushError.message
                  : typeof flushError === "object" &&
                      flushError !== null &&
                      "message" in flushError
                    ? String(flushError.message)
                    : "Cloud persistence failed",
            });
            res.statusCode = 500;
            res.removeHeader("Content-Length");
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            return originalEnd(body);
          }
          return originalEnd(...args);
        });
      return res;
    };
    await new Promise<void>((resolve) => {
      res.once("finish", resolve);
      res.once("close", resolve);
      app(req, res);
    });
  } catch (error) {
    if (!res.headersSent)
      res.status(500).json({
        error: error instanceof Error ? error.message : "Cloud request failed",
      });
  }
}
