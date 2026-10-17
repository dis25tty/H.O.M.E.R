import { createClient } from "@supabase/supabase-js";
import type { Request, Response } from "express";
import { CloudStore } from "../src/server/cloud-store.js";
import { discoverJobs } from "../src/server/connectors.js";

/** Production-only daily discovery. Vercel supplies CRON_SECRET as a Bearer token. */
export default async function handler(req: Request, res: Response) {
  const secret = process.env.CRON_SECRET;
  if (req.method !== "GET") return res.status(405).json({ error: "GET required" });
  if (!secret || req.headers.authorization !== `Bearer ${secret}`)
    return res.status(401).json({ error: "Unauthorized" });
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const ownerId = process.env.HOMER_OWNER_USER_ID;
  if (!url || !key || !ownerId)
    return res.status(503).json({ error: "Cloud discovery needs Supabase and HOMER_OWNER_USER_ID configuration" });
  try {
    const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await admin.auth.admin.getUserById(ownerId);
    const owners = (process.env.OWNER_EMAILS || "").split(",").map((email) => email.trim().toLowerCase());
    if (error || !data.user?.email || !owners.includes(data.user.email.toLowerCase()))
      return res.status(403).json({ error: "Configured owner does not match OWNER_EMAILS" });
    const store = await CloudStore.load(admin, ownerId);
    if (store.setting("profile", { paused: false }).paused)
      return res.json({ skipped: "Background work is paused" });
    const today = new Date().toISOString().slice(0, 10);
    if (store.setting("cloudDiscoveryDate", "") === today)
      return res.json({ skipped: "Already checked today" });
    const result = await discoverJobs(store as any);
    store.set("cloudDiscoveryDate", today);
    await store.flush();
    return res.json({ checked: result.sources.length, added: result.added, at: result.at });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Daily discovery failed" });
  }
}
