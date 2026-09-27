import { backup, DatabaseSync } from "node:sqlite";
import {
  scryptSync,
  randomBytes,
  createCipheriv,
  createDecipheriv,
  createHash,
} from "node:crypto";
import {
  readFileSync,
  writeFileSync,
  mkdtempSync,
  mkdirSync,
  existsSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { resolve, basename } from "node:path";
import { Store, now } from "./db.js";
const magic = Buffer.from("ASTRA001");
export async function createBackup(s: Store, output: string, password: string) {
  if (password.length < 12)
    throw new Error("Use a passphrase of at least 12 characters.");
  if (existsSync(output))
    throw new Error(
      "Backup destination already exists; choose a new filename.",
    );
  const temp = mkdtempSync(resolve(tmpdir(), "astra-backup-"));
  try {
    const snapshot = resolve(temp, "snapshot.sqlite");
    await backup(s.db, snapshot);
    const db = readFileSync(snapshot);
    const snapshotDb = new DatabaseSync(snapshot);
    let files: { name: string; data: string }[] = [];
    try {
      files = snapshotDb
        .prepare("SELECT data FROM records WHERE kind='resume'")
        .all()
        .map((row: any) => {
          const r = JSON.parse(row.data);
          return {
            name: r.filename,
            data: readFileSync(resolve(s.dir, r.filename)).toString("base64"),
          };
        });
    } finally {
      snapshotDb.close();
    }
    const payload = Buffer.from(
      JSON.stringify({
        version: 1,
        createdAt: now(),
        database: db.toString("base64"),
        sha256: createHash("sha256").update(db).digest("hex"),
        files,
      }),
    );
    const salt = randomBytes(16),
      iv = randomBytes(12),
      key = scryptSync(password, salt, 32);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const encrypted = Buffer.concat([cipher.update(payload), cipher.final()]);
    writeFileSync(
      output,
      Buffer.concat([magic, salt, iv, cipher.getAuthTag(), encrypted]),
      { mode: 0o600, flag: "wx" },
    );
    return { path: output, files: files.length };
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
export function restoreBackup(
  input: string,
  destination: string,
  password: string,
) {
  if (existsSync(destination))
    throw new Error(
      "Restore requires a new, nonexistent directory; existing data is never overwritten.",
    );
  const data = readFileSync(input);
  if (!data.subarray(0, 8).equals(magic))
    throw new Error("Not an HOMER backup.");
  const key = scryptSync(password, data.subarray(8, 24), 32);
  const decipher = createDecipheriv("aes-256-gcm", key, data.subarray(24, 36));
  decipher.setAuthTag(data.subarray(36, 52));
  let payload: any;
  try {
    payload = JSON.parse(
      Buffer.concat([
        decipher.update(data.subarray(52)),
        decipher.final(),
      ]).toString(),
    );
  } catch {
    throw new Error(
      "Incorrect passphrase or damaged backup; nothing restored.",
    );
  }
  if (payload.version !== 1) throw new Error("Unsupported backup version.");
  const db = Buffer.from(payload.database, "base64");
  if (createHash("sha256").update(db).digest("hex") !== payload.sha256)
    throw new Error("Backup checksum mismatch.");
  for (const f of payload.files)
    if (
      basename(f.name) !== f.name ||
      !/^resume-[\w-]+\.(pdf|txt)$/.test(f.name)
    )
      throw new Error("Unsafe backup file path.");
  mkdirSync(destination, { mode: 0o700 });
  try {
    const dbPath = resolve(destination, "astra.sqlite");
    writeFileSync(dbPath, db, { mode: 0o600 });
    const check = new DatabaseSync(dbPath);
    try {
      const result = check.prepare("PRAGMA integrity_check").get() as any;
      if (result.integrity_check !== "ok")
        throw new Error("Restored database failed integrity check.");
      check
        .prepare(
          "UPDATE settings SET value=json_set(value,'$.paused',json('true')) WHERE key='profile'",
        )
        .run();
      check.exec(
        "DELETE FROM credentials; DELETE FROM settings WHERE key IN ('oauth','gmailCheckpoint'); UPDATE settings SET value=json_set(value,'$.enabled',json('false')) WHERE key='gmail'; DELETE FROM settings WHERE key='gmailStatus'; UPDATE tasks SET state='pending',lease_until=NULL WHERE state='running';",
      );
    } finally {
      check.close();
    }
    for (const f of payload.files)
      writeFileSync(
        resolve(destination, f.name),
        Buffer.from(f.data, "base64"),
        { mode: 0o600 },
      );
    return {
      directory: destination,
      files: payload.files.length,
      notice: "Restored paused. Gmail tokens removed; reconnect intentionally.",
    };
  } catch (e) {
    rmSync(destination, { recursive: true, force: true });
    throw e;
  }
}
