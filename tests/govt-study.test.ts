import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Store, seed } from "../src/server/db.js";
import {
  govtState,
  saveGovtLesson,
  startGovtTest,
  saveGovtAttempt,
  getGovtAttempt,
} from "../src/server/govt-study.js";
import { govtLessons, courseFor } from "../src/shared/govt-course.js";
function setup(t: any) {
  const dir = mkdtempSync(join(tmpdir(), "homer-govt-test-"));
  const s = new Store(dir);
  seed(s);
  t.after(() => {
    s.close();
    rmSync(dir, { recursive: true, force: true });
  });
  return s;
}
test("government lessons persist independently and unfinished lessons stay first", (t) => {
  const s = setup(t);
  const baseline = s.all("study");
  const first = govtLessons[0];
  saveGovtLesson(s, {
    lessonId: first.id,
    notes: "My worked solution",
    completed: false,
  });
  assert.equal(govtState(s).nextLesson, first.id);
  saveGovtLesson(s, {
    lessonId: first.id,
    notes: "My revised solution",
    completed: true,
  });
  assert.equal(govtState(s).nextLesson, govtLessons[1].id);
  assert.equal(s.all("govt_lesson").length, 1);
  assert.equal(govtState(s).progress[0].notes, "My revised solution");
  assert.deepEqual(s.all("study"), baseline);
  const reopened = new Store(s.dir);
  assert.equal(govtState(reopened).completed, 1);
  reopened.close();
});
test("unfinished tests resume and drafts survive reloading without revealing results", (t) => {
  const s = setup(t);
  const a = startGovtTest(s, { mode: "saturday" });
  assert.equal(a.diagnostic, true);
  assert.equal(a.questions.length, 5);
  assert.equal(a.questions[0].answer, undefined);
  saveGovtAttempt(s, a.id, { answers: { percent: 1 }, writing: "draft" });
  const resumed = startGovtTest(s, { mode: "sunday" });
  assert.equal(resumed.id, a.id);
  assert.equal(resumed.answers.percent, 1);
  assert.equal(getGovtAttempt(s, a.id).writing, "draft");
  assert.equal(resumed.results, undefined);
});
test("server scores skipped and wrong answers and Sunday retests clear weaknesses", (t) => {
  const s = setup(t);
  const a = startGovtTest(s, { mode: "saturday" });
  const submitted = saveGovtAttempt(
    s,
    a.id,
    { answers: { percent: 0 }, writing: "" },
    true,
  );
  assert.equal(submitted.score, 0);
  assert.equal(submitted.total, 5);
  assert.equal(govtState(s).review.length, 5);
  const b = startGovtTest(s, { mode: "sunday" });
  const answers = Object.fromEntries(
    b.questions.map((q: any) => [
      q.lessonId,
      govtLessons.find((l) => l.id === q.lessonId)!.answer,
    ]),
  );
  const result = saveGovtAttempt(
    s,
    b.id,
    { answers, writing: "My practice essay" },
    true,
  );
  assert.equal(result.score, 5);
  assert.equal(govtState(s).review.length, 0);
  assert.equal(result.writing, "My practice essay");
  assert.equal(
    saveGovtAttempt(s, b.id, { answers: {}, writing: "overwrite" }, true).score,
    5,
  );
});
test("tracks filter specialty lessons while retaining shared progress", (t) => {
  const s = setup(t);
  saveGovtLesson(s, { lessonId: "percent", notes: "Shared", completed: true });
  s.set("govt-study", { track: "rbi" });
  assert.equal(govtState(s).completed, 1);
  assert.ok(govtState(s).course.some((l) => l.subject === "ESI"));
  assert.ok(!govtState(s).course.some((l) => l.subject === "Costing"));
  assert.ok(courseFor("sebi").some((l) => l.subject === "Costing"));
  assert.ok(!courseFor("bank").some((l) => l.subject === "Company law"));
});
test("invalid IDs and answer keys cannot corrupt other records", (t) => {
  const s = setup(t);
  assert.throws(() =>
    saveGovtLesson(s, { lessonId: "not-a-lesson", notes: "", completed: true }),
  );
  const a = startGovtTest(s, { mode: "saturday" });
  assert.throws(() =>
    saveGovtAttempt(s, a.id, { answers: { companylaw: 1 }, writing: "" }, true),
  );
  assert.throws(() =>
    saveGovtAttempt(s, a.id, { answers: { percent: 9 }, writing: "" }, true),
  );
  assert.equal(getGovtAttempt(s, a.id).submittedAt, null);
  const other = s.put("study", { notes: "protected" });
  assert.throws(() =>
    saveGovtAttempt(s, other.id, { answers: {}, writing: "" }, true),
  );
  assert.equal(s.get(other.id).notes, "protected");
});
test("all course questions have unique IDs and valid answers", () => {
  assert.equal(new Set(govtLessons.map((l) => l.id)).size, govtLessons.length);
  for (const l of govtLessons) {
    assert.equal(l.options.length, 4, l.id);
    assert.ok(l.answer >= 0 && l.answer < l.options.length, l.id);
    assert.ok(l.reading && l.example && l.exercise && l.explanation, l.id);
  }
});
