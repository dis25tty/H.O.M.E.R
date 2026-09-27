import { mkdtempSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { tmpdir } from "node:os";
const dir = mkdtempSync(resolve(tmpdir(), "astra-browser-fixtures-"));
process.env.ASTRA_DATA_DIR = dir;
process.env.PORT = "4318";
process.env.ASTRA_TEST_MODE = "1";
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
await import("../src/server/index.js");
