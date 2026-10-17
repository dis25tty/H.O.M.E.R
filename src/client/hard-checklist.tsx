import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BookOpen, Camera, Check, Droplets, Dumbbell, Leaf, Sun } from "lucide-react";
import { api } from "./api";
import "./hard-checklist.css";

const commitments = [
  { key: "nutrition", title: "Follow my nutrition plan", detail: "No cheat meals or alcohol", Icon: Leaf },
  { key: "outdoor-workout", title: "Outdoor workout", detail: "45 minutes · first session", Icon: Sun },
  { key: "second-workout", title: "Second workout", detail: "45 minutes · a separate session", Icon: Dumbbell },
  { key: "water", title: "Daily water requirement", detail: "Your 75 Hard hydration commitment", Icon: Droplets },
  { key: "reading", title: "Read 10 pages", detail: "Nonfiction / personal development", Icon: BookOpen },
  { key: "photo", title: "Take my progress photo", detail: "Mark it done; keep the photo privately", Icon: Camera },
];

export function HardChecklist({ today }: { today: string }) {
  const [date, setDate] = useState(today);
  return (
    <section className="hard-checklist" aria-label="75 Hard daily checklist">
      <header className="hard-checklist-heading">
        <div><span className="roadmap-eyebrow">YOUR DAILY CHECK-IN</span><h3>Small checks. Real consistency.</h3><p>Check off each commitment as you finish it.</p></div>
        <label className="hard-checklist-date">Tracking date<input aria-label="75 Hard tracking date" type="date" value={date} max={today} onChange={(e) => { if (e.target.value && e.target.value <= today) setDate(e.target.value); }} /></label>
      </header>
      <ChecklistDay key={date} date={date} />
    </section>
  );
}

function ChecklistDay({ date }: { date: string }) {
  const [done, setDone] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState("");
  const savingRef = useRef(false);
  useEffect(() => {
    let alive = true;
    setLoaded(false);
    setError("");
    void api(`/wellness?date=${date}`).then((state) => {
      if (!alive) return;
      setDone(commitments.filter((item) => state.checks.some((row: { key: string; done: boolean }) => row.key === `75hard:${item.key}` && row.done)).map((item) => item.key));
      setLoaded(true);
    }).catch((e) => { if (alive) setError(e instanceof Error ? e.message : "Could not load your checklist."); });
    return () => { alive = false; };
  }, [date, attempt]);

  async function toggle(key: string) {
    if (!loaded || savingRef.current) return;
    savingRef.current = true;
    setSaving(key);
    setError("");
    setNotice("");
    const next = !done.includes(key);
    try {
      await api("/wellness/checks", { date, key: `75hard:${key}`, done: next });
      setDone((previous) => next ? [...previous.filter((item) => item !== key), key] : previous.filter((item) => item !== key));
      setNotice("Saved to your wellness records.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save. Please try again.");
    } finally {
      savingRef.current = false;
      setSaving(null);
    }
  }
  const count = done.length;
  return (
    <>
      <div className="hard-checklist-body">
        <div className="hard-daily-summary">
          <div className="hard-completion-ring" style={{ "--completion": `${count / commitments.length * 100}%` } as CSSProperties} aria-hidden="true"><div>{count === commitments.length ? <Check size={34} /> : <><strong>{count}</strong><span>OF {commitments.length}</span></>}</div></div>
          <strong>{loaded ? count === commitments.length ? "Day complete" : "One step at a time" : "Loading your day…"}</strong>
          <span>{count === commitments.length ? "Every commitment recorded." : "Every completed commitment counts."}</span>
          <progress aria-label="Daily commitments completed" value={count} max={commitments.length} />
          <p>{count} of {commitments.length} completed</p>
        </div>
        <div className="hard-task-grid">
          {commitments.map(({ key, title, detail, Icon }) => (
            <label className={`hard-task ${done.includes(key) ? "is-complete" : ""}`} key={key}>
              <input type="checkbox" checked={done.includes(key)} disabled={!loaded || saving !== null} onChange={() => void toggle(key)} aria-label={title} />
              <span className="hard-task-icon" aria-hidden="true"><Icon size={20} /></span>
              <span className="hard-task-copy"><strong>{title}</strong><small>{saving === key ? "Saving…" : detail}</small></span>
            </label>
          ))}
        </div>
      </div>
      <div className="hard-checklist-footer">
        <p role="status">{saving ? "Saving your check-in…" : notice || "Saved by date. You can come back and update a check."}</p>
        <span>Daily completion is separate from roadmap milestones.</span>
      </div>
      {error && <div className="hard-checklist-error" role="alert">{error}{!loaded && <button type="button" onClick={() => setAttempt((value) => value + 1)}>Retry loading</button>}</div>}
    </>
  );
}
