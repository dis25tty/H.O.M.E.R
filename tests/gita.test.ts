import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Store, seed } from "../src/server/db.js";
import { gitaReference, gitaTotal } from "../src/shared/gita.js";
import {
  dailyGita,
  fetchGitaReading,
  gitaJourney,
  gitaSnapshot,
  markGitaRead,
  prepareGitaExplanation,
} from "../src/server/gita.js";
function setup(t: any) {
  const dir = mkdtempSync(join(tmpdir(), "homer-gita-"));
  const s = new Store(dir);
  seed(s);
  s.set("profile", { timezone: "Asia/Kolkata", ollama: false });
  t.after(() => {
    s.close();
    rmSync(dir, { recursive: true, force: true });
  });
  return s;
}
const verseFetch: typeof fetch = async (input) => {
  const parts = String(input).split("/").filter(Boolean);
  const verse = Number(parts.at(-1)),
    chapter = Number(parts.at(-2));
  return new Response(
    JSON.stringify({
      chapter,
      verse,
      slok: "TEST Sanskrit source verse text",
      transliteration: "TEST transliteration",
      siva: {
        author: "TEST translator",
        et: "TEST attributed translation of the requested verse.",
      },
    }),
  );
};
test("Gita edition enumerates all 701 verses through 18.78 without duplication", () => {
  const refs = Array.from({ length: gitaTotal }, (_, index) =>
    gitaReference(index),
  );
  assert.equal(refs.length, 701);
  assert.equal(new Set(refs.map((r) => `${r.chapter}.${r.verse}`)).size, 701);
  assert.equal(refs[46].verse, 47);
  assert.equal(refs[47].chapter, 2);
  assert.equal(refs[47].verse, 1);
  assert.equal(refs.at(-1)?.chapter, 18);
  assert.equal(refs.at(-1)?.verse, 78);
  assert.throws(() => gitaReference(701));
  assert.throws(() => gitaReference(-1));
});
test("daily journey retains unread verses, records once and advances one step after a read day", async (t) => {
  const s = setup(t);
  await dailyGita(s, "2026-09-29", verseFetch);
  assert.equal(gitaJourney(s, "2026-10-05").index, 0);
  markGitaRead(s, 0, "2026-10-05");
  markGitaRead(s, 0, "2026-10-05");
  assert.equal(s.all("gita-read").length, 1);
  assert.equal(gitaJourney(s, "2026-10-05").index, 0);
  assert.equal(gitaJourney(s, "2026-10-12").index, 1);
  assert.throws(() => markGitaRead(s, 0, "2026-10-12"), /not your current/);
  assert.throws(() => markGitaRead(s, 1, "2026-10-12"), /Download/);
  await dailyGita(s, "2026-10-12", verseFetch);
  assert.equal(gitaSnapshot(s, "2026-10-12").reading?.verse, 2);
});
test("failed fetches preserve cached verse and reject mismatched source references", async (t) => {
  const s = setup(t);
  let calls = 0;
  const counting: typeof fetch = async (...args) => {
    calls++;
    return verseFetch(...args);
  };
  await Promise.all([
    fetchGitaReading(s, 0, "2026-09-29", counting),
    fetchGitaReading(s, 0, "2026-09-29", counting),
  ]);
  assert.equal(calls, 1);
  await fetchGitaReading(s, 0, "2026-09-29", counting);
  assert.equal(calls, 1);
  const broken: typeof fetch = async () => {
    throw new Error("offline");
  };
  await fetchGitaReading(s, 0, "2026-09-30", broken);
  assert.match(gitaSnapshot(s, "2026-09-30").sourceStatus, /offline/);
  assert.equal(gitaSnapshot(s, "2026-09-30").reading?.verse, 1);
  await fetchGitaReading(s, 1, "2026-09-30", async () =>
    verseFetch("https://vedicscriptures.github.io/slok/1/3/"),
  );
  assert.equal(s.setting("gitaVerse:1", null), null);
});
test("final verse completes the journey and never wraps or requests another verse", async (t) => {
  const s = setup(t);
  s.set("gitaJourney", {
    index: 700,
    assignedDate: "2026-09-29",
    readOn: null,
    finished: false,
  });
  await fetchGitaReading(s, 700, "2026-09-29", verseFetch);
  markGitaRead(s, 700, "2026-09-29");
  const state = await dailyGita(s, "2026-10-01", async () => {
    throw new Error("should not fetch");
  });
  assert.equal(state.completed, 701);
  assert.equal(state.journey.finished, true);
  assert.equal(state.journey.index, 700);
});
test("local explanation is separate from canonical text and receives no private profile data", async (t) => {
  const s = setup(t);
  s.set("profile", {
    timezone: "Asia/Kolkata",
    ollama: true,
    name: "PRIVATE PERSON",
  });
  await fetchGitaReading(s, 1, "2026-09-29", verseFetch);
  await prepareGitaExplanation(s, 1, "2026-09-29", async (input, init) => {
    assert.equal(String(input), "http://127.0.0.1:11434/api/chat");
    assert.doesNotMatch(String(init?.body), /PRIVATE PERSON/);
    return new Response(
      JSON.stringify({
        message: {
          content: JSON.stringify({
            meaning:
              "TEST This is a source-grounded interpretation with adequate context.",
            practice: "TEST Pause and reflect on the situation before you act.",
            question: "TEST What stayed with you?",
          }),
        },
      }),
    );
  });
  const result = s.setting<any>("gitaVerse:1", null);
  assert.equal(result.sanskrit, "TEST Sanskrit source verse text");
  assert.equal(result.explanationKind, "local-ai");
});
