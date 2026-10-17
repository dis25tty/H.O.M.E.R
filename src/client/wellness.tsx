import React, { useEffect, useState } from "react";
import { api } from "./api";
import { ExerciseTimer } from "./exercise-timer";
import { Roadmap } from "./roadmaps";
import { activityRhythm } from "../shared/activity-rhythm";
import "./wellness.css";

export function Wellness({
  today,
}: {
  today: string;
  onNavigate?: (page: string) => void;
}) {
  const [tab, setTab] = useState("75 Hard");
  const [weights, setWeights] = useState<
    { id: string; date: string; kg: number }[]
  >([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function refresh() {
    const state = await api("/wellness?date=" + today);
    setWeights(state.weights);
  }
  useEffect(() => {
    void refresh().catch((e) => setError(e.message));
  }, [today]);
  return (
    <div className="wellness">
      <nav className="journey-tabs" aria-label="Wellness sections">
        {["75 Hard", "Movement", "Progress", "Timetable"].map((name) => (
          <button
            key={name}
            className={tab === name ? "selected" : ""}
            aria-current={tab === name ? "page" : undefined}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
      </nav>
      {error && <p role="alert">{error}</p>}
      {tab === "75 Hard" && <Roadmap kind="hard" today={today} />}
      {tab === "Movement" && (
        <section className="journey-card">
          <h2>Make time for movement.</h2>
          <p>Your exercise timer for walks, strength sessions and yoga.</p>
          <ExerciseTimer />
        </section>
      )}
      {tab === "Progress" && (
        <section className="journey-card">
          <h2>Your weight history</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const values = new FormData(form);
              setBusy(true);
              setError("");
              setNotice("");
              try {
                await api("/wellness/weights", {
                  date: values.get("date"),
                  kg: Number(values.get("kg")),
                });
                await refresh();
                setNotice("Weight saved.");
                form.reset();
              } catch (e) {
                setError(
                  e instanceof Error ? e.message : "Could not save weight.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            <fieldset disabled={busy}>
              <label className="field">
                Date
                <input type="date" name="date" defaultValue={today} required />
              </label>
              <label className="field">
                Weight (kg)
                <input
                  type="number"
                  name="kg"
                  min="20"
                  max="400"
                  step="0.1"
                  required
                />
              </label>
              <button className="button" type="submit">
                Log weight
              </button>
            </fieldset>
          </form>
          {notice && <p role="status">{notice}</p>}
          <div className="journey-rows">
            {weights.length ? (
              weights.map((w) => (
                <div key={w.id}>
                  <span>{w.date}</span>
                  <strong>{w.kg} kg</strong>
                </div>
              ))
            ) : (
              <p>No weights recorded yet.</p>
            )}
          </div>
        </section>
      )}
      {tab === "Timetable" && (
        <section className="journey-card">
          <h2>Your daily rhythm</h2>
          <div className="journey-rows">
            {activityRhythm.map((item) => (
              <div key={item.key}>
                <time>{item.time}</time>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.detail}</small>
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
