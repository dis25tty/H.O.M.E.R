import React, { useEffect, useState } from "react";
import {
  BookOpen,
  ArrowRight,
  Check,
  ClipboardCheck,
  ExternalLink,
  GraduationCap,
} from "lucide-react";
import { api } from "./api";
import { Roadmap } from "./roadmaps";
import {
  examTracks,
  type GovtLesson,
  type ExamTrack,
  type syllabusSources,
} from "../shared/govt-course";
import "./govt-study.css";

type Progress = { lessonId: string; notes: string; completed: boolean };
type Result = {
  lessonId: string;
  correct: boolean;
  selected: number | null;
  answer: number;
  explanation: string;
};
type Attempt = {
  id: string;
  mode: string;
  track: ExamTrack;
  date: string;
  startedAt: string;
  submittedAt: string | null;
  diagnostic: boolean;
  answers: Record<string, number>;
  writing: string;
  score?: number;
  total?: number;
  results?: Result[];
  questions?: {
    lessonId: string;
    title: string;
    question: string;
    options: string[];
  }[];
};
type State = {
  today: string;
  weekday: number;
  track: ExamTrack;
  course: GovtLesson[];
  progress: Progress[];
  nextLesson: string | null;
  completed: number;
  review: string[];
  attempts: Attempt[];
  sources: typeof syllabusSources;
  sourceReviewDate: string;
  currentAffairsSources: { name: string; url: string }[];
};
const tabs = [
  "Daily study",
  "Syllabus & lessons",
  "Weekend tests",
  "Progress",
  "Roadmap",
  "Official sources",
] as const;
type Tab = (typeof tabs)[number];

export function GovtStudy() {
  const [state, setState] = useState<State | null>(null);
  const [tab, setTab] = useState<Tab>("Daily study");
  const [selected, setSelected] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function refresh() {
    const value = await api("/govt-study");
    setState(value);
  }
  useEffect(() => {
    void refresh().catch((e) => setError(e.message));
  }, []);
  async function act(work: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not save. Please retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (!state)
    return (
      <section className="panel padded">
        <p role="status">{error || "Loading your government exam journey…"}</p>
        {error && (
          <button className="button" onClick={() => void act(refresh)}>
            Retry
          </button>
        )}
      </section>
    );
  const lesson = state.course.find(
    (l) => l.id === (selected || state.nextLesson),
  );
  const completed = new Set(
    state.progress.filter((p) => p.completed).map((p) => p.lessonId),
  );
  const upcoming = state.course.filter((l) => !completed.has(l.id)).slice(0, 5);
  const active = state.attempts.find((a) => !a.submittedAt);
  function openLesson(id: string) {
    setSelected(id);
    setTab("Daily study");
  }
  return (
    <section
      className="govt-academy"
      aria-label="Government exam learning journey"
    >
      <header className="academy-hero">
        <div>
          <span className="academy-kicker">
            <GraduationCap size={17} /> YOUR GOVERNMENT EXAM JOURNEY
          </span>
          <h2>
            Learn today.
            <br />
            <em>Build your next chapter.</em>
          </h2>
          <p>
            RBI Grade B and SEBI Grade A, with bank officer preparation
            alongside. Your lessons, tests and revision live here.
          </p>
          <label className="academy-track">
            Study focus
            <select
              disabled={busy || (!!attempt && !attempt.submittedAt)}
              value={state.track}
              onChange={(e) =>
                void act(async () => {
                  setState(
                    await api(
                      "/govt-study/track",
                      { track: e.target.value },
                      "PUT",
                    ),
                  );
                  setSelected(null);
                })
              }
            >
              {Object.entries(examTracks).map(([id, name]) => (
                <option value={id} key={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="academy-summary">
          <BookOpen size={28} />
          <strong>
            {state.completed}
            <small> / {state.course.length}</small>
          </strong>
          <span>introductory lessons completed</span>
          <progress
            value={state.completed}
            max={state.course.length}
            aria-label="Course progress"
          />
          <p>
            {state.review.length} topics to revisit ·{" "}
            {state.attempts.filter((a) => a.submittedAt).length} tests submitted
          </p>
        </div>
      </header>
      <nav className="academy-tabs" aria-label="Government study sections">
        {tabs.map((t) => (
          <button
            key={t}
            aria-current={tab === t ? "page" : undefined}
            onClick={() => {
              setTab(t);
              if (t === "Daily study") setSelected(null);
            }}
          >
            {t}
          </button>
        ))}
      </nav>
      {error && (
        <p role="alert" className="academy-error">
          {error}
        </p>
      )}
      {tab === "Daily study" && (
        <>
          <div className="academy-day">
            <span>
              {state.today} ·{" "}
              {state.weekday === 6
                ? "Saturday · test and analysis"
                : state.weekday === 0
                  ? "Sunday · retest and writing"
                  : "Weekday · read, practice, recall"}
            </span>
            {(state.weekday === 0 || state.weekday === 6) && (
              <button
                className="button secondary"
                onClick={() => setTab("Weekend tests")}
              >
                Open weekend practice <ArrowRight size={15} />
              </button>
            )}
          </div>
          <div className="academy-layout">
            <div>
              {lesson ? (
                <LessonReader
                  key={lesson.id}
                  lesson={lesson}
                  saved={state.progress.find((p) => p.lessonId === lesson.id)}
                  onSaved={refresh}
                />
              ) : (
                <section className="academy-card">
                  <h3>First pass complete</h3>
                  <p>
                    Revisit weak topics and take cumulative practice tests.
                    Completing these introductory lessons is a foundation, not
                    proof of full exam readiness.
                  </p>
                  <button
                    className="button"
                    onClick={() => setTab("Weekend tests")}
                  >
                    Practice and revise
                  </button>
                </section>
              )}
            </div>
            <aside className="academy-side">
              <section className="academy-card">
                <span className="academy-kicker">YOUR WEEKDAY · 2 HOURS</span>
                <h3>One topic, understood well.</h3>
                <ol>
                  <li>25 min · read the lesson and source material</li>
                  <li>35 min · work the example and written exercise</li>
                  <li>30 min · topic drills and revisit mistakes</li>
                  <li>20 min · current affairs reading</li>
                  <li>10 min · closed-book recall and notes</li>
                </ol>
                <p>
                  Move these blocks around work and your 75 Hard routine.
                  Unfinished lessons remain in your queue.
                </p>
              </section>
              <section className="academy-card">
                <h3>Next five study days</h3>
                {upcoming.map((l, i) => (
                  <button
                    className="academy-queue"
                    onClick={() => openLesson(l.id)}
                    key={l.id}
                  >
                    <span>{i + 1}</span>
                    <div>
                      <small>{l.subject}</small>
                      {l.title}
                    </div>
                    <ArrowRight size={14} />
                  </button>
                ))}
              </section>
            </aside>
          </div>
          <section className="academy-card">
            <span className="academy-kicker">DAILY CURRENT AFFAIRS</span>
            <h3>Read one official update. Explain why it matters.</h3>
            <p>
              Record the publication date, the main change, who is affected and
              its link to your syllabus in your lesson notes. These links open
              official sources; headlines are not fetched automatically.
            </p>
            <div className="academy-source-links">
              {state.currentAffairsSources.map((s) => (
                <a href={s.url} target="_blank" rel="noreferrer" key={s.name}>
                  {s.name} <ExternalLink size={13} />
                </a>
              ))}
            </div>
          </section>
        </>
      )}
      {tab === "Syllabus & lessons" && (
        <>
          <section className="academy-card">
            <h3>Your syllabus becomes a reading sequence.</h3>
            <p>
              {state.course.length} original introductory lessons for your
              selected focus. Each includes an explanation, example, exercise
              and concept check. Use the official documents for the complete
              examinable scope and deeper study; short lessons do not replace
              full subject preparation.
            </p>
            <button
              className="button secondary"
              onClick={() => setTab("Official sources")}
            >
              View syllabus documents
            </button>
          </section>
          <div className="academy-subjects">
            {[...new Set(state.course.map((l) => l.subject))].map((subject) => (
              <section className="academy-card" key={subject}>
                <h3>{subject}</h3>
                {state.course
                  .filter((l) => l.subject === subject)
                  .map((l) => (
                    <button
                      key={l.id}
                      className="academy-queue"
                      onClick={() => openLesson(l.id)}
                    >
                      <span>
                        {completed.has(l.id) ? (
                          <Check size={15} />
                        ) : (
                          <BookOpen size={15} />
                        )}
                      </span>
                      <div>
                        {l.title}
                        <small>
                          {state.review.includes(l.id)
                            ? "Needs revision"
                            : completed.has(l.id)
                              ? "Read and practiced"
                              : "Ready to read"}
                        </small>
                      </div>
                      <ArrowRight size={14} />
                    </button>
                  ))}
              </section>
            ))}
          </div>
        </>
      )}
      {tab === "Weekend tests" && (
        <>
          <div className="academy-subjects">
            <section className="academy-card">
              <span className="academy-kicker">SATURDAY</span>
              <h3>Test what you have learned.</h3>
              <p>
                Up to 10 questions from your most recently completed lessons.
                Aim for 15 minutes, then spend 30 minutes explaining mistakes.
                With no completed lessons, start a five-question diagnostic.
              </p>
              <button
                disabled={busy}
                className="button"
                onClick={() =>
                  void act(async () => {
                    setAttempt(
                      await api("/govt-study/test", { mode: "saturday" }),
                    );
                  })
                }
              >
                {active ? "Resume unfinished test" : "Start Saturday test"}
              </button>
            </section>
            <section className="academy-card">
              <span className="academy-kicker">SUNDAY</span>
              <h3>Retest. Write. Reflect.</h3>
              <p>
                Revisit topics missed in your latest answers, then write 200
                words on digital finance and inclusion. If there are no weak
                topics, practice covered material. Allow 45–60 minutes including
                review.
              </p>
              <button
                disabled={busy}
                className="button secondary"
                onClick={() =>
                  void act(async () => {
                    setAttempt(
                      await api("/govt-study/test", { mode: "sunday" }),
                    );
                  })
                }
              >
                {active ? "Resume unfinished test" : "Start Sunday retest"}
              </button>
            </section>
          </div>
          <p className="academy-fine">
            These are introductory topic tests, available any day—not full exam
            mocks. +1 per correct answer, 0 for wrong or skipped answers; no
            negative marking or enforced deadline. Actual exam patterns differ.
          </p>
          {attempt && (
            <TestPanel
              key={attempt.id}
              attempt={attempt}
              onChange={setAttempt}
              onSubmitted={refresh}
            />
          )}
        </>
      )}
      {tab === "Progress" && (
        <>
          <section className="academy-card">
            <h3>Your revision queue</h3>
            <p>
              Based on the latest submitted answer for each topic. A correct
              answer in a later test clears it from this queue.
            </p>
            {state.review.length ? (
              state.course
                .filter((l) => state.review.includes(l.id))
                .map((l) => (
                  <button
                    className="academy-queue"
                    key={l.id}
                    onClick={() => openLesson(l.id)}
                  >
                    <BookOpen size={16} />
                    {l.title}
                    <ArrowRight size={14} />
                  </button>
                ))
            ) : (
              <p>
                No mistakes recorded yet. Take a test to identify weak topics.
              </p>
            )}
          </section>
          <section className="academy-card">
            <h3>Test history</h3>
            {state.attempts.length ? (
              state.attempts.map((a) => (
                <button
                  className="academy-queue"
                  key={a.id}
                  onClick={() =>
                    void act(async () => {
                      setAttempt(await api(`/govt-study/test/${a.id}`));
                      setTab("Weekend tests");
                    })
                  }
                >
                  <ClipboardCheck size={18} />
                  <div>
                    {a.date} ·{" "}
                    {a.mode === "saturday" ? "Topic test" : "Retest & writing"}
                    <small>
                      {examTracks[a.track]} ·{" "}
                      {a.submittedAt
                        ? `${a.score} / ${a.total}`
                        : "In progress"}
                    </small>
                  </div>
                  <ArrowRight size={14} />
                </button>
              ))
            ) : (
              <p>Your submitted tests will appear here.</p>
            )}
          </section>
        </>
      )}
      {tab === "Roadmap" && <Roadmap kind="exams" />}
      {tab === "Official sources" && (
        <>
          <section className="academy-card">
            <h3>Official scope, clearly dated.</h3>
            <p>
              Source review: {state.sourceReviewDate}. Recruitment notices can
              change. RBI's full current syllabus still needs verification; bank
              aptitude topic names in this course are a teaching breakdown. No
              automatic exam alerts have been enabled.
            </p>
            <p>
              Your eligibility and whether a role improves on ₹80,000+ monthly
              pay still need your age, marks, branch, experience and a
              gross-versus-take-home comparison. Clerk roles are not the main
              study target here.
            </p>
          </section>
          {state.sources.map((s) => (
            <section className="academy-card" key={s.exam}>
              <span className="academy-kicker">{s.status}</span>
              <h3>{s.exam}</h3>
              <p>{s.scope}</p>
              <a href={s.url} target="_blank" rel="noreferrer">
                Open official syllabus / recruitment source{" "}
                <ExternalLink size={14} />
              </a>
            </section>
          ))}
        </>
      )}
    </section>
  );
}

function LessonReader({
  lesson,
  saved,
  onSaved,
}: {
  lesson: GovtLesson;
  saved?: Progress;
  onSaved: () => Promise<void>;
}) {
  const [notes, setNotes] = useState(saved?.notes || "");
  const [answer, setAnswer] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function save(completed: boolean) {
    setBusy(true);
    setNotice("");
    try {
      await api("/govt-study/lesson", {
        lessonId: lesson.id,
        notes,
        completed,
      });
      await onSaved();
      setNotice(
        completed ? "Lesson completed and notes saved." : "Notes saved.",
      );
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Save failed. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className="academy-card academy-lesson">
      <span className="academy-kicker">
        {lesson.subject} · READ → PRACTICE → RECALL
      </span>
      <h3>{lesson.title}</h3>
      <p className="academy-reading">{lesson.reading}</p>
      <div className="academy-example">
        <strong>Worked example</strong>
        <p>{lesson.example}</p>
      </div>
      <h4>Your written practice</h4>
      <p>{lesson.exercise}</p>
      <fieldset className="academy-question">
        <legend>Check your understanding: {lesson.question}</legend>
        {lesson.options.map((o, i) => (
          <label key={o}>
            <input
              type="radio"
              name={`lesson-${lesson.id}`}
              checked={answer === i}
              onChange={() => {
                setAnswer(i);
                setChecked(false);
              }}
            />
            {o}
          </label>
        ))}
        <button
          className="button secondary"
          disabled={answer === null}
          onClick={() => setChecked(true)}
        >
          Check answer
        </button>
        {checked && (
          <p role="status">
            <strong>
              {answer === lesson.answer ? "Correct. " : "Revisit this. "}
            </strong>
            {lesson.explanation}
          </p>
        )}
      </fieldset>
      <label className="academy-notes">
        Your explanation, practice work and current-affairs notes
        <textarea
          rows={6}
          maxLength={12000}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Explain the idea without looking, work the exercise, and add today's official source link…"
        />
      </label>
      <div className="academy-actions">
        <button
          disabled={busy}
          className="button secondary"
          onClick={() => void save(saved?.completed || false)}
        >
          Save notes
        </button>
        <button
          disabled={busy || !checked}
          className="button"
          onClick={() => void save(true)}
        >
          {saved?.completed ? "Save completed lesson" : "Mark read & practiced"}
          <Check size={15} />
        </button>
      </div>
      <p className="academy-fine">
        Check the concept question before marking complete. Save your notes
        before opening another lesson. Notes and completions are stored in
        HOMER, separately from job preparation.
      </p>
      {notice && <p role="status">{notice}</p>}
    </article>
  );
}

function TestPanel({
  attempt,
  onChange,
  onSubmitted,
}: {
  attempt: Attempt;
  onChange: (a: Attempt) => void;
  onSubmitted: () => Promise<void>;
}) {
  const [writing, setWriting] = useState(attempt.writing);
  const [selectedAnswers, setSelectedAnswers] = useState(attempt.answers);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function save(answers: Record<string, number>, submit = false) {
    setSelectedAnswers(answers);
    setBusy(true);
    setNotice("");
    try {
      const result = await api(
        `/govt-study/test/${attempt.id}${submit ? "/submit" : ""}`,
        { answers, writing },
        submit ? "POST" : "PUT",
      );
      onChange(result);
      if (submit) await onSubmitted();
      setNotice(
        submit
          ? "Test submitted. Review the explanations below."
          : "Draft saved.",
      );
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Save failed. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="academy-card academy-test">
      <span className="academy-kicker">
        {attempt.diagnostic
          ? "STARTING DIAGNOSTIC"
          : attempt.mode === "saturday"
            ? "SATURDAY TOPIC TEST"
            : "SUNDAY RETEST"}{" "}
        · {examTracks[attempt.track]}
      </span>
      <h3>
        {attempt.submittedAt
          ? `Your score: ${attempt.score} / ${attempt.total}`
          : "Pause the notes. Try it yourself."}
      </h3>
      {attempt.questions?.map((q, n) => {
        const result = attempt.results?.find((r) => r.lessonId === q.lessonId);
        return (
          <fieldset
            className="academy-question"
            disabled={busy || !!attempt.submittedAt}
            key={q.lessonId}
          >
            <legend>
              {n + 1}. {q.question}
            </legend>
            {q.options.map((o, i) => (
              <label key={o}>
                <input
                  type="radio"
                  name={`test-${attempt.id}-${q.lessonId}`}
                  checked={selectedAnswers[q.lessonId] === i}
                  onChange={() =>
                    void save({ ...selectedAnswers, [q.lessonId]: i })
                  }
                />
                {o}
              </label>
            ))}
            {!attempt.submittedAt &&
              selectedAnswers[q.lessonId] !== undefined && (
                <button
                  className="button secondary"
                  onClick={() => {
                    const answers = { ...selectedAnswers };
                    delete answers[q.lessonId];
                    void save(answers);
                  }}
                >
                  Clear answer
                </button>
              )}
            {result && (
              <p className="academy-feedback">
                <strong>
                  {result.correct
                    ? "Correct"
                    : result.selected === null
                      ? "Skipped"
                      : "Incorrect"}{" "}
                  · {q.options[result.answer]}
                </strong>
                <br />
                {result.explanation}
              </p>
            )}
          </fieldset>
        );
      })}
      {attempt.mode === "sunday" && (
        <>
          <label className="academy-notes">
            Writing practice · 200 words: Evaluate digital finance as a tool for
            financial inclusion.
            <textarea
              rows={8}
              maxLength={20000}
              disabled={busy || !!attempt.submittedAt}
              value={writing}
              onChange={(e) => setWriting(e.target.value)}
            />
          </label>
          <p className="academy-fine">
            {writing.trim() ? writing.trim().split(/\s+/).length : 0} words ·
            Self-review: answer the question, explain benefits, address
            exclusion/fraud, suggest safeguards, check clarity. Writing is saved
            for review and is not automatically graded.
          </p>
        </>
      )}
      {!attempt.submittedAt && (
        <div className="academy-actions">
          <button
            className="button secondary"
            disabled={busy}
            onClick={() => void save(selectedAnswers)}
          >
            Save test draft
          </button>
          <button
            className="button"
            disabled={busy}
            onClick={() => void save(selectedAnswers, true)}
          >
            Submit {Object.keys(selectedAnswers).length} /{" "}
            {attempt.questions?.length} answered
          </button>
        </div>
      )}
      {notice && <p role="status">{notice}</p>}
    </section>
  );
}
