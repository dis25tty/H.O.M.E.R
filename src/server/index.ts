import { existsSync } from "node:fs";
import { resolve } from "node:path";
import express from "express";
import { Store } from "./db.js";
import { createApp } from "./app.js";
import { startWorker } from "./worker.js";
process.umask(0o077);
if (existsSync(".env")) process.loadEnvFile(".env");
const port = Number(process.env.PORT || 4317);
const store = new Store();
const app = createApp(store, port);
if (process.env.NODE_ENV !== "development" && existsSync("dist/index.html")) {
  app.use(express.static(resolve("dist")));
  app.get("/{*path}", (_req, res) => res.sendFile(resolve("dist/index.html")));
} else {
  const { createServer } = await import("vite");
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
}
const server = app.listen(port, "127.0.0.1", () =>
  console.log(
    `HOMER is running at http://127.0.0.1:${port}. Background work runs while this process and computer remain on.`,
  ),
);
const stop = startWorker(store);
for (const sig of ["SIGINT", "SIGTERM"])
  process.on(sig, () => {
    stop();
    server.close(() => {
      store.close();
      process.exit(0);
    });
  });
