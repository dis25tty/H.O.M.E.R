import React, { useState } from "react";
import { ArrowRight, Check, Flag, Target } from "lucide-react";
import "./roadmaps.css";
import { HardChecklist } from "./hard-checklist";

type Stage = { span: string; title: string; detail: string; tasks: string[] };
const examStages: Stage[] = [
  {
    span: "Weeks 1–2",
    title: "Find your starting line",
    detail:
      "Choose RBI Grade B or SEBI Grade A as your primary target; keep SBI / IBPS PO as a shared-foundation backup.",
    tasks: [
      "Check age, marks, engineering stream and eligibility in each official notice",
      "Take one timed Quant, Reasoning and English diagnostic",
      "Create an error notebook and a current-affairs revision file",
    ],
  },
  {
    span: "Weeks 3–6",
    title: "Build the common foundation",
    detail:
      "Arithmetic, data interpretation, reasoning and English support all three tracks. Build accuracy before speed.",
    tasks: [
      "Cover percentages, ratios, averages, profit/loss, time/work and speed/distance",
      "Practice puzzles, seating, syllogisms and inequalities",
      "Read daily; practice comprehension, grammar and a weekly sectional test",
    ],
  },
  {
    span: "Weeks 7–12",
    title: "Go deeper in your main exam",
    detail:
      "Use four subject sessions each week for your primary exam and one for your secondary target.",
    tasks: [
      "RBI: economic and social issues, finance and management",
      "SEBI General: accounting, costing, economics, finance, management and Companies Act",
      "Bank PO: advanced DI, reasoning, banking awareness and notification-specific mains topics",
      "Write two timed descriptive answers each week; revise current affairs weekly",
    ],
  },
  {
    span: "Weeks 13–18",
    title: "Turn knowledge into marks",
    detail:
      "Use a weekly full mock to find what to study next. Review wrong, guessed and slow answers.",
    tasks: [
      "Complete one full mock and two sectional tests each week",
      "Reattempt mistakes after 2 days and again after 7 days",
      "Revise subject notes and write one timed English essay or précis weekly",
    ],
  },
  {
    span: "Weeks 19–22",
    title: "Rehearse the actual exam",
    detail:
      "Match the latest official timing, section rules and marking scheme. Keep mains preparation active alongside prelims.",
    tasks: [
      "Complete two mocks each week with equally long review sessions",
      "Practice question selection and leaving time-consuming questions",
      "Revise monthly current affairs, formulas and core subject summaries",
    ],
  },
  {
    span: "Weeks 23–24",
    title: "Consolidate and adapt",
    detail:
      "This is a preparation cycle, not an announced exam date. Move the final revision block when your official exam is scheduled.",
    tasks: [
      "Repeat weak-topic tests and review the error notebook",
      "Check registration, admit card and exam-day documents",
      "After prelims, prioritize mains; after mains, prepare interview examples and role knowledge",
    ],
  },
];
const hardStages: Stage[] = [
  {
    span: "Before day 1",
    title: "Prepare your environment",
    detail: "Plan the logistics before starting the 75 consecutive days.",
    tasks: [
      "Choose a clear nutrition plan, a book and two daily workout windows",
      "Prepare shoes, water bottle and a private place for progress photos",
      "Review the official rules and whether the exercise and hydration demands suit you",
    ],
  },
  {
    span: "Days 1–15",
    title: "Make the routine familiar",
    detail:
      "Focus on showing up consistently. Choose workout intensity appropriate to your current fitness.",
    tasks: [
      "Use the same morning and evening workout windows",
      "Read your 10 pages and take your photo at predictable times",
      "Review all daily requirements before bed",
    ],
  },
  {
    span: "Days 16–30",
    title: "Remove everyday friction",
    detail:
      "Keep daily requirements steady while making busy workdays easier to manage.",
    tasks: [
      "Plan meals and groceries on Sunday",
      "Prepare workout clothes and your book the night before",
      "Plan outdoor sessions around safe weather and daylight",
    ],
  },
  {
    span: "Days 31–45",
    title: "Protect consistency",
    detail:
      "The midpoint is a review, not a requirement to increase exercise intensity.",
    tasks: [
      "Review sleep, fatigue and how the routine fits work",
      "Keep study sessions and workouts in separate time blocks",
      "Plan for travel and unusually busy days in advance",
    ],
  },
  {
    span: "Days 46–60",
    title: "Keep the basics strong",
    detail:
      "Keep the same daily rules. A stage checkbox records planning progress, not completed challenge days.",
    tasks: [
      "Review your daily records for missing requirements",
      "Refresh your meal plan and choose your next book",
      "Keep a realistic evening finish time to protect sleep",
    ],
  },
  {
    span: "Days 61–75",
    title: "Finish with intention",
    detail:
      "Complete every requirement through day 75, then decide which habits to continue.",
    tasks: [
      "Continue all daily requirements through the final day",
      "Reflect on consistency, energy and what you learned",
      "Design a sustainable routine for day 76 and beyond",
    ],
  },
];
const schedules = {
  exams: {
    Weekday: [
      "Before work · 45 min Quant / Reasoning, alternating days",
      "After work · 45 min primary-exam subject",
      "Evening · 20 min current affairs + 10 min English / errors",
    ],
    Saturday: [
      "Morning · 60 min timed test + 90 min analysis",
      "Afternoon · 60 min repair of weak topics",
      "Evening · 30 min current-affairs revision",
    ],
    Sunday: [
      "Morning · 90 min RBI / SEBI subject study",
      "Afternoon · 45 min descriptive writing + 45 min sectional practice",
      "Evening · 30 min weekly review and next-week planning",
    ],
  },
  hard: {
    Weekday: [
      "Before work · 45 min outdoor workout, then breakfast and photo",
      "After work · separate 45 min workout before the evening study block",
      "Before bed · 10 pages of reading and daily requirement review",
      "Throughout the day · follow your nutrition plan and hydration requirement",
    ],
    Saturday: [
      "Morning · 45 min outdoor workout before your mock test",
      "Afternoon · separate 45 min workout after mock analysis",
      "Evening · 10 pages, photo and daily review; prepare groceries",
    ],
    Sunday: [
      "Morning · 45 min outdoor workout before subject study",
      "Afternoon · meal planning and a separate 45 min workout",
      "Evening · 10 pages, photo, daily review and prepare for Monday",
    ],
  },
};

export function Roadmap({ kind, today }: { kind: "exams" | "hard"; today?: string }) {
  const hard = kind === "hard";
  const stages = hard ? hardStages : examStages;
  const key = `homer-roadmap-v1-${kind}`;
  const [done, setDone] = useState<string[]>(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value)
        ? value.filter((v): v is string => typeof v === "string")
        : [];
    } catch {
      return [];
    }
  });
  const [day, setDay] = useState<"Weekday" | "Saturday" | "Sunday">("Weekday");
  const [notice, setNotice] = useState("");
  const count = stages.filter((s) => done.includes(s.title)).length;
  function toggle(title: string) {
    const next = done.includes(title)
      ? done.filter((v) => v !== title)
      : [...done, title];
    setDone(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setNotice("");
    } catch {
      setNotice(
        "Progress could not be saved in this browser. Keep this page open to retain this session.",
      );
    }
  }
  return (
    <section
      className={`roadmap roadmap-${kind}`}
      aria-label={hard ? "75 Hard roadmap" : "Government exam roadmap"}
    >
      <header className="roadmap-hero">
        <div>
          <span className="roadmap-eyebrow">
            {hard ? "CONSISTENCY / EVERY DAY" : "CAREER / YOUR NEXT CHAPTER"}
          </span>
          <h2>
            {hard
              ? "75 days. One day at a time."
              : "From first chapter to exam ready."}
          </h2>
          <p>
            {hard
              ? "A daily structure alongside your job and exam preparation. Weekends change the timing; the daily rules stay the same."
              : "A 24-week preparation roadmap around your working week, with focused Saturdays and Sundays. Start with foundations, then specialize."}
          </p>
        </div>
        <div className="roadmap-number">
          <strong>{hard ? "75" : "24"}</strong>
          <span>{hard ? "CONSECUTIVE DAYS" : "WEEKS OF PREPARATION"}</span>
        </div>
      </header>
      {hard && today && <HardChecklist today={today} />}
      <div className="roadmap-progress">
        <Flag size={17} />
        <span>
          {count} / {stages.length} milestones reviewed
        </span>
        <progress
          value={count}
          max={stages.length}
          aria-label="Milestones reviewed"
        />
      </div>
      <p className="roadmap-note">
        Milestone checks save in this browser only. They do not record daily
        completion or sync across devices.
      </p>
      {notice && <p role="status">{notice}</p>}
      {hard && (
        <aside className="roadmap-rules">
          <h3>The daily commitments</h3>
          <p>
            Follow your chosen diet with no cheat meals or alcohol; complete two
            separate 45-minute workouts, at least one outdoors; drink one US
            gallon of water (about 3.8 L); read 10 pages of a nonfiction
            personal-development book; take a progress photo. Missing a
            requirement means restarting at day 1 under the official rules.
          </p>
          <p>
            The fixed water target and twice-daily exercise are program rules,
            not personalized health advice. Check suitability with a qualified
            clinician before starting; do not force water or exercise through
            illness or injury.
          </p>
          <a
            href="https://andyfrisella.com/blogs/articles/what-is-75-hard"
            target="_blank"
            rel="noreferrer"
          >
            Read the official 75 Hard rules <ArrowRight size={14} />
          </a>
        </aside>
      )}
      <div className="roadmap-timeline">
        {stages.map((stage, i) => (
          <article
            className={`roadmap-stage ${done.includes(stage.title) ? "is-done" : ""}`}
            key={stage.title}
          >
            <div className="roadmap-marker">
              {done.includes(stage.title) ? (
                <Check size={20} />
              ) : (
                String(i + 1).padStart(2, "0")
              )}
            </div>
            <div className="roadmap-stage-body">
              <span className="roadmap-eyebrow">{stage.span}</span>
              <h3>{stage.title}</h3>
              <p>{stage.detail}</p>
              <ul>
                {stage.tasks.map((task) => (
                  <li key={task}>{task}</li>
                ))}
              </ul>
              <button
                type="button"
                className="roadmap-check"
                aria-pressed={done.includes(stage.title)}
                onClick={() => toggle(stage.title)}
              >
                <Check size={15} />
                {done.includes(stage.title)
                  ? "Reviewed · undo"
                  : "Mark milestone reviewed"}
              </button>
            </div>
          </article>
        ))}
      </div>
      <section className="roadmap-schedule">
        <div className="roadmap-schedule-heading">
          <h3>
            <Target size={19} /> Your weekly rhythm
          </h3>
          <div role="group" aria-label="Choose schedule">
            {(["Weekday", "Saturday", "Sunday"] as const).map((d) => (
              <button
                type="button"
                aria-pressed={day === d}
                key={d}
                onClick={() => setDay(d)}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <ul>
          {schedules[kind][day].map((slot) => (
            <li key={slot}>{slot}</li>
          ))}
        </ul>
        <p className="roadmap-note">
          Suggested blocks: shift them around your work hours and commute while
          protecting sleep.
        </p>
      </section>
      {!hard && (
        <p className="roadmap-note">
          Exam dates and eligibility come from each recruitment notice. This
          roadmap does not register you for exams or guarantee selection or a
          salary increase. SBI / IBPS / Bank of Baroda vacancies have different
          eligibility and selection stages; specialist posts may require
          experience.{" "}
          <a href="https://www.rbi.org.in/" target="_blank" rel="noreferrer">
            RBI
          </a>{" "}
          ·{" "}
          <a
            href="https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doCareer=yes"
            target="_blank"
            rel="noreferrer"
          >
            SEBI careers
          </a>{" "}
          ·{" "}
          <a href="https://www.ibps.in/" target="_blank" rel="noreferrer">
            IBPS
          </a>{" "}
          ·{" "}
          <a
            href="https://sbi.co.in/web/careers"
            target="_blank"
            rel="noreferrer"
          >
            SBI careers
          </a>
        </p>
      )}
    </section>
  );
}
