import { z } from "zod";
import { Store, localDate, now } from "./db.js";
import {
  courseFor,
  govtLessons,
  syllabusSources,
  currentAffairsSources,
  type ExamTrack,
} from "../shared/govt-course.js";

export const govtTrackSchema = z.enum(["all", "rbi", "sebi", "bank"]);
export function govtToday(s: Store) {
  return localDate(
    new Date(),
    s.setting("profile", { timezone: "Asia/Kolkata" }).timezone,
  );
}
export function govtState(s: Store) {
  const settings = s.setting("govt-study", { track: "all" as ExamTrack });
  const course = courseFor(settings.track);
  const progress = s.all("govt_lesson");
  const completed = new Set(
    progress.filter((p) => p.completed).map((p) => p.lessonId),
  );
  const next = course.find((l) => !completed.has(l.id));
  const today = govtToday(s);
  const weekday = new Date(today + "T12:00:00Z").getUTCDay();
  const attempts = s.all("govt_attempt");
  const latestAnswers = new Map<string, boolean>();
  for (const attempt of attempts
    .filter((a) => a.submittedAt)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))) {
    for (const result of attempt.results || [])
      if (!latestAnswers.has(result.lessonId))
        latestAnswers.set(result.lessonId, result.correct);
  }
  return {
    today,
    weekday,
    track: settings.track,
    course,
    progress,
    nextLesson: next?.id || null,
    completed: course.filter((l) => completed.has(l.id)).length,
    review: course
      .filter((l) => latestAnswers.get(l.id) === false)
      .map((l) => l.id),
    attempts: attempts.map(({ results, ...a }) => ({
      ...a,
      ...(a.submittedAt ? { results } : {}),
    })),
    sources: syllabusSources,
    currentAffairsSources,
    sourceReviewDate: "2026-10-04",
  };
}
export function saveGovtLesson(s: Store, body: unknown) {
  const data = z
    .object({
      lessonId: z.string(),
      notes: z.string().max(12000),
      completed: z.boolean(),
    })
    .parse(body);
  if (!govtLessons.some((l) => l.id === data.lessonId))
    throw new Error("Unknown government lesson");
  const old = s.all("govt_lesson").find((p) => p.lessonId === data.lessonId);
  return s.put(
    "govt_lesson",
    { ...data, completedAt: data.completed ? old?.completedAt || now() : null },
    old?.id,
  );
}
export function startGovtTest(s: Store, body: unknown) {
  const { mode } = z
    .object({ mode: z.enum(["saturday", "sunday"]) })
    .parse(body);
  // Resume an unfinished attempt rather than changing its questions or losing answers.
  const active = s.all("govt_attempt").find((a) => !a.submittedAt);
  if (active) return publicAttempt(active);
  const state = govtState(s);
  const completed = new Set(
    state.progress.filter((p) => p.completed).map((p) => p.lessonId),
  );
  const learned = state.course.filter((l) => completed.has(l.id));
  const weak = state.course.filter((l) => state.review.includes(l.id));
  const pool = mode === "sunday" && weak.length ? weak : learned;
  const questionIds = (
    pool.length ? pool.slice(-10) : state.course.slice(0, 5)
  ).map((l) => l.id);
  const attempt = s.put("govt_attempt", {
    mode,
    track: state.track,
    date: state.today,
    startedAt: now(),
    submittedAt: null,
    diagnostic: !pool.length,
    questionIds,
    answers: {},
    writing: "",
  });
  return publicAttempt(attempt);
}
function publicAttempt<T extends Record<string, any>>(attempt: T) {
  return {
    ...attempt,
    questions: attempt.questionIds.map((id: string) => {
      const l = govtLessons.find((l) => l.id === id)!;
      return {
        lessonId: id,
        title: l.title,
        question: l.question,
        options: l.options,
      };
    }),
  };
}
export function getGovtAttempt(s: Store, id: string) {
  return publicAttempt(s.get(id, "govt_attempt"));
}
export function saveGovtAttempt(
  s: Store,
  id: string,
  body: unknown,
  submit = false,
) {
  const data = z
    .object({
      answers: z.record(z.string(), z.number().int().min(0).max(3)),
      writing: z.string().max(20000),
    })
    .parse(body);
  return s.transaction(() => {
    const attempt = s.get(id, "govt_attempt");
    if (attempt.submittedAt) return publicAttempt(attempt);
    if (
      Object.keys(data.answers).some((id) => !attempt.questionIds.includes(id))
    )
      throw new Error("Answer is not part of this test");
    const results = submit
      ? attempt.questionIds.map((lessonId: string) => {
          const l = govtLessons.find((l) => l.id === lessonId)!;
          const selected = data.answers[lessonId];
          return {
            lessonId,
            selected: selected ?? null,
            correct: selected === l.answer,
            answer: l.answer,
            explanation: l.explanation,
          };
        })
      : undefined;
    return publicAttempt(
      s.put(
        "govt_attempt",
        {
          ...attempt,
          ...data,
          ...(results
            ? {
                results,
                score: results.filter((r: { correct: boolean }) => r.correct)
                  .length,
                total: results.length,
                submittedAt: now(),
              }
            : {}),
        },
        id,
      ),
    );
  });
}
