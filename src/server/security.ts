import { randomBytes, createCipheriv, createDecipheriv } from "node:crypto";
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";
import type { Store } from "./db.js";
export function credentialKey() {
  const file =
    process.env.HOMER_KEY_FILE ||
    process.env.ASTRA_KEY_FILE ||
    resolve(homedir(), ".astra-credentials.key");
  if (!existsSync(file))
    writeFileSync(file, randomBytes(32), { mode: 0o600, flag: "wx" });
  if (statSync(file).mode & 0o077)
    throw new Error("Credential key permissions must be 0600.");
  const key = readFileSync(file);
  if (key.length !== 32)
    throw new Error("Credential key must contain 32 random bytes.");
  return key;
}
export function encrypt(data: unknown, key: Buffer) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  return Buffer.concat([
    iv,
    c.update(JSON.stringify(data)),
    c.final(),
    c.getAuthTag(),
  ]).toString("base64");
}
export function decrypt(value: string, key: Buffer) {
  const b = Buffer.from(value, "base64");
  const c = createDecipheriv("aes-256-gcm", key, b.subarray(0, 12));
  c.setAuthTag(b.subarray(-16));
  return JSON.parse(
    Buffer.concat([c.update(b.subarray(12, -16)), c.final()]).toString(),
  );
}
export function saveCredential(s: Store, name: string, value: unknown) {
  const encrypted = encrypt(value, credentialKey());
  s.db
    .prepare(
      "INSERT INTO credentials VALUES (?,?) ON CONFLICT(name) DO UPDATE SET encrypted=excluded.encrypted",
    )
    .run(name, encrypted);
}
export function readCredential(s: Store, name: string) {
  const r = s.db
    .prepare("SELECT encrypted FROM credentials WHERE name=?")
    .get(name) as any;
  return r ? decrypt(r.encrypted, credentialKey()) : null;
}
export function publicHttps(value: string) {
  const u = new URL(value);
  if (
    u.protocol !== "https:" ||
    u.username ||
    u.password ||
    (u.port && u.port !== "443")
  )
    throw new Error("Only public HTTPS URLs are allowed.");
  const h = u.hostname.toLowerCase();
  if (
    h === "localhost" ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    /^\d/.test(h) ||
    h.includes(":") ||
    h.startsWith("[")
  )
    throw new Error("Private and numeric network destinations are blocked.");
  return u;
}
