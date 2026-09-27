import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, readdirSync, chmodSync } from "node:fs";
import { resolve } from "node:path";
import { randomUUID, createHash } from "node:crypto";
export const now = () => new Date().toISOString();
export const hash = (v: unknown) =>
  createHash("sha256").update(JSON.stringify(v)).digest("hex");
export type Row = {
  id: string;
  kind: string;
  created_at: string;
  updated_at: string;
  [key: string]: any;
};
export class Store {
  db: DatabaseSync;
  dir: string;
  private depth = 0;
  constructor(
    dir = process.env.HOMER_DATA_DIR ||
      process.env.ASTRA_DATA_DIR ||
      "./private",
  ) {
    this.dir = resolve(dir);
    mkdirSync(this.dir, { recursive: true, mode: 0o700 });
    chmodSync(this.dir, 0o700);
    this.db = new DatabaseSync(resolve(this.dir, "astra.sqlite"));
    chmodSync(resolve(this.dir, "astra.sqlite"), 0o600);
    this.db.exec(
      "PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON;",
    );
    this.db.exec(
      "CREATE TABLE IF NOT EXISTS migrations(version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)",
    );
    for (const f of readdirSync(resolve("migrations"))
      .filter((f) => f.endsWith(".sql"))
      .sort()) {
      const version = Number(f.split("_")[0]);
      if (
        !this.db
          .prepare("SELECT version FROM migrations WHERE version=?")
          .get(version)
      )
        this.transaction(() => {
          this.db.exec(readFileSync(resolve("migrations", f), "utf8"));
          this.db
            .prepare("INSERT INTO migrations VALUES (?,?)")
            .run(version, now());
        });
    }
  }
  transaction<T>(fn: () => T): T {
    const nested = this.depth > 0;
    const point = "sp_" + this.depth;
    this.db.exec(nested ? "SAVEPOINT " + point : "BEGIN IMMEDIATE");
    this.depth++;
    try {
      const result = fn();
      this.db.exec(nested ? "RELEASE " + point : "COMMIT");
      return result;
    } catch (e) {
      this.db.exec(nested ? "ROLLBACK TO " + point : "ROLLBACK");
      if (nested) this.db.exec("RELEASE " + point);
      throw e;
    } finally {
      this.depth--;
    }
  }
  all(kind: string): Row[] {
    return this.db
      .prepare(
        "SELECT * FROM records WHERE kind=? ORDER BY created_at DESC, rowid DESC",
      )
      .all(kind)
      .map((r: any) => ({
        ...JSON.parse(r.data),
        id: r.id,
        kind: r.kind,
        created_at: r.created_at,
        updated_at: r.updated_at,
      }));
  }
  get(id: string, kind?: string): Row {
    const r: any = this.db.prepare("SELECT * FROM records WHERE id=?").get(id);
    if (!r || (kind && r.kind !== kind)) throw new Error("Record not found");
    return {
      ...JSON.parse(r.data),
      id: r.id,
      kind: r.kind,
      created_at: r.created_at,
      updated_at: r.updated_at,
    };
  }
  put(kind: string, data: Record<string, any>, id: string = randomUUID()): Row {
    const ts = now();
    const {
      id: _id,
      kind: _kind,
      created_at: _created,
      updated_at: _updated,
      ...body
    } = data;
    this.db
      .prepare(
        "INSERT INTO records VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at",
      )
      .run(id, kind, JSON.stringify(body), ts, ts);
    return this.get(id, kind);
  }
  remove(id: string) {
    this.db.prepare("DELETE FROM records WHERE id=?").run(id);
    this.db.prepare("DELETE FROM unique_keys WHERE record_id=?").run(id);
  }
  key(ns: string, value: string): string | undefined {
    return (
      this.db
        .prepare(
          "SELECT record_id FROM unique_keys WHERE namespace=? AND value=?",
        )
        .get(ns, value) as any
    )?.record_id;
  }
  unique(ns: string, value: string, id: string) {
    this.db
      .prepare("INSERT INTO unique_keys VALUES (?,?,?)")
      .run(ns, value, id);
  }
  setting<T>(key: string, fallback: T): T {
    const r = this.db
      .prepare("SELECT value FROM settings WHERE key=?")
      .get(key) as any;
    return r ? JSON.parse(r.value) : fallback;
  }
  set(key: string, value: unknown) {
    this.db
      .prepare(
        "INSERT INTO settings VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
      )
      .run(key, JSON.stringify(value));
  }
  audit(action: string, target: string, result = "ok") {
    this.db
      .prepare(
        "INSERT INTO audit(action,target,result,created_at) VALUES (?,?,?,?)",
      )
      .run(action, target, result, now());
  }
  close() {
    this.db.close();
  }
}
export const defaults = {
  name: "Disha",
  timezone: "Asia/Kolkata",
  location: "India",
  role: "Backend developer",
  goals:
    "Remote backend opportunities open to India, foreign-currency contracts, explicit overseas sponsorship; spending visibility; backend SDE-2 interview readiness.",
  communication: "Warm, direct, practical. Ask one question at a time.",
  schedule: [150, 75, 75, 75, 75, 60, 180],
  quietStart: 22,
  quietEnd: 8,
  checkinHour: 19,
  reminderLimit: 2,
  rememberChat: false,
  paused: false,
  snoozeUntil: "",
  ollama: true,
};
export function seed(s: Store) {
  if (!s.setting("profile", null)) s.set("profile", defaults);
}
export function localDate(date = new Date(), timezone = "Asia/Kolkata") {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}
