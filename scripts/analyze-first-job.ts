// Explicit manual command: prepares one local AI brief using saved career data.
// No job submission, confirmation of facts, or non-local model request.
export {};
const base = "http://127.0.0.1:4317";
const session = await (await fetch(base + "/api/session")).json();
const d = await (await fetch(base + "/api/state")).json();
const job = d.job.find((j: any) => j.fit.roleRelevant);
if (!job) throw new Error("No saved backend job to analyze.");
const started = Date.now();
const response = await fetch(base + "/api/jobs/" + job.id + "/analyze", {
  method: "POST",
  headers: { "X-Homer-CSRF": session.csrf, "Content-Type": "application/json" },
  body: "{}",
  signal: AbortSignal.timeout(150000),
});
const result = await response.json();
if (!response.ok || !result.aiBrief?.trim())
  throw new Error(result.error || "Local AI brief was empty.");
console.log(
  JSON.stringify({
    company: job.company,
    title: job.title,
    localBriefSaved: true,
    characters: result.aiBrief.length,
    seconds: (Date.now() - started) / 1000,
  }),
);
