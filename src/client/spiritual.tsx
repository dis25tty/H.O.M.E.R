import { useEffect, useState } from "react";
import {
  festivalAwareness,
  panchangLink,
  spiritualBrief,
  spiritualSourcesChecked,
} from "../shared/spiritual";
import { dateInZone } from "../shared/companion";
import { speakReply, voiceEnabled } from "./voice";
import { api } from "./api";

const storageKey = "homer-spiritual";
const defaultSettings = {
  enabled: false,
  morning: "06:15",
  evening: "18:40",
};
function readSettings() {
  try {
    return {
      ...defaultSettings,
      ...JSON.parse(localStorage.getItem(storageKey) || "{}"),
    };
  } catch {
    return defaultSettings;
  }
}
export function SpiritualCorner({ date }: { date: string }) {
  const [settings, setSettings] = useState(readSettings);
  const [status, setStatus] = useState("");
  const calendar = festivalAwareness(date);
  function save(next: typeof defaultSettings) {
    setSettings(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
    window.dispatchEvent(new Event("homer-spiritual-changed"));
  }
  async function toggle() {
    const enabled = !settings.enabled;
    save({ ...settings, enabled });
    if (enabled && typeof Notification !== "undefined") {
      const permission = await Notification.requestPermission();
      setStatus(
        permission === "granted"
          ? "Gita reminders enabled while HOMER is open and your Mac is awake."
          : "In-app reminders enabled; desktop notifications are not permitted.",
      );
    } else
      setStatus(enabled ? "In-app reminders enabled." : "Gita reminders off.");
  }
  return (
    <section
      className="life-card spiritual-corner"
      aria-label="Spiritual connection"
    >
      <details>
        <summary>Make room for a daily reading</summary>
        <p>
          A few quiet minutes to read, and a moment in the evening to let it
          settle.
        </p>
        <div className="life-actions">
          <label>
            Morning reading{" "}
            <input
              aria-label="Morning prayer time"
              type="time"
              value={settings.morning}
              onChange={(e) => save({ ...settings, morning: e.target.value })}
            />
          </label>
          <label>
            Evening reflection{" "}
            <input
              aria-label="Evening gratitude time"
              type="time"
              value={settings.evening}
              onChange={(e) => save({ ...settings, evening: e.target.value })}
            />
          </label>
          <button aria-pressed={settings.enabled} onClick={() => void toggle()}>
            {settings.enabled
              ? "Turn spiritual reminders off"
              : "Enable spiritual reminders"}
          </button>
        </div>
        <small>
          Browser reminders need an open app and an awake Mac. The server
          downloads readings while running, even when this section is closed.
        </small>
        <p role="status">{status}</p>
      </details>
      <details>
        <summary>Festivals & local calendar</summary>
        <p>{spiritualBrief(date)}</p>
        {[...calendar.today, ...calendar.upcoming].map((event) => (
          <div className="life-lead" key={event.name}>
            <time>{event.date}</time>
            <h4>{event.name}</h4>
            <p>{event.note}</p>
            <a href={event.url} target="_blank" rel="noreferrer">
              Check source and local timings ↗
            </a>
          </div>
        ))}
        <a href={panchangLink(date)} target="_blank" rel="noreferrer">
          Today's Bengaluru panchang ↗
        </a>
        <small>
          {calendar.coverage} Sources checked {spiritualSourcesChecked}.
        </small>
      </details>
    </section>
  );
}
export function SpiritualReminders({ timezone }: { timezone: string }) {
  const [notice, setNotice] = useState("");
  useEffect(() => {
    async function tick() {
      const settings = readSettings();
      if (!settings.enabled) return;
      const now = new Date(),
        date = dateInZone(now, timezone),
        time = new Intl.DateTimeFormat("en-GB", {
          timeZone: timezone,
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        }).format(now);
      const slot =
        time === settings.morning
          ? "morning"
          : time === settings.evening
            ? "evening"
            : null;
      if (!slot || localStorage.getItem(`homer-spiritual-${slot}`) === date)
        return;
      localStorage.setItem(`homer-spiritual-${slot}`, date);
      let text =
        slot === "morning"
          ? "Take a quiet moment for your Bhagavad Gita journey. Continue from your saved verse in Spirituality."
          : "Let today's reading settle. What stayed with you, and where might it meet your life?";
      if (slot === "morning")
        try {
          const state = await api("/gita");
          if (state.reading)
            text = `Your Bhagavad Gita reading: ${state.reading.chapter}.${state.reading.verse}. ${state.reading.translation}`;
        } catch {
          /* The reading remains available in the app when the server returns. */
        }
      setNotice(text);
      if (voiceEnabled()) void speakReply(text);
      if (
        typeof Notification !== "undefined" &&
        Notification.permission === "granted"
      )
        new Notification("HOMER · Your Gita moment", {
          body: text,
          tag: "homer-spiritual",
        });
    }
    tick();
    const id = setInterval(tick, 10000);
    window.addEventListener("homer-spiritual-changed", tick);
    return () => {
      clearInterval(id);
      window.removeEventListener("homer-spiritual-changed", tick);
    };
  }, [timezone]);
  return notice ? (
    <aside className="life-reminder spiritual-notice" role="status">
      {notice}
      <button onClick={() => setNotice("")}>Dismiss spiritual reminder</button>
    </aside>
  ) : null;
}
