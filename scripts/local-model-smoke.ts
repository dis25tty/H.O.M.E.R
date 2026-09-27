import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { Store, seed, defaults } from "../src/server/db.js";
import { chat, ollama } from "../src/server/chat.js";
const dir = mkdtempSync(resolve(tmpdir(), "astra-model-smoke-"));
const s = new Store(dir);
seed(s);
s.set("profile", { ...defaults, ollama: true });
try {
  const start = Date.now();
  const response = await chat(
    s,
    "Hey HOMER, I'm home. I had a long day and would rather chat than study right now.",
  );
  if (
    !response.reply ||
    response.reply.includes("unavailable") ||
    response.reply.includes("unrecognized") ||
    response.reply.includes("JSON")
  )
    throw new Error("Model response failed: " + response.reply);
  console.log(
    JSON.stringify({
      fixture: "synthetic companion prompt",
      model: process.env.OLLAMA_MODEL,
      elapsedSeconds: (Date.now() - start) / 1000,
      ...response,
    }),
  );
  const draft = await ollama([
    {
      role: "system",
      content:
        "Write a short cover letter using only supplied confirmed facts. Do not invent dates, salary, skills or metrics.",
    },
    {
      role: "user",
      content: JSON.stringify({
        company: "TEST FIXTURE COMPANY",
        role: "Backend developer",
        facts: [
          "Disha is a backend developer based in India.",
          "Built a Java API backed by SQL.",
        ],
      }),
    },
  ]);
  console.log(JSON.stringify({ fixture: "synthetic career facts", draft }));
} finally {
  s.close();
  rmSync(dir, { recursive: true, force: true });
}
