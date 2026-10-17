import { useEffect, useState } from "react";
import { activityRhythm as dailyRhythm } from "../shared/activity-rhythm";
import { dateInZone } from "../shared/companion";
import { speakReply, voiceEnabled } from "./voice";
import "./life-dashboard.css";

export function LifeReminders({ timezone }: { timezone: string }) {
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const tick = () => {
      if (localStorage.getItem("homer-life-reminders") !== "on") return;
      const now = new Date(),
        date = dateInZone(now, timezone);
      const time = new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(now);
      const item = dailyRhythm.find((item) => item.time === time);
      if (!item) return;
      const key = `homer-reminder-${item.key}`;
      if (localStorage.getItem(key) === date) return;
      localStorage.setItem(key, date);
      const text =
        item.key === "gita"
          ? "Continue your Bhagavad Gita journey in Spirituality. Read slowly, reflect, and carry one thought into your day."
          : `${item.title}. ${item.detail}`;
      setNotice(text);
      if (
        typeof Notification !== "undefined" &&
        Notification.permission === "granted"
      )
        new Notification("HOMER · Your routine", { body: text, tag: item.key });
      if (voiceEnabled()) void speakReply(text);
    };
    tick();
    const id = setInterval(tick, 10000);
    window.addEventListener("homer-reminders-changed", tick);
    return () => {
      clearInterval(id);
      window.removeEventListener("homer-reminders-changed", tick);
    };
  }, [timezone]);
  return notice ? (
    <aside className="life-reminder" role="status">
      {notice}
      <button onClick={() => setNotice("")}>Dismiss</button>
    </aside>
  ) : null;
}
