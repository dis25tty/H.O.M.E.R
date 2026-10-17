import { useEffect, useState } from "react";
import { api } from "./api";
import { speakReply } from "./voice";
import {
  gitaChapters,
  gitaReference,
  type GitaReading,
  type GitaState,
} from "../shared/gita";
import "./gita-journey.css";

export function GitaJourney({
  date,
  active,
}: {
  date: string;
  active: boolean;
}) {
  const [data, setData] = useState<GitaState | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [review, setReview] = useState<GitaReading | null>(null),
    [note, setNote] = useState(""),
    [notice, setNotice] = useState("");
  const reading = review || data?.reading;
  useEffect(() => {
    if (!active) return;
    let alive = true;
    const load = async () => {
      try {
        const result = await api("/gita");
        if (alive) {
          setData(result);
          setError("");
        }
      } catch (e) {
        if (alive) setError((e as Error).message);
      }
    };
    void load();
    const id = setInterval(() => void load(), 15000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [date, active]);
  useEffect(() => {
    if (!review) setNote(data?.note || "");
  }, [data?.journey.index, !!data, review?.index]);
  async function refresh() {
    setBusy(true);
    try {
      setData(await api("/gita/refresh", {}));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function markRead() {
    if (!data) return;
    setBusy(true);
    try {
      setData(await api("/gita/read", { index: data.journey.index }));
      setNotice(
        "A small step, kept. Your next verse opens on the next local calendar day.",
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function browse(value: string) {
    if (value === "today") {
      setReview(null);
      setNote(data?.note || "");
      setNotice("");
      return;
    }
    setBusy(true);
    try {
      const result = await api(`/gita/history/${value}`);
      if (!result.reading)
        throw new Error("This saved reading is unavailable.");
      setReview(result.reading);
      setNote(result.note);
      setNotice("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function saveNote() {
    if (!reading) return;
    setBusy(true);
    try {
      await api("/gita/note", { index: reading.index, note });
      if (!review && data) setData({ ...data, note });
      setNotice("Your reflection is saved privately on this Mac.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="gita-sanctuary" aria-label="Your Bhagavad Gita journey">
      <header className="gita-intro">
        <div className="gita-emblem" aria-hidden="true">
          <svg viewBox="0 0 120 100">
            <path d="M60 84C27 71 30 43 60 12C90 43 93 71 60 84Z" />
            <path d="M60 84C24 88 12 57 14 35C40 36 62 56 60 84ZM60 84C96 88 108 57 106 35C80 36 58 56 60 84Z" />
            <path d="M22 92H98" />
          </svg>
        </div>
        <small>THE BHAGAVAD GITA · A DAILY JOURNEY</small>
        <h2>
          Come as you are.
          <br />
          Read with an open heart.
        </h2>
        <p>One shloka. A little understanding. Something to carry into life.</p>
      </header>
      <div className="gita-progress-panel">
      <div className="gita-progress">
        <span>
          {data
            ? `${data.completed} of ${data.total} verses read`
            : "Beginning your journey"}
        </span>
        <span>18 chapters · your own pace</span>
        <progress
          aria-label="Gita reading progress"
          max={data?.total || 701}
          value={data?.completed || 0}
        />
      </div>
      <div className="gita-chapters" aria-label="Chapter progress">
        {gitaChapters.map((chapter, index) => (
          <span
            key={chapter[1]}
            className={reading?.chapter === index + 1 ? "current" : ""}
            title={`Chapter ${index + 1}: ${chapter[1]} · ${chapter[0]} verses`}
          >
            {index + 1}
          </span>
        ))}
      </div>
      </div>
      {error && <p role="alert">{error}</p>}
      {!data && !error && <p role="status">Fetching your reading…</p>}
      {data?.error && (
        <p className="gita-source-notice" role="status">
          {data.error}
        </p>
      )}
      {data?.journey.finished && (
        <p className="gita-complete">
          You have read every verse in this edition. Let understanding keep
          unfolding. Your readings and reflections remain here to revisit.
        </p>
      )}
      {data && (
        <div className="gita-reader-tools">
          <label>
            Reading{" "}
            <select
              aria-label="Choose a saved Gita reading"
              disabled={busy}
              value={review ? String(review.index) : "today"}
              onChange={(e) => void browse(e.target.value)}
            >
              <option value="today">Your current verse</option>
              {data.history
                .filter((row) => row.index !== data.journey.index)
                .map((row) => (
                  <option value={row.index} key={row.index}>
                    {row.chapter}.{row.verse} · read {row.date}
                  </option>
                ))}
            </select>
          </label>
          <button disabled={busy} onClick={() => void refresh()}>
            Check online source
          </button>
        </div>
      )}
      {reading && (
        <>
          <article className="gita-verse">
            <small>
              {review ? "REVISITING" : "YOUR DAILY READING"} · CHAPTER{" "}
              {reading.chapter}, VERSE {reading.verse}
            </small>
            <h3>{reading.title}</h3>
            <p className="gita-sanskrit" lang="sa">
              {reading.sanskrit}
            </p>
            <details>
              <summary>Pronunciation guide</summary>
              <p className="gita-transliteration">{reading.transliteration}</p>
            </details>
          </article>
          <div className="gita-understanding-grid">
          <div className="gita-meaning">
            <small>THE TRANSLATION · {reading.translator}</small>
            <p>{reading.translation}</p>
            <a href={reading.sourceUrl} target="_blank" rel="noreferrer">
              Read the source ↗
            </a>
          </div>
          <div className="gita-insight">
            <small>
              {reading.explanation
                ? "A CLOSER READING"
                : "WHERE WE ARE IN THE STORY"}
            </small>
            <p>{reading.explanation?.meaning || reading.context}</p>
            <small>
              {reading.explanationKind === "local-ai"
                ? "HOMER’s locally generated interpretation; compare with the source. It is not a quotation from scripture."
                : reading.explanationKind === "authored"
                  ? "HOMER’s introductory reflection, offered as an interpretation."
                  : data?.explaining
                    ? "HOMER is preparing a verse-specific reflection on this Mac…"
                    : reading.explanationError ||
                      "Verse-specific reflection needs the local Ollama model. The translation above is available now."}
            </small>
          </div>
          </div>
          <div className="gita-practice">
            <small>CARRY IT INTO TODAY</small>
            <p>
              {reading.explanation?.practice ||
                "Read the verse once more, slowly. Notice one word or image that stays with you; you do not have to resolve its meaning immediately."}
            </p>
          </div>
          <div className="gita-actions">
            <button
              disabled={busy}
              onClick={() =>
                void speakReply(
                  `Bhagavad Gita, chapter ${reading.chapter}, verse ${reading.verse}. Translation by ${reading.translator}. ${reading.translation}. ${reading.explanation?.meaning || reading.context}`,
                )
              }
            >
              Listen to the meaning
            </button>
            {!review && (
              <button
                className="gita-primary"
                disabled={busy || !!data?.journey.readOn}
                onClick={() => void markRead()}
              >
                {data?.journey.readOn
                  ? "Read for today ✓"
                  : "I’ve read today’s verse"}
              </button>
            )}
          </div>
          {!review && data?.journey.readOn && !data.journey.finished && (
            <p className="gita-next">
              Next: {gitaReference(data.journey.index + 1).chapter}.
              {gitaReference(data.journey.index + 1).verse} · available
              tomorrow. Stay with this verse for as long as you like.
            </p>
          )}
          <details className="gita-journal">
            <summary>A thought to keep</summary>
            <label htmlFor="gita-reflection">
              {reading.explanation?.question ||
                "What did this verse bring up for you?"}
            </label>
            <textarea
              id="gita-reflection"
              value={note}
              maxLength={4000}
              onChange={(e) => setNote(e.target.value)}
              placeholder="A sentence is enough. This stays on your Mac."
            />
            <button disabled={busy} onClick={() => void saveNote()}>
              Save my reflection
            </button>
          </details>
          <p role="status">{notice}</p>
          <details className="gita-edition">
            <summary>About your journey & sources</summary>
            <p>
              We follow the Vedic Scriptures API’s 701-verse numbering,
              including Arjuna’s opening question in chapter 13. Other editions
              count 700. Every verse in this edition is included, from 1.1 to
              18.78.
            </p>
            <p>
              Mark a verse read to unlock the next one on the following local
              day. Missed days do not skip verses. HOMER checks the online
              source daily while its local server is running and keeps
              downloaded readings for offline use. Only the verse reference goes
              to the public source; your notes and personal data stay here.
            </p>
            <p>
              {review ? "Saved reading" : data?.sourceStatus} · downloaded{" "}
              {new Date(reading.fetchedAt).toLocaleString()}
            </p>
            <a
              href={`https://www.gitasupersite.iitk.ac.in/srimad?language=dv&field_chapter_value=${reading.chapter}&field_nsutra_value=${reading.verse}`}
              target="_blank"
              rel="noreferrer"
            >
              Compare translations at IIT Kanpur’s Gita Supersite ↗
            </a>
          </details>
        </>
      )}
      {data && !reading && (
        <button disabled={busy} onClick={() => void refresh()}>
          Retry downloading this verse
        </button>
      )}
    </section>
  );
}
