import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { defaults, now, type Row } from "./db.js";

type SettingRow = { key: string; value: unknown };
type UniqueRow = { namespace: string; value: string; record_id: string };
type TaskRow = Record<string, any> & { id: string };
type AuditRow = Record<string, any> & { id?: number };

/**
 * A request-scoped implementation of H.O.M.E.R's synchronous Store contract.
 * Data is hydrated before existing business logic runs; changed rows are
 * flushed asynchronously before the serverless invocation finishes.
 */
export class CloudStore {
  dir = "/tmp";
  db: CloudDatabase;
  private records = new Map<string, Row>();
  private settings = new Map<string, unknown>();
  private uniqueKeys = new Map<string, string>();
  private tasks = new Map<string, TaskRow>();
  private auditRows: AuditRow[] = [];
  private dirtyRecords = new Set<string>();
  private removedRecords = new Set<string>();
  private dirtySettings = new Set<string>();
  private dirtyUnique = new Set<string>();
  private removedUnique = new Set<string>();
  private dirtyTasks = new Set<string>();
  private newAudit: AuditRow[] = [];

  private constructor(
    private client: SupabaseClient,
    private userId: string,
  ) {
    this.db = new CloudDatabase(this);
  }

  static async load(client: SupabaseClient, userId: string) {
    const store = new CloudStore(client, userId);
    const [records, settings, uniqueKeys, tasks, audit] = await Promise.all([
      client
        .from("homer_records")
        .select("id,kind,data,created_at,updated_at")
        .eq("user_id", userId),
      client.from("homer_settings").select("key,value").eq("user_id", userId),
      client
        .from("homer_unique_keys")
        .select("namespace,value,record_id")
        .eq("user_id", userId),
      client.from("homer_tasks").select("*").eq("user_id", userId),
      client
        .from("homer_audit")
        .select("id,action,target,result,created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(100),
    ]);
    const failure = [records, settings, uniqueKeys, tasks, audit].find(
      (result) => result.error,
    );
    if (failure?.error) throw failure.error;
    for (const row of records.data || [])
      store.records.set(row.id, {
        ...(row.data as Record<string, unknown>),
        id: row.id,
        kind: row.kind,
        created_at: row.created_at,
        updated_at: row.updated_at,
      } as Row);
    for (const row of (settings.data || []) as SettingRow[])
      store.settings.set(row.key, row.value);
    for (const row of (uniqueKeys.data || []) as UniqueRow[])
      store.uniqueKeys.set(`${row.namespace}\0${row.value}`, row.record_id);
    for (const row of (tasks.data || []) as TaskRow[])
      store.tasks.set(row.id, row);
    store.auditRows = (audit.data || []) as AuditRow[];
    if (!store.settings.has("profile")) {
      store.settings.set("profile", { ...defaults, ollama: false });
      store.dirtySettings.add("profile");
    }
    return store;
  }

  transaction<T>(fn: () => T): T {
    return fn();
  }

  all(kind: string): Row[] {
    return [...this.records.values()]
      .filter((row) => row.kind === kind)
      .sort((a, b) =>
        b.created_at === a.created_at
          ? b.id.localeCompare(a.id)
          : b.created_at.localeCompare(a.created_at),
      );
  }

  get(id: string, kind?: string): Row {
    const row = this.records.get(id);
    if (!row || (kind && row.kind !== kind)) throw new Error("Record not found");
    return { ...row };
  }

  put(kind: string, data: Record<string, any>, id = randomUUID()): Row {
    const existing = this.records.get(id);
    const timestamp = now();
    const {
      id: _id,
      kind: _kind,
      created_at: _created,
      updated_at: _updated,
      ...body
    } = data;
    const row = {
      ...body,
      id,
      kind,
      created_at: existing?.created_at || timestamp,
      updated_at: timestamp,
    } as Row;
    this.records.set(id, row);
    this.removedRecords.delete(id);
    this.dirtyRecords.add(id);
    return { ...row };
  }

  remove(id: string) {
    this.records.delete(id);
    this.dirtyRecords.delete(id);
    this.removedRecords.add(id);
    for (const [key, recordId] of this.uniqueKeys)
      if (recordId === id) {
        this.uniqueKeys.delete(key);
        this.dirtyUnique.delete(key);
        this.removedUnique.add(key);
      }
  }

  key(namespace: string, value: string) {
    return this.uniqueKeys.get(`${namespace}\0${value}`);
  }

  unique(namespace: string, value: string, id: string) {
    const key = `${namespace}\0${value}`;
    if (this.uniqueKeys.has(key)) throw new Error("Duplicate record");
    this.uniqueKeys.set(key, id);
    this.removedUnique.delete(key);
    this.dirtyUnique.add(key);
  }

  setting<T>(key: string, fallback: T): T {
    return this.settings.has(key) ? (this.settings.get(key) as T) : fallback;
  }

  set(key: string, value: unknown) {
    this.settings.set(key, value);
    this.dirtySettings.add(key);
  }

  audit(action: string, target: string, result = "ok") {
    const row = { action, target, result, created_at: now() };
    this.auditRows.unshift(row);
    this.newAudit.push(row);
  }

  close() {}

  taskRows() {
    return [...this.tasks.values()].sort((a, b) =>
      String(b.updated_at).localeCompare(String(a.updated_at)),
    );
  }

  auditHistory() {
    return this.auditRows;
  }

  rawRecords() {
    return [...this.records.values()].map((row) => ({
      id: row.id,
      kind: row.kind,
      data: JSON.stringify(this.recordData(row)),
      created_at: row.created_at,
      updated_at: row.updated_at,
    }));
  }

  rawSettings() {
    return [...this.settings].map(([key, value]) => ({
      key,
      value: JSON.stringify(value),
    }));
  }

  addTask(values: any[]) {
    const [id, kind, payload, due_at, updated_at] = values;
    if (this.tasks.has(id)) return;
    this.tasks.set(id, {
      id,
      user_id: this.userId,
      kind,
      payload,
      state: "pending",
      due_at,
      attempts: 0,
      lease_until: null,
      last_error: null,
      updated_at,
    });
    this.dirtyTasks.add(id);
  }

  retryTask(id: string, dueAt: string) {
    const task = this.tasks.get(id);
    if (!task || task.state !== "failed") return;
    Object.assign(task, {
      state: "pending",
      attempts: 0,
      due_at: dueAt,
      last_error: null,
      updated_at: now(),
    });
    this.dirtyTasks.add(id);
  }

  clearAll() {
    for (const id of this.records.keys()) this.removedRecords.add(id);
    for (const key of this.uniqueKeys.keys()) this.removedUnique.add(key);
    this.records.clear();
    this.uniqueKeys.clear();
    this.settings.clear();
    this.tasks.clear();
    this.auditRows = [];
    this.dirtyRecords.clear();
    this.dirtyUnique.clear();
    this.dirtySettings.clear();
  }

  async flush() {
    const failures: unknown[] = [];
    if (this.removedUnique.size) {
      for (const key of this.removedUnique) {
        const [namespace, value] = key.split("\0");
        const result = await this.client
          .from("homer_unique_keys")
          .delete()
          .eq("user_id", this.userId)
          .eq("namespace", namespace)
          .eq("value", value);
        if (result.error) failures.push(result.error);
      }
    }
    if (this.removedRecords.size) {
      const result = await this.client
        .from("homer_records")
        .delete()
        .eq("user_id", this.userId)
        .in("id", [...this.removedRecords]);
      if (result.error) failures.push(result.error);
    }
    if (this.dirtyRecords.size) {
      const rows = [...this.dirtyRecords].flatMap((id) => {
        const row = this.records.get(id);
        return row
          ? [{
              id: row.id,
              user_id: this.userId,
              kind: row.kind,
              data: this.recordData(row),
              created_at: row.created_at,
              updated_at: row.updated_at,
            }]
          : [];
      });
      if (rows.length) {
        const result = await this.client.from("homer_records").upsert(rows);
        if (result.error) failures.push(result.error);
      }
    }
    if (this.dirtySettings.size) {
      const rows = [...this.dirtySettings].map((key) => ({
        user_id: this.userId,
        key,
        value: this.settings.get(key),
      }));
      const result = await this.client.from("homer_settings").upsert(rows);
      if (result.error) failures.push(result.error);
    }
    if (this.dirtyUnique.size) {
      const rows = [...this.dirtyUnique].map((key) => {
        const [namespace, value] = key.split("\0");
        return {
          user_id: this.userId,
          namespace,
          value,
          record_id: this.uniqueKeys.get(key),
        };
      });
      const result = await this.client.from("homer_unique_keys").upsert(rows);
      if (result.error) failures.push(result.error);
    }
    if (this.dirtyTasks.size) {
      const rows = [...this.dirtyTasks].flatMap((id) => {
        const task = this.tasks.get(id);
        return task ? [{ ...task, user_id: this.userId }] : [];
      });
      if (rows.length) {
        const result = await this.client.from("homer_tasks").upsert(rows);
        if (result.error) failures.push(result.error);
      }
    }
    if (this.newAudit.length) {
      const result = await this.client.from("homer_audit").insert(
        this.newAudit.map((row) => ({ ...row, user_id: this.userId })),
      );
      if (result.error) failures.push(result.error);
    }
    if (failures.length) throw failures[0];
  }

  private recordData(row: Row) {
    const {
      id: _id,
      kind: _kind,
      created_at: _createdAt,
      updated_at: _updatedAt,
      ...data
    } = row;
    return data;
  }
}

class CloudDatabase {
  constructor(private store: CloudStore) {}

  prepare(sql: string) {
    const normalized = sql.replace(/\s+/g, " ").trim().toLowerCase();
    return {
      all: (..._values: any[]) => {
        if (normalized.includes("from tasks")) return this.store.taskRows();
        if (normalized.includes("from audit")) return this.store.auditHistory();
        if (normalized.includes("from records")) return this.store.rawRecords();
        if (normalized.includes("from settings"))
          return this.store
            .rawSettings()
            .filter((row) => !["oauth", "gmailCheckpoint"].includes(row.key));
        return [];
      },
      get: (..._values: any[]) => undefined,
      run: (...values: any[]) => {
        if (normalized.startsWith("insert or ignore into tasks"))
          this.store.addTask(values);
        else if (normalized.startsWith("update tasks set state='pending'"))
          this.store.retryTask(String(values[1]), String(values[0]));
        // Cloud Gmail credentials are deliberately unsupported until they can
        // be moved to a separate encrypted secret store.
        return { changes: 0 };
      },
    };
  }

  exec(sql: string) {
    if (sql.toLowerCase().includes("delete from records")) this.store.clearAll();
  }
}
