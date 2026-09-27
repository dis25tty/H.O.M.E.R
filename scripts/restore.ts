import { readFileSync } from "node:fs";
import { restoreBackup } from "../src/server/backup.js";
const passwordFile =
  process.env.HOMER_BACKUP_PASSWORD_FILE ||
  process.env.ASTRA_BACKUP_PASSWORD_FILE;
if (!passwordFile || !process.argv[2] || !process.argv[3])
  throw new Error(
    "Usage: HOMER_BACKUP_PASSWORD_FILE=/path/to/private/passphrase npm run restore -- /path/to/file.homer-backup /path/to/new-directory",
  );
console.log(
  restoreBackup(
    process.argv[2],
    process.argv[3],
    readFileSync(passwordFile, "utf8").trimEnd(),
  ),
);
