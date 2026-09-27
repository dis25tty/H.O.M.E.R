import { readFileSync } from "node:fs";
import { Store } from "../src/server/db.js";
import { createBackup } from "../src/server/backup.js";
const passwordFile =
  process.env.HOMER_BACKUP_PASSWORD_FILE ||
  process.env.ASTRA_BACKUP_PASSWORD_FILE;
if (!passwordFile || !process.argv[2])
  throw new Error(
    "Usage: HOMER_BACKUP_PASSWORD_FILE=/path/to/private/passphrase npm run backup -- /path/to/new.homer-backup",
  );
const s = new Store();
try {
  console.log(
    await createBackup(
      s,
      process.argv[2],
      readFileSync(passwordFile, "utf8").trimEnd(),
    ),
  );
} finally {
  s.close();
}
