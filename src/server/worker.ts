import { randomUUID } from "node:crypto";
import { Store, now, localDate } from "./db.js";
import { syncGmail } from "./gmail.js";
import { discoverJobs } from "./connectors.js";
import { planToday } from "./learning.js";
import { dailyGita } from "./gita.js";
import { emitLifeNotifications } from "./life.js";
export function enqueue(
  s: Store,
  kind: string,
  payload: unknown = {},
  due = now(),
  id: string = randomUUID(),
) {
  s.db
    .prepare(
      "INSERT OR IGNORE INTO tasks(id,kind,payload,due_at,updated_at) VALUES (?,?,?,?,?)",
    )
    .run(id, kind, JSON.stringify(payload), due, now());
  return id;
}
export function recover(s: Store) {
  s.db
    .prepare(
      "UPDATE tasks SET state='pending',lease_until=NULL WHERE state='running' AND lease_until < ?",
    )
    .run(now());
  for (const p of s.all("packet").filter((p) => p.state === "Submitting"))
    s.put(
      "packet",
      { ...p, state: "Submission uncertain", approvalHash: null },
      p.id,
    );
}
export async function runOne(
  s: Store,
  handlers: Record<string, (payload: any) => Promise<any>>,
) {
  if (s.setting("profile", { paused: false }).paused) return false;
  recover(s);
  const task = s.transaction(() => {
    const t: any = s.db
      .prepare(
        "SELECT * FROM tasks WHERE state='pending' AND due_at <= ? ORDER BY due_at LIMIT 1",
      )
      .get(now());
    if (!t) return null;
    s.db
      .prepare(
        "UPDATE tasks SET state='running',attempts=attempts+1,lease_until=?,updated_at=? WHERE id=?",
      )
      .run(new Date(Date.now() + 300000).toISOString(), now(), t.id);
    return t;
  });
  if (!task) return false;
  try {
    if (!handlers[task.kind]) throw new Error("Unknown task kind");
    await handlers[task.kind](JSON.parse(task.payload));
    s.db
      .prepare(
        "UPDATE tasks SET state='done',lease_until=NULL,last_error=NULL,updated_at=? WHERE id=?",
      )
      .run(now(), task.id);
  } catch (e) {
    const attempt = task.attempts + 1;
    const message = e instanceof Error ? e.message : "Background task failed";
    s.db
      .prepare(
        "UPDATE tasks SET state=?,due_at=?,lease_until=NULL,last_error=?,updated_at=? WHERE id=?",
      )
      .run(
        attempt >= 5 ? "failed" : "pending",
        new Date(
          Date.now() + Math.min(3600000, 30000 * 2 ** attempt),
        ).toISOString(),
        message.slice(0, 500),
        now(),
        task.id,
      );
  }
  return true;
}
export function checkin(s: Store) {
  const p = s.setting<any>("profile", {});
  const date = localDate(new Date(), p.timezone);
  const hour = Number(
    new Intl.DateTimeFormat("en", {
      timeZone: p.timezone,
      hour: "numeric",
      hourCycle: "h23",
    }).format(new Date()),
  );
  const quiet =
    p.quietStart === p.quietEnd
      ? false
      : p.quietStart > p.quietEnd
        ? hour >= p.quietStart || hour < p.quietEnd
        : hour >= p.quietStart && hour < p.quietEnd;
  if (quiet || p.snoozeUntil > now() || hour < p.checkinHour) return;
  const existing = s.all("notification").filter((n) => n.date === date);
  if (
    existing.length >= p.reminderLimit ||
    existing.some((n) => n.type === "checkin")
  )
    return;
  s.put("notification", {
    date,
    type: "checkin",
    text: `How was your day, ${p.name}?`,
    read: false,
    route: "Chat",
  });
}
export function scheduleDailyDiscovery(s: Store, date: string) {
  if (s.setting("profile", { paused: false }).paused) return null;
  const id = "discovery:daily:" + date;
  enqueue(s, "discovery", { scheduled: true, date }, now(), id);
  return id;
}
export function startWorker(s: Store) {
  let busy = false;
  const tick = async () => {
    if (busy || s.setting("profile", { paused: false }).paused) return;
    busy = true;
    try {
      const date = localDate(
        new Date(),
        s.setting("profile", { timezone: "Asia/Kolkata" }).timezone,
      );
      enqueue(s, "daily", {}, now(), "daily:" + date);
      enqueue(s, "gita", {}, now(), "gita:" + date);
      scheduleDailyDiscovery(s, date);
      emitLifeNotifications(s);
      const slot = Math.floor(Date.now() / 900000);
      if (
        s.setting("gmail", { enabled: false }).enabled &&
        !s.db
          .prepare(
            "SELECT id FROM tasks WHERE kind='gmail' AND state IN ('pending','running','failed') LIMIT 1",
          )
          .get()
      )
        enqueue(s, "gmail", {}, now(), "gmail:" + slot);
      checkin(s);
      for (const memory of s
        .all("memory")
        .filter((m) => m.expiresAt && m.expiresAt < now()))
        s.remove(memory.id);
      await runOne(s, {
        gita: async () => {
          const state=await dailyGita(s);
          if(state.error)throw new Error(state.error);
        },
        discovery: async () => {
          await discoverJobs(s);
        },
        daily: async () => {
          planToday(s, date);
        },
        gmail: async () => {
          const result = await syncGmail(s);
          if (result?.more) enqueue(s, "gmail");
        },
      });
    } finally {
      busy = false;
    }
  };
  const timer = setInterval(() => {
    void tick().catch(() => {
      /* Task errors are persisted; avoid personal data in console. */
    });
  }, 5000);
  void tick();
  return () => clearInterval(timer);
}
