import { useEffect, useState } from "react";
import { speakReply, voiceEnabled } from "./voice";

export function ExerciseTimer() {
  const [end, setEnd] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [message, setMessage] = useState("Choose a comfortable duration.");
  useEffect(() => {
    if (!end) return;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds === 0) {
        setEnd(null);
        setMessage("Session finished. Cool down and drink some water.");
        if (voiceEnabled())
          void speakReply(
            "Your movement session is finished. Take a moment to cool down.",
          );
        if (
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
        )
          new Notification("HOMER · Session finished", {
            body: "Cool down and drink some water.",
          });
      }
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [end]);
  return (
    <div className="exercise-timer">
      <div className="timer-actions">
        {[5, 10, 20, 30].map((minutes) => (
          <button
            className="button secondary"
            key={minutes}
            onClick={() => {
              setRemaining(minutes * 60);
              setEnd(Date.now() + minutes * 60000);
              setMessage("Move at a pace where you can still talk.");
            }}
          >
            {minutes} min
          </button>
        ))}
      </div>
      <p role="timer" aria-label="Exercise time remaining">
        {String(Math.floor(remaining / 60)).padStart(2, "0")}:
        {String(remaining % 60).padStart(2, "0")}
      </p>
      <p role="status">{message}</p>
      {remaining > 0 && (
        <button
          className="button secondary"
          onClick={() => setEnd(end ? null : Date.now() + remaining * 1000)}
        >
          {end ? "Pause" : "Resume"}
        </button>
      )}
      {remaining > 0 && (
        <button
          className="button secondary"
          onClick={() => {
            setEnd(null);
            setRemaining(0);
            setMessage("Timer reset.");
          }}
        >
          Reset
        </button>
      )}
      <small>
        Keep this page open. A sleeping device cannot sound the timer.
      </small>
    </div>
  );
}
