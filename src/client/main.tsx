import { GmailSetup } from "./gmail-setup";
import { AmbientHome } from "./ambient";
import { LifeReminders } from "./life-dashboard";
import { SpiritualReminders } from "./spiritual";
import "./ambient.css";
import React, { useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  Sun,
  MessageCircle,
  Briefcase,
  Files,
  FileCheck,
  Wallet,
  BookOpen,
  NotebookPen,
  Brain,
  Settings,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Check,
  ChevronRight,
  Sparkles,
  Home,
  ShieldCheck,
  Clock,
  Menu,
  X,
  Upload,
  Download,
  Trash2,
  Bell,
  Pause,
  Play,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Leaf,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
} from "lucide-react";
import { api } from "./api";
import "./style.css";
import "./homer.css";
import "./workspace.css";
import "./designs.css";
import { DesignPicker, readDesigns, type Design } from "./designs";
import { Wellness } from "./wellness";
import "./nebula-theme.css";
import { saveVoiceEnabled, speakReply, voiceEnabled } from "./voice";
import { useConversationVoice } from "./use-conversation-voice";
import { AuthGate } from "./auth";
import { cloudEnabled, supabase } from "./supabase";
import {
  Core,
  ResumeReview,
  JobRadar,
  ToolResult,
  Proposal,
} from "./intelligence";
type Data = Record<string, any>;
const navigation = [
  ["Today", Sun],
  ["Chat", MessageCircle],
  ["Wellness", Leaf],
  ["Jobs", Briefcase],
  ["Applications", Files],
  ["Money", Wallet],
  ["Learning", BookOpen],
  ["Journal", NotebookPen],
  ["Memory", Brain],
  ["Settings", Settings],
] as const;
const currencies = [
  "INR",
  "USD",
  "EUR",
  "GBP",
  "AUD",
  "CAD",
  "SGD",
  "AED",
  "JPY",
  "KWD",
];
const types = [
  "purchase",
  "transfer",
  "card repayment",
  "income",
  "refund",
  "reversal",
  "failed",
  "pending",
];
const eligibility = [
  "Needs clarification",
  "India / worldwide confirmed",
  "Sponsorship confirmed",
  "India onsite confirmed",
  "Ineligible",
];
const categories = [
  "Transaction alerts",
  "Job alerts",
  "Application updates",
  "Interview invitations",
  "Other review",
];
function Button({
  children,
  onClick,
  kind = "",
  disabled = false,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  kind?: string;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      className={"button " + kind}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
function Badge({
  children,
  tone = "",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={"badge " + tone}>{children}</span>;
}
function Empty({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <div className="empty-symbol">
        <Leaf size={24} />
      </div>
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
function Form({
  children,
  onSubmit,
  label = "Save changes",
  busy = false,
}: {
  children: ReactNode;
  onSubmit: (data: Data) => void;
  label?: string;
  busy?: boolean;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        onSubmit(Object.fromEntries(fd.entries()));
      }}
    >
      {children}
      <div className="form-footer">
        <Button type="submit" disabled={busy}>
          <Check size={16} />
          {label}
        </Button>
      </div>
    </form>
  );
}
function Text({
  name,
  label,
  value = "",
  required = false,
  area = false,
  type = "text",
}: {
  name: string;
  label: string;
  value?: any;
  required?: boolean;
  area?: boolean;
  type?: string;
}) {
  return (
    <Field label={label}>
      {area ? (
        <textarea
          name={name}
          defaultValue={value}
          required={required}
          rows={5}
        />
      ) : (
        <input
          name={name}
          defaultValue={value}
          required={required}
          type={type}
        />
      )}
    </Field>
  );
}
function JournalDictation() {
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState("");
  const recognition = useRef<any>(null);
  const base = useRef("");
  const supported =
    typeof window !== "undefined" &&
    !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  useEffect(() => () => recognition.current?.abort(), []);

  const toggle = () => {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Speech) {
      setMessage("Voice dictation is unavailable in this browser. You can still type your entry.");
      return;
    }
    const instance = new Speech();
    recognition.current = instance;
    base.current = text.trim();
    instance.lang = "en-IN";
    instance.continuous = true;
    instance.interimResults = true;
    instance.onstart = () => {
      setListening(true);
      setMessage("Listening. Review your words before saving.");
    };
    instance.onresult = (event: any) => {
      const spoken = Array.from(event.results as ArrayLike<any>)
        .map((result: any) => String(result[0].transcript).trim())
        .join(" ")
        .trim();
      setText([base.current, spoken].filter(Boolean).join(" "));
    };
    instance.onerror = (event: any) => {
      if (event.error !== "aborted") setMessage(`Microphone: ${event.error}. You can still type.`);
    };
    instance.onend = () => {
      setListening(false);
      recognition.current = null;
    };
    try {
      instance.start();
    } catch {
      setMessage("Could not start the microphone. Check browser permission and try again.");
    }
  };

  return (
    <div className="field journal-dictation">
      <div className="journal-dictation-heading">
        <label htmlFor="journal-entry-text">What’s on your mind?</label>
        <button
          type="button"
          className="journal-mic-button"
          onClick={toggle}
          aria-label={listening ? "Stop journal dictation" : "Dictate journal entry"}
          aria-pressed={listening}
          title={listening ? "Stop dictation" : "Dictate instead of typing"}
          disabled={!supported}
        >
          {listening ? <MicOff size={17} /> : <Mic size={17} />}
          <span>{listening ? "Stop" : "Speak"}</span>
        </button>
      </div>
      <textarea
        id="journal-entry-text"
        name="text"
        value={text}
        onChange={(event) => setText(event.target.value)}
        required
        rows={5}
      />
      <small aria-live="polite">{message || (!supported ? "Voice dictation is unavailable in this browser." : "Your entry saves only when you press Save journal entry.")}</small>
    </div>
  );
}
function Select({
  name,
  label,
  value,
  options,
}: {
  name: string;
  label: string;
  value?: string;
  options: string[];
}) {
  return (
    <Field label={label}>
      <select name={name} defaultValue={value}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </Field>
  );
}
function Toggle({
  name,
  label,
  checked = false,
}: {
  name: string;
  label: string;
  checked?: boolean;
}) {
  return (
    <label className="toggle">
      <input type="checkbox" name={name} defaultChecked={checked} />
      <span>{label}</span>
    </label>
  );
}
function LifeCommandCenter({
  data: d,
  onNavigate,
  onCheckIn,
  onLifeAction,
}: {
  data: Data;
  onNavigate: (page: string) => void;
  onCheckIn: (payload: Data) => void;
  onLifeAction: (payload: Data) => void;
}) {
  const life = d.life || {};
  const health = life.health || {};
  const morningDone = (life.checkIns || []).some(
    (row: Data) => row.type === "morning",
  );
  const eveningDone = (life.checkIns || []).some(
    (row: Data) => row.type === "evening",
  );
  const careerCount =
    d.packet.filter((x: Data) =>
      ["Draft ready", "Awaiting approval", "Needs input"].includes(x.state),
    ).length + d.study.filter((x: Data) => x.date === d.date && x.state === "planned").length;
  const moneyCount = d.transaction.filter((t: Data) => !t.reviewed).length;
  const events = life.events || [];
  const unreadLife = (life.unread || []).filter((n: Data) => n.lifeEventId);
  useEffect(() => {
    if (typeof Notification === "undefined" || Notification.permission !== "granted")
      return;
    for (const n of unreadLife) {
      const key = `homer-life-browser-${n.id}`;
      if (localStorage.getItem(key)) continue;
      localStorage.setItem(key, "sent");
      const notification = new Notification("HOMER", {
        body: n.text,
        tag: n.lifeEventId || n.id,
      });
      notification.onclick = () => {
        window.focus();
        onNavigate(n.route || "Today");
      };
    }
  }, [unreadLife.map((n: Data) => n.id).join("|")]);
  const submit = (type: "morning" | "evening") => (values: Data) => {
    const bool = (name: string) => values[name] === "on";
    onCheckIn({
      date: d.date,
      type,
      daySummary: String(values.daySummary || ""),
      slept: String(values.slept || ""),
      symptoms: String(values.symptoms || ""),
      medication: values.medication === undefined ? undefined : bool("medication"),
      morningSneezingSeverity: values.morningSneezingSeverity
        ? Number(values.morningSneezingSeverity)
        : undefined,
      energy: values.energy ? Number(values.energy) : undefined,
      stress: values.stress ? Number(values.stress) : undefined,
      hunger: values.hunger ? Number(values.hunger) : undefined,
      mealsFollowed:
        values.mealsFollowed === undefined ? undefined : bool("mealsFollowed"),
      exercised: values.exercised === undefined ? undefined : bool("exercised"),
      waterGoal: values.waterGoal === undefined ? undefined : bool("waterGoal"),
      weightKg: values.weightKg ? Number(values.weightKg) : undefined,
      reflection: String(values.reflection || ""),
    });
  };
  return (
    <section className="life-command-center" aria-label="Life command center">
      <div className="life-command-grid">
        <article className="life-command-card primary">
          <small>NOW</small>
          <h2>{life.now?.title || "Open your day"}</h2>
          <p>{life.now?.detail || "HOMER will surface the most relevant next step here."}</p>
          {life.now?.status && <Badge>{life.now.status}</Badge>}
          {life.now?.route && (
            <Button kind="secondary" onClick={() => onNavigate(life.now.route)}>
              Open
              <ArrowRight size={15} />
            </Button>
          )}
        </article>
        <article className="life-command-card">
          <small>NEXT</small>
          <h3>
            {life.next?.time || "--:--"} · {life.next?.title || "No routine yet"}
          </h3>
          <p>{life.next?.detail || "Routine actions are stored in the Life Engine."}</p>
        </article>
        <article className="life-command-card">
          <small>HEALTH</small>
          <h3>{health.medicationLogged ? "Medication logged" : "Medication not logged"}</h3>
          <p>
            Breakfast: {health.breakfast?.title || "not planned"}. Exercise:{" "}
            {health.exercise || "not planned"}
          </p>
          <p>
            Symptoms {health.symptomsLogged ? "logged" : "not logged"} · Weight{" "}
            {health.weightKg ? `${health.weightKg} kg` : "not logged"}
          </p>
          <p>{life.insights?.sneezeSummary}</p>
        </article>
        <button className="life-command-card button-card" onClick={() => onNavigate("Applications")}>
          <small>CAREER</small>
          <h3>{careerCount ? `${careerCount} items need attention` : "No urgent career items"}</h3>
          <p>Applications and learning only when they matter today.</p>
        </button>
        <button className="life-command-card button-card" onClick={() => onNavigate("Money")}>
          <small>MONEY</small>
          <h3>{moneyCount ? `${moneyCount} transactions to review` : "No money alerts"}</h3>
          <p>Important review items only.</p>
        </button>
        <article className="life-command-card">
          <small>EVENING</small>
          <h3>{eveningDone ? "Evening check-in saved" : "Reflection waiting"}</h3>
          <p>Welcome back, energy, stress, hunger, symptoms and tomorrow prep.</p>
        </article>
      </div>
      {unreadLife.length > 0 && (
        <section className="panel padded life-actions-panel">
          <h2>Notification actions</h2>
          {unreadLife.map((n: Data) => (
            <div className="life-notification-row" key={n.id}>
              <div>
                <strong>{n.text}</strong>
                <small>{n.date}</small>
              </div>
              <div className="life-action-buttons">
                {(n.actions || []).map((action: Data) => (
                  <button
                    type="button"
                    key={action.label}
                    onClick={() =>
                      onLifeAction({
                        eventId: n.lifeEventId,
                        action: action.action,
                        minutes: action.minutes || 10,
                      })
                    }
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}
      <div className="life-checkin-grid">
        <section className="panel padded">
          <h2>Morning wellness flow</h2>
          <p className="fine">
            Tracks sleep, sneezing/asthma symptoms and routine status. HOMER records medication status only; it does not change dosage.
          </p>
          <Form label={morningDone ? "Update morning check-in" : "Save morning check-in"} onSubmit={submit("morning")}>
            <Text name="slept" label="How did you sleep?" />
            <Text name="symptoms" label="Morning sneezing/asthma symptoms" area />
            <Toggle name="medication" label="Regular medication taken/reminded" checked={health.medicationLogged} />
            <Toggle name="exercised" label="Exercise/yoga done or started" checked={health.exercised} />
            <Toggle name="mealsFollowed" label="Breakfast followed" checked={health.mealsFollowed} />
          </Form>
        </section>
        <section className="panel padded">
          <h2>Evening check-in</h2>
          <p className="fine">Welcome back. One entry updates Wellness, Journal, Memory and Today.</p>
          <Form label={eveningDone ? "Update evening check-in" : "Save evening check-in"} onSubmit={submit("evening")}>
            <div className="form-grid">
              <Text name="energy" label="Energy 1-5" type="number" />
              <Text name="stress" label="Stress 1-5" type="number" />
              <Text name="hunger" label="Hunger 1-5" type="number" />
              <Text name="weightKg" label="Weight kg, if scheduled" type="number" />
            </div>
            <Text name="daySummary" label="How was your day?" />
            <Text name="morningSneezingSeverity" label="Morning sneezing 0-5" type="number" />
            <Text name="symptoms" label="Asthma/sneezing symptoms" area />
            <Toggle name="medication" label="Medication completed" checked={health.medicationLogged} />
            <Toggle name="mealsFollowed" label="Followed planned meals" checked={health.mealsFollowed} />
            <Toggle name="exercised" label="Exercised today" checked={health.exercised} />
            <Toggle name="waterGoal" label="Water goal met" checked={health.waterGoal} />
            <Text name="reflection" label="Journal/reflection" area />
          </Form>
        </section>
      </div>
      <section className="panel padded life-history-panel">
        <h2>Life Engine history</h2>
        <div className="life-history-list">
          {events.slice(0, 9).map((event: Data) => (
            <div className="life-history-row" key={event.id}>
              <time>{event.scheduledTime}</time>
              <span>{event.title}</span>
              <Badge>{event.status}</Badge>
            </div>
          ))}
        </div>
        <p className="fine">
          Browser notifications can only appear while HOMER is open and the browser allows them. In-app notifications remain the reliable source of truth.
        </p>
      </section>
    </section>
  );
}
function App() {
  const [designs, setDesigns] = useState(readDesigns);
  const chooseDesign = (design: Design) => {
    const next = { ...designs, [page]: design };
    setDesigns(next);
    try {
      localStorage.setItem("homer-page-designs", JSON.stringify(next));
    } catch {
      /* Keep session selection if storage is unavailable. */
    }
  };
  const [data, setData] = useState<Data | null>(null),
    [page, setPage] = useState(location.hash.slice(1) || "Today"),
    [modal, setModal] = useState<{ title: string; body: ReactNode } | null>(
      null,
    ),
    [notice, setNotice] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [mobile, setMobile] = useState(false);
  const load = async () => {
    try {
      setData(await api("/state"));
    } catch (e) {
      setError((e as Error).message);
    }
  };
  useEffect(() => {
    void load();
    let polling = false;
    const timer = setInterval(async () => {
      if (
        document.hidden ||
        polling ||
        new URLSearchParams(location.search).get("safe") === "1"
      )
        return;
      polling = true;
      try {
        await load();
      } finally {
        polling = false;
      }
    }, 15000);
    const change = () => setPage(location.hash.slice(1) || "Today");
    window.addEventListener("hashchange", change);
    return () => {
      clearInterval(timer);
      window.removeEventListener("hashchange", change);
    };
  }, []);
  const go = (p: string) => {
    location.hash = p;
    setPage(p);
    setMobile(false);
  };
  const act = async (
    fn: () => Promise<any>,
    message = "Saved",
    close = true,
  ) => {
    setBusy(true);
    setError("");
    try {
      const result = await fn();
      setNotice(message);
      if (close) setModal(null);
      await load();
      return result;
    } catch (e) {
      setError((e as Error).message);
      return null;
    } finally {
      setBusy(false);
    }
  };
  const save = (path: string, body: any, method = "POST", message = "Saved") =>
    act(() => api(path, body, method), message);
  if (!data)
    return (
      <div className="loading">
        <Sparkles />
        <h1>HOMER</h1>
        <p>{error || "Opening your space…"}</p>
      </div>
    );
  const d = data,
    p = d.profile;
  const jobs = d.job.filter((j: Data) => j.fit.roleRelevant),
    packets = d.packet;
  const attention = packets.filter((x: Data) =>
    ["Draft ready", "Awaiting approval", "Needs input"].includes(x.state),
  );
  const today = d.study.filter((t: Data) => t.date === d.date);
  const pending = d.transaction.filter((t: Data) => !t.reviewed);
  const failed = d.tasks.filter((t: Data) => t.state === "failed");
  const confirmDelete = (title: string, path: string) =>
    setModal({
      title,
      body: (
        <>
          <p>
            This removes the local record. Existing exports and backups are
            separate copies.
          </p>
          <Button
            kind="danger"
            onClick={() => void save(path, {}, "DELETE", "Deleted")}
          >
            <Trash2 size={16} />
            Delete record
          </Button>
        </>
      ),
    });
  const memoryForm = (m: Data = {}) =>
    setModal({
      title: m.id ? "Edit remembered information" : "Tell HOMER something",
      body: (
        <Form
          onSubmit={(v) =>
            void save(
              "/memory" + (m.id ? "/" + m.id : ""),
              {
                ...v,
                confirmed: v.confirmed === "on",
                confidence: 1,
                expiresAt:
                  v.type === "context"
                    ? new Date(Date.now() + 7 * 86400000).toISOString()
                    : "",
              },
              m.id ? "PUT" : "POST",
            )
          }
        >
          <Text name="text" label="Information" value={m.text} required area />
          <div className="form-grid">
            <Select
              name="type"
              label="Memory type"
              value={m.type || "fact"}
              options={["fact", "preference", "context", "inference"]}
            />
            <Select
              name="scope"
              label="Available to"
              value={m.scope || "career"}
              options={["career", "companion", "learning", "money"]}
            />
          </div>
          <Text
            name="source"
            label="Source"
            value={m.source || "Explicitly confirmed by Disha"}
            required
          />
          <Toggle
            name="confirmed"
            label="I confirm this information is accurate"
            checked={m.confirmed}
          />
          <p className="fine">
            Career resumes use confirmed career facts only. Context expires
            after seven days. Corrections clear chat context and invalidate
            existing approvals.
          </p>
        </Form>
      ),
    });
  const jobForm = (j: Data = {}) =>
    setModal({
      title: j.id ? "Review job details" : "Add a job",
      body: (
        <Form
          label="Save job"
          onSubmit={(v) =>
            void save(
              "/jobs" + (j.id ? "/" + j.id : ""),
              v,
              j.id ? "PUT" : "POST",
            )
          }
        >
          <div className="form-grid">
            <Text name="company" label="Company" value={j.company} required />
            <Text name="title" label="Role" value={j.title} required />
          </div>
          <Text
            name="url"
            label="Application / source link (HTTPS)"
            value={j.url}
            type="url"
            required
          />
          <Text
            name="description"
            label="Full job description"
            value={j.description}
            required
            area
          />
          <div className="form-grid">
            <Text
              name="location"
              label="Location / remote restrictions"
              value={j.location || "Unknown"}
            />
            <Select
              name="employment"
              label="Type"
              value={j.employment || "Full-time"}
              options={["Full-time", "Contract", "Freelance", "Part-time"]}
            />
            <Text
              name="salary"
              label="Salary (verbatim)"
              value={j.salary || "Not disclosed"}
            />
            <Text
              name="currency"
              label="Currency, if known"
              value={j.currency}
            />
            <Text
              name="payPeriod"
              label="Pay period"
              value={j.payPeriod || "Unknown"}
            />
            <Text
              name="postingDate"
              label="Posting date"
              value={j.postingDate}
              type="date"
            />
            <Text
              name="deadline"
              label="Deadline"
              value={j.deadline}
              type="date"
            />
            <Text name="source" label="Source" value={j.source || "Manual"} />
          </div>
          <Text
            name="requirements"
            label="Skills, experience, authorization requirements"
            value={j.requirements}
            area
          />
          <Text
            name="levelEvidence"
            label="Confirmed SDE-2 level fit: quote the experience requirements you checked (leave blank if uncertain)"
            value={j.levelEvidence}
            area
          />
          <Select
            name="eligibility"
            label="Eligibility decision"
            value={j.eligibility || "Needs clarification"}
            options={eligibility}
          />
          <Text
            name="eligibilityEvidence"
            label="Quote the evidence for India eligibility or sponsorship"
            value={j.eligibilityEvidence}
            area
          />
          <Text
            name="applicationMethod"
            label="Application method"
            value={j.applicationMethod || "Manual handoff"}
          />
          <p className="fine">
            Remote alone does not establish eligibility. Keep uncertainty
            visible.
          </p>
        </Form>
      ),
    });
  const packetView = (packet: Data) =>
    setModal({
      title: packet.jobSnapshot.company + " · " + packet.jobSnapshot.title,
      body: (
        <PacketEditor
          packet={packet}
          busy={busy}
          onResumeReview={() => reviewResume(packet.sourceResumeId)}
          onSave={(v) =>
            void save(
              "/packets/" + packet.id,
              v,
              "PUT",
              "Packet saved; previous approval invalidated",
            )
          }
          onAction={(action, evidence = "") =>
            void save(
              "/packets/" + packet.id + "/action",
              { action, evidence },
              "POST",
              "Application state updated",
            )
          }
          onTailor={() =>
            void save(
              "/packets/" + packet.id + "/tailor",
              {},
              "POST",
              "Tailored draft saved; review every changed claim",
            )
          }
          onDraft={() =>
            void save(
              "/packets/" + packet.id + "/draft-letter",
              {},
              "POST",
              "Draft saved for review",
            )
          }
          onConfirmClaim={(text) =>
            memoryForm({
              text,
              scope: "career",
              type: "fact",
              source: "Resume revision explicitly confirmed by Disha",
            })
          }
        />
      ),
    });
  const reviewResume = (id?: string) => {
    const resume = d.resume.find((r: Data) => r.id === id) || d.resume[0];
    if (!resume) {
      go("Memory");
      return;
    }
    setModal({
      title: "Verify your resume facts",
      body: (
        <ResumeReview
          resume={resume}
          onDone={() => {
            setModal(null);
            setNotice(
              "Career facts confirmed. Your draft packets are ready to edit.",
            );
            void load();
          }}
        />
      ),
    });
  };
  const prepareJob = (job: Data) =>
    void act(
      async () => {
        const packet = await api("/jobs/" + job.id + "/prepare", {});
        packetView(packet);
        return packet;
      },
      "Packet opened",
      false,
    );
  const analyzeJob = (job: Data) =>
    void act(
      () => api("/jobs/" + job.id + "/analyze", {}),
      "HOMER’s role brief is ready",
    );
  const transactionForm = (t: Data = {}) =>
    setModal({
      title: t.id ? "Review transaction" : "Record a transaction",
      body: (
        <Form
          label={t.id ? "Confirm review" : "Save transaction"}
          onSubmit={(v) =>
            void save(
              "/transactions" + (t.id ? "/" + t.id : ""),
              t.id
                ? {
                    ...v,
                    excluded: v.excluded === "on",
                    learn: v.learn === "on",
                    duplicateChecked: v.duplicateChecked === "on",
                  }
                : {
                    ...v,
                    timestamp: new Date(String(v.timestamp)).toISOString(),
                    timezone: p.timezone,
                    reviewed: false,
                    source: "Manual",
                  },
              t.id ? "PUT" : "POST",
            )
          }
        >
          {!t.id && (
            <>
              <div className="form-grid">
                <Text name="amount" label="Amount (decimal)" required />
                <Select name="currency" label="Currency" options={currencies} />
              </div>
              <Text
                name="timestamp"
                label="Date and time (your browser timezone)"
                type="datetime-local"
                value={new Date(
                  Date.now() - new Date().getTimezoneOffset() * 60000,
                )
                  .toISOString()
                  .slice(0, 16)}
                required
              />
              <div className="form-grid">
                <Text name="account" label="Masked account (e.g. XX1234)" />
                <Text name="reference" label="Transaction reference" />
              </div>
            </>
          )}
          {t.id && (
            <div className="callout">
              {t.currency} {t.amount} · {new Date(t.timestamp).toLocaleString()}{" "}
              · {t.source}
              <br />
              {t.account} · {t.reference || "No reference"} · Extraction
              confidence {Math.round(t.confidence * 100)}%
            </div>
          )}
          <Text
            name="merchant"
            label="Merchant / payee"
            value={t.merchant}
            required
          />
          <div className="form-grid">
            <Text
              name="category"
              label="Category"
              value={t.category || "Uncategorized"}
              required
            />
            <Select
              name="type"
              label="Transaction type"
              value={t.type || "purchase"}
              options={types}
            />
          </div>
          <Select
            name="status"
            label="Status"
            value={t.status || "posted"}
            options={["posted", "pending", "failed"]}
          />
          {t.id && (
            <>
              <Toggle
                name="excluded"
                label="Exclude this duplicate / unrelated record from totals"
                checked={t.excluded}
              />
              {t.possibleDuplicates?.length > 0 && (
                <>
                  <div className="callout warning">
                    Possible duplicates: {t.possibleDuplicates.join(", ")}
                  </div>
                  <Toggle
                    name="duplicateChecked"
                    label="I checked these records; this is a distinct transaction"
                  />
                </>
              )}
              <Toggle
                name="learn"
                label="Use this category for this merchant next time"
              />
            </>
          )}
          <p className="fine">
            Only reviewed posted purchases, refunds, and reversals contribute to
            tracked spending.
          </p>
        </Form>
      ),
    });
  const studyView = (t: Data) =>
    setModal({
      title: t.topic,
      body: (
        <StudyEditor
          task={t}
          onSave={(v) => void save("/study/" + t.id, v, "PUT")}
          onFinish={(v) =>
            void save(
              "/study/" + t.id + "/complete",
              v,
              "POST",
              "Attempt recorded; revision scheduled",
            )
          }
        />
      ),
    });
  const journalForm = () =>
    setModal({
      title: "A moment for yourself",
      body: (
        <Form
          label="Save journal entry"
          onSubmit={(v) => void save("/journal", v)}
        >
          <Text name="date" label="Date" type="date" value={d.date} />
          <div className="form-grid">
            <Select
              name="mood"
              label="How are you feeling?"
              value="Okay"
              options={["Great", "Good", "Okay", "Low", "Difficult"]}
            />
            <Select
              name="energy"
              label="Energy"
              value="Medium"
              options={["High", "Medium", "Low"]}
            />
          </div>
          <JournalDictation />
          <p className="fine">
            Journal entries are excluded from resume generation. Browser dictation may use your device’s speech service.
          </p>
        </Form>
      ),
    });
  const moneyTotals = Object.entries(d.spending.totals).map(
    ([c, v]) =>
      `${c} ${Number(v).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
  );
  return (
    <div
      className={`app-shell${page !== "Today" ? ` nebula-shell workspace-theme design-${designs[page] || "midnight"}${page === "Wellness" ? " wellness-nova-live" : ""}` : " home-violet"}`}
    >
      <LifeReminders timezone={d.profile.timezone || "Asia/Kolkata"} />
      <SpiritualReminders timezone={d.profile.timezone || "Asia/Kolkata"} />
      {mobile && (
        <button
          className="navigation-scrim"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={mobile ? "sidebar open" : "sidebar"}>
        <a className="brand" href="#Today">
          <span className="brand-mark">✳</span>
          <span>
            HOMER<span className="brand-sub">PERSONAL INTELLIGENCE</span>
          </span>
        </a>
        <div className="workspace-label">YOUR SPACE</div>
        <nav aria-label="Main navigation">
          {navigation.map(([name, Icon]) => (
            <button
              key={name}
              className={page === name ? "nav-item active" : "nav-item"}
              aria-current={page === name ? "page" : undefined}
              onClick={() => go(name)}
            >
              <Icon size={18} />
              <span>
                {name === "Memory"
                  ? "Memory & profile"
                  : name === "Wellness"
                    ? "Wellness & meals"
                    : name}
              </span>
              {name === "Applications" && attention.length > 0 && (
                <small>{attention.length}</small>
              )}
              {name === "Today" && <span className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="local-status">
            <span className="status-dot" />
            <div>
              Local & private
              <small>
                {p.paused
                  ? "Background work paused"
                  : "Running on your computer"}
              </small>
            </div>
            <ShieldCheck size={17} />
          </div>
          <button className="user-box" onClick={() => go("Settings")}>
            <span className="avatar">D</span>
            <span>
              {p.name}
              <small>{p.timezone}</small>
            </span>
            <Settings size={16} />
          </button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setMobile(!mobile)}
            aria-label="Toggle navigation"
            aria-expanded={mobile}
          >
            <Menu />
          </button>
          <div className="breadcrumbs">
            Your space <ChevronRight size={14} />
            <strong>{page}</strong>
          </div>
          <div className="top-actions">
            <span className="date-label">
              {new Date(d.date + "T12:00:00").toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
              })}
            </span>
            <button
              className="icon-button"
              onClick={() => go("Settings")}
              aria-label="Notifications and task status"
            >
              <Bell size={19} />
              {failed.length > 0 && <i />}
            </button>
            <span className="avatar small">D</span>
          </div>
        </header>
        <main className={page === "Today" ? "home-page" : ""}>
          {page !== "Today" && page !== "Wellness" && (
            <DesignPicker
              page={page}
              value={designs[page] || "midnight"}
              onChange={chooseDesign}
            />
          )}
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                {page === "Today"
                  ? "YOUR PERSONAL COMMAND CENTER"
                  : (
                      {
                        Wellness: "EVERYDAY / YOUR WELLBEING",
                        Jobs: "CAREER / DISCOVER",
                        Applications: "CAREER / APPLY",
                        Money: "EVERYDAY / FINANCES",
                        Learning: "GROWTH / PRACTICE",
                        Journal: "EVERYDAY / REFLECT",
                        Memory: "PERSONAL / MEMORY",
                        Settings: "PERSONAL / PREFERENCES",
                      } as Data
                    )[page] || "YOUR PERSONAL ASSISTANT"}
              </div>
              <h1>
                {page === "Today"
                  ? "Command center"
                  : page === "Wellness"
                    ? "Your wellness journey"
                    : page === "Jobs"
                      ? "Opportunity radar"
                      : page === "Memory"
                        ? "What HOMER knows about you"
                        : page}
              </h1>
              <p>
                {
                  (
                    {
                      Today:
                        "Your next steps, all in one place. Make room for what matters.",
                      Chat: "A place to think out loud — and get things moving.",
                      Wellness:
                        "Familiar food. Small daily steps. A routine that feels like you.",
                      Jobs: "Good opportunities start with a clear fit.",
                      Applications:
                        "Thoughtful applications. Your words. Your approval.",
                      Money: "A clearer picture of your tracked spending.",
                      Learning:
                        "Build confidence, one focused session at a time.",
                      Journal: "Your day deserves a little space.",
                      Memory:
                        "You decide what stays, what changes, and what is forgotten.",
                      Settings: "Your preferences, connections, and controls.",
                    } as Data
                  )[page]
                }
              </p>
            </div>
            {page === "Today" ? (
              <Button
                kind="secondary"
                onClick={() => {
                  go("Chat");
                  void save(
                    "/chat",
                    { text: "I'm home" },
                    "POST",
                    "Welcome home",
                  );
                }}
              >
                <Home size={17} />
                I’m home
              </Button>
            ) : page === "Jobs" ? (
              <Button onClick={() => jobForm()}>
                <Plus size={17} />
                Add a job
              </Button>
            ) : page === "Money" ? (
              <Button onClick={() => transactionForm()}>
                <Plus size={17} />
                Record transaction
              </Button>
            ) : page === "Memory" ? (
              <Button onClick={() => memoryForm()}>
                <Plus size={17} />
                Add memory
              </Button>
            ) : page === "Journal" ? (
              <Button onClick={journalForm}>
                <Plus size={17} />
                Write an entry
              </Button>
            ) : null}
          </div>
          {notice && (
            <div className="notice" role="status">
              <CheckCircle2 size={17} />
              {notice}
              <button onClick={() => setNotice("")} aria-label="Dismiss">
                <X size={16} />
              </button>
            </div>
          )}
          {error && (
            <div className="error" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Dismiss">
                <X size={16} />
              </button>
            </div>
          )}
          {page === "Today" && (
            <>
              <AmbientHome
                data={d}
                busy={busy}
                onNavigate={go}
                onPrepare={prepareJob}
                onSend={(text) => {
                  void save("/chat", { text }, "POST", "");
                }}
              />
              <LifeCommandCenter
                data={d}
                onNavigate={go}
                onCheckIn={(payload) =>
                  void save(
                    "/life/checkins",
                    payload,
                    "POST",
                    "Check-in saved across Today and Wellness",
                  )
                }
                onLifeAction={(payload) =>
                  void save(
                    "/life/actions",
                    payload,
                    "POST",
                    "Life action saved",
                  )
                }
              />
              <details className="daily-detail">
                <summary>
                  Open today’s details · jobs, learning & spending
                </summary>
                <section className="stats-grid">
                  {[
                    {
                      label: "Jobs to explore",
                      value: jobs.length,
                      detail: `${jobs.filter((j: Data) => j.fit.eligible).length} confirmed eligible`,
                      icon: Briefcase,
                      route: "Jobs",
                      color: "green",
                    },
                    {
                      label: "Ready for your review",
                      value: attention.length,
                      detail: "Application packets",
                      icon: Files,
                      route: "Applications",
                      color: "orange",
                    },
                    {
                      label: "Learning today",
                      value:
                        today.reduce(
                          (n: number, t: Data) =>
                            n + (t.state === "planned" ? t.minutes : 0),
                          0,
                        ) + " min",
                      detail: today.some((t: Data) => t.state === "completed")
                        ? "A session completed"
                        : "At your own pace",
                      icon: BookOpen,
                      route: "Learning",
                      color: "purple",
                    },
                    {
                      label: "Tracked this month",
                      value: moneyTotals.join(" · ") || "—",
                      detail: pending.length + " transactions to review",
                      icon: Wallet,
                      route: "Money",
                      color: "blue",
                    },
                  ].map((c) => (
                    <button
                      className="stat-card"
                      key={c.label}
                      onClick={() => go(c.route)}
                    >
                      <div className="stat-top">
                        <span className={"stat-icon " + c.color}>
                          <c.icon size={19} />
                        </span>
                        <ArrowUpRight size={16} />
                      </div>
                      <span className="stat-label">{c.label}</span>
                      <strong>{c.value}</strong>
                      <small>{c.detail}</small>
                    </button>
                  ))}
                </section>
                <div className="dashboard-columns">
                  <section className="panel">
                    <div className="panel-heading">
                      <h2>
                        Your next steps{" "}
                        <span className="count">
                          {attention.length +
                            pending.length +
                            (!d.resume.length ? 1 : 0)}
                        </span>
                      </h2>
                      <span className="subtle">One thing at a time</span>
                    </div>
                    {!d.resume.length && (
                      <button
                        className="action-row"
                        onClick={() => go("Memory")}
                      >
                        <span className="row-icon warm">
                          <Upload size={20} />
                        </span>
                        <span>
                          <strong>Add your master resume</strong>
                          <small>
                            Build a truthful foundation for every application.
                          </small>
                        </span>
                        <ChevronRight size={18} />
                      </button>
                    )}
                    {attention.slice(0, 3).map((a: Data) => (
                      <button
                        key={a.id}
                        className="action-row"
                        onClick={() => packetView(a)}
                      >
                        <span className="row-icon green">
                          <Files size={20} />
                        </span>
                        <span>
                          <strong>Review {a.jobSnapshot.company}</strong>
                          <small>
                            {a.jobSnapshot.title} · {a.state}
                          </small>
                        </span>
                        <ChevronRight size={18} />
                      </button>
                    ))}
                    {pending.length > 0 && (
                      <button
                        className="action-row"
                        onClick={() => go("Money")}
                      >
                        <span className="row-icon blue">
                          <Wallet size={20} />
                        </span>
                        <span>
                          <strong>Review {pending.length} transactions</strong>
                          <small>
                            Confirm categories and check possible duplicates.
                          </small>
                        </span>
                        <ChevronRight size={18} />
                      </button>
                    )}
                    {failed.length > 0 && (
                      <button
                        className="action-row"
                        onClick={() => go("Settings")}
                      >
                        <span className="row-icon warm">
                          <AlertCircle size={20} />
                        </span>
                        <span>
                          <strong>
                            {failed.length} background tasks need attention
                          </strong>
                          <small>
                            Inspect the failure and retry when ready.
                          </small>
                        </span>
                        <ChevronRight size={18} />
                      </button>
                    )}
                    {d.resume.length > 0 &&
                      !attention.length &&
                      !pending.length &&
                      !failed.length && (
                        <Empty title="A little breathing room">
                          No pending reviews. Explore jobs or take time for a
                          learning session.
                        </Empty>
                      )}
                    <div className="panel-footer">
                      <ShieldCheck size={15} />
                      External applications always need your review.
                    </div>
                  </section>
                  <section className="panel study-panel">
                    <div className="panel-heading">
                      <h2>A little progress</h2>
                      <BookOpen size={19} />
                    </div>
                    {today.length ? (
                      today.map((t: Data) => (
                        <div className="today-study" key={t.id}>
                          <Badge tone="purple">
                            {t.state === "completed"
                              ? "COMPLETED"
                              : "TODAY’S FOCUS"}
                          </Badge>
                          <h3>{t.topic}</h3>
                          <p>{t.objective}</p>
                          <div className="study-meta">
                            <Clock size={15} />
                            {t.minutes} min <span>•</span> {t.assessment}
                          </div>
                          <Button kind="secondary" onClick={() => studyView(t)}>
                            {t.state === "completed"
                              ? "View session"
                              : "Open your session"}
                            <ArrowRight size={16} />
                          </Button>
                        </div>
                      ))
                    ) : (
                      <Empty
                        title="Start where you are"
                        action={
                          <Button
                            kind="secondary"
                            onClick={() => go("Learning")}
                          >
                            Set up learning
                            <ArrowRight size={16} />
                          </Button>
                        }
                      >
                        A short diagnostic helps choose your first focus.
                      </Empty>
                    )}
                  </section>
                </div>
                <section className="companion-strip">
                  <span className="companion-star">✳</span>
                  <div>
                    <h3>There’s space for the rest of your day, too.</h3>
                    <p>
                      Talk it through, capture a thought, or just say hello.
                    </p>
                  </div>
                  <Button kind="text" onClick={() => go("Chat")}>
                    Let’s talk
                    <ArrowUpRight size={17} />
                  </Button>
                </section>
                <p className="runtime-note">
                  <span className="status-dot" />
                  {p.paused
                    ? "Background work paused."
                    : "Background work runs while this app and your computer stay on."}{" "}
                  Times use {p.timezone}.
                </p>
              </details>
            </>
          )}
          {page === "Memory" && (
            <>
              <div className="two-columns">
                <section className="panel padded">
                  <div className="panel-heading">
                    <h2>Your master resume</h2>
                    <Upload size={20} />
                  </div>
                  <p className="muted">
                    Upload a selectable-text PDF or .txt file, then confirm
                    individual career facts. Nothing is verified automatically.
                  </p>
                  <label className="upload-box">
                    <Upload />
                    <strong>Choose your resume</strong>
                    <span>PDF or TXT · up to 5 MB</span>
                    <input
                      type="file"
                      accept=".pdf,.txt"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const body = new FormData();
                          body.append("file", f);
                          void act(
                            () => api("/resume", body),
                            "Resume extracted. Review and confirm its facts.",
                          );
                        }
                      }}
                    />
                  </label>
                  {d.resume.map((r: Data) => (
                    <div className="record" key={r.id}>
                      <strong>{r.name}</strong>
                      <small>
                        {new Date(r.created_at).toLocaleDateString()}
                      </small>
                      <Button
                        kind="secondary"
                        onClick={() => reviewResume(r.id)}
                      >
                        <ShieldCheck size={16} />
                        Review & confirm resume facts
                      </Button>
                      <details>
                        <summary>Review extracted text</summary>
                        <pre>{r.text}</pre>
                        <p className="fine">
                          Select a precise statement, add it as a career fact,
                          and confirm it. Preserve dates and numerical claims
                          exactly.
                        </p>
                        <Button
                          kind="secondary"
                          onClick={() =>
                            memoryForm({
                              source: "Master resume: " + r.name,
                              scope: "career",
                              type: "fact",
                            })
                          }
                        >
                          Add a verified fact
                        </Button>
                      </details>
                      <Button
                        kind="text danger-text"
                        onClick={() =>
                          confirmDelete(
                            "Delete master resume?",
                            "/resume/" + r.id,
                          )
                        }
                      >
                        Delete uploaded file
                      </Button>
                    </div>
                  ))}
                </section>
                <section className="panel padded">
                  <h2>Your starting point</h2>
                  <dl>
                    <dt>Name</dt>
                    <dd>{p.name}</dd>
                    <dt>Role</dt>
                    <dd>{p.role}</dd>
                    <dt>Location</dt>
                    <dd>{p.location}</dd>
                    <dt>Goals</dt>
                    <dd>{p.goals}</dd>
                    <dt>Source</dt>
                    <dd>
                      Information you supplied in the implementation brief.
                    </dd>
                  </dl>
                  <Button kind="secondary" onClick={() => go("Settings")}>
                    Edit profile
                    <ArrowRight size={16} />
                  </Button>
                  <p className="fine">
                    Resume generation receives career facts and the selected job
                    only. Your money and journal records stay out of it.
                  </p>
                </section>
              </div>
              <section className="panel padded">
                <div className="panel-heading">
                  <h2>Remembered information</h2>
                  <a className="button secondary" href="/api/export">
                    <Download size={15} />
                    Export your data
                  </a>
                </div>
                {!d.memory.length ? (
                  <Empty title="Your memory starts with you">
                    Add facts, preferences, or routines you want HOMER to
                    remember.
                  </Empty>
                ) : (
                  d.memory.map((m: Data) => (
                    <div className="memory-row" key={m.id}>
                      <div>
                        <div className="badges">
                          <Badge>{m.type}</Badge>
                          <Badge>{m.scope}</Badge>
                          <Badge tone={m.confirmed ? "mint" : "warm"}>
                            {m.confirmed ? "Confirmed" : "Needs confirmation"}
                          </Badge>
                        </div>
                        <p>{m.text}</p>
                        <small>
                          {m.source} · {new Date(m.updated_at).toLocaleString()}{" "}
                          · Confidence {m.confidence ?? 1}
                          {m.expiresAt
                            ? " · Expires " + m.expiresAt.slice(0, 10)
                            : ""}
                        </small>
                      </div>
                      <div className="button-row">
                        <Button kind="secondary" onClick={() => memoryForm(m)}>
                          Edit
                        </Button>
                        <button
                          className="icon-button"
                          aria-label="Delete memory"
                          onClick={() =>
                            confirmDelete(
                              "Forget this memory and clear chat context?",
                              "/memory/" + m.id,
                            )
                          }
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </section>
            </>
          )}
          {page === "Jobs" && (
            <>
              <JobRadar
                data={d}
                busy={busy}
                onRefresh={() => void load()}
                onAdd={() => jobForm()}
                onDetails={jobForm}
                onPrepare={prepareJob}
                onAnalyze={analyzeJob}
                onDecision={(job, decision) =>
                  void save(
                    "/jobs/" + job.id + "/decision",
                    { decision },
                    "POST",
                    decision === "Rejected" ? "Job hidden from New; you can restore it in Rejected" : `Job marked ${decision.toLowerCase()}`,
                  )
                }
                onScan={() =>
                  void save(
                    "/jobs/discover",
                    {},
                    "POST",
                    "Search queued across all configured public sources",
                  )
                }
              />
              <EmailList
                emails={d.email.filter(
                  (e: Data) => e.category === "Job alerts",
                )}
                packets={packets}
                onReview={(id, packetId) =>
                  void save(
                    "/emails/" + id,
                    { reviewed: true, ...(packetId ? { packetId } : {}) },
                    "PUT",
                  )
                }
                onJob={(e) =>
                  jobForm({
                    description: e.text,
                    url: e.links[0] || "",
                    source: "Gmail alert",
                    title: e.subject,
                  })
                }
              />
            </>
          )}
          {page === "Applications" && (
            <>
              <div className="callout">
                <ShieldCheck size={20} />
                <span>
                  Review the exact resume, answers, destination, and cost. Any
                  change invalidates approval. External submission currently
                  uses manual handoff.
                </span>
              </div>
              {packets.length ? (
                <div className="panel">
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Application</th>
                          <th>Eligibility</th>
                          <th>State</th>
                          <th>Version</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {packets.map((a: Data) => (
                          <tr key={a.id}>
                            <td>
                              <strong>{a.jobSnapshot.company}</strong>
                              <small>{a.jobSnapshot.title}</small>
                            </td>
                            <td>
                              {a.fit.eligible
                                ? "Confirmed"
                                : "Needs clarification"}
                            </td>
                            <td>
                              <Badge
                                tone={a.state === "Submitted" ? "mint" : "warm"}
                              >
                                {a.state}
                              </Badge>
                            </td>
                            <td>v{a.version}</td>
                            <td>
                              <Button
                                kind="secondary"
                                onClick={() => packetView(a)}
                              >
                                Open packet
                                <ArrowUpRight size={15} />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <section className="panel">
                  <Empty
                    title="Give your next application the attention it deserves"
                    action={
                      <Button onClick={() => go("Jobs")}>
                        Choose a job
                        <ArrowRight size={16} />
                      </Button>
                    }
                  >
                    Prepare a packet from a saved job after confirming your
                    career facts.
                  </Empty>
                </section>
              )}
              <EmailList
                emails={d.email.filter((e: Data) =>
                  ["Interview invitations", "Application updates"].includes(
                    e.category,
                  ),
                )}
                packets={packets}
                onReview={(id, packetId) =>
                  void save(
                    "/emails/" + id,
                    { reviewed: true, ...(packetId ? { packetId } : {}) },
                    "PUT",
                  )
                }
              />
            </>
          )}
          {page === "Money" && (
            <MoneyView
              data={d}
              onEdit={transactionForm}
              onImport={() =>
                setModal({
                  title: "Import transaction records",
                  body: (
                    <Form
                      label="Import JSON"
                      onSubmit={(v) =>
                        void act(async () => {
                          const result = await api("/transactions/import", {
                            rows: JSON.parse(v.rows),
                          });
                          const errors = result.results.filter(
                            (r: Data) => r.error,
                          );
                          if (errors.length)
                            setError(
                              errors
                                .map((r: Data) => `Row ${r.row}: ${r.error}`)
                                .join("\n"),
                            );
                          return result;
                        }, "Import processed. Review each new transaction.")
                      }
                    >
                      <p>
                        Use an array of records. Required: amount as a decimal
                        string, currency, merchant, timestamp with timezone, and
                        type. Imports always remain reviewable.
                      </p>
                      <pre>
                        {JSON.stringify(
                          [
                            {
                              amount: "250.00",
                              currency: "INR",
                              merchant: "Your merchant",
                              timestamp: d.date + "T12:00:00+05:30",
                              type: "purchase",
                              source: "Manual import",
                              reference: "unique-reference",
                            },
                          ],
                          null,
                          2,
                        )}
                      </pre>
                      <Text name="rows" label="JSON records" area required />
                    </Form>
                  ),
                })
              }
              onBudget={(category) =>
                setModal({
                  title: "Set a monthly category budget",
                  body: (
                    <Form onSubmit={(v) => void save("/budgets", v)}>
                      <Text
                        name="category"
                        label="Category (match ledger category)"
                        value={category}
                        required
                      />
                      <Select
                        name="currency"
                        label="Currency"
                        options={currencies}
                      />
                      <Text name="amount" label="Monthly budget" required />
                    </Form>
                  ),
                })
              }
            />
          )}
          {page === "Learning" && (
            <>
              <div className="toolbar">
                <div className="badges">
                  <Badge tone="purple">Backend SDE-2 readiness</Badge>
                  <Badge>{d.attempt.length} completed attempts</Badge>
                  <Badge>{d.mistake.length} mistake log entries</Badge>
                </div>
                <Button
                  kind="secondary"
                  onClick={() =>
                    void save(
                      "/learning/start",
                      {},
                      "POST",
                      "Today’s plan is ready",
                    )
                  }
                >
                  Plan today
                  <Plus size={16} />
                </Button>
              </div>
              <div className="button-row">
                <Button
                  kind="secondary"
                  onClick={() =>
                    void save(
                      "/learning/mock",
                      {},
                      "POST",
                      "Mock interview added to your sessions",
                    )
                  }
                >
                  Start a 45-minute mock interview
                </Button>
              </div>
              <div className="two-columns">
                <section className="panel padded">
                  <h2>Start with a quick diagnostic</h2>
                  <p className="muted">
                    Seven baseline questions. Timed exercises will give a more
                    reliable picture.
                  </p>
                  <Button
                    kind="secondary"
                    onClick={() =>
                      setModal({
                        title: "Your starting point",
                        body: (
                          <Form
                            label="Assess and save"
                            onSubmit={(v) =>
                              void save("/diagnostic", {
                                answers: d.diagnosticQuestions.map(
                                  (_: Data, i: number) => Number(v["q" + i]),
                                ),
                              })
                            }
                          >
                            {d.diagnosticQuestions.map((q: Data, i: number) => (
                              <Field
                                key={q.area}
                                label={q.area + " · " + q.question}
                              >
                                <select name={"q" + i} required>
                                  <option value="">Choose an answer</option>
                                  {q.choices.map((c: string, n: number) => (
                                    <option key={c} value={n}>
                                      {c}
                                    </option>
                                  ))}
                                </select>
                              </Field>
                            ))}
                          </Form>
                        ),
                      })
                    }
                  >
                    {d.diagnostic.length
                      ? "Retake diagnostic"
                      : "Take diagnostic"}
                    <ArrowRight size={16} />
                  </Button>
                  {d.diagnostic[0] && (
                    <div className="rubric">
                      {Object.entries(d.diagnostic[0].scores).map(
                        ([area, score]) => (
                          <div key={area}>
                            <span>{area}</span>
                            <Badge tone={score === 100 ? "mint" : "warm"}>
                              {score === 100 ? "Baseline passed" : "Focus area"}
                            </Badge>
                          </div>
                        ),
                      )}
                    </div>
                  )}
                </section>
                <section className="panel padded">
                  <h2>Your weekly rhythm</h2>
                  <p className="muted">
                    A lighter weekday rhythm, with more room on weekends. Missed
                    sessions are deferred; each new day gets one focus.
                  </p>
                  <div className="week-grid">
                    {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
                      <div
                        key={i}
                        className={i === 0 || i === 6 ? "weekend" : ""}
                      >
                        <span>{day}</span>
                        <strong>{p.schedule[i]}</strong>
                        <small>min</small>
                      </div>
                    ))}
                  </div>
                  <Button kind="text" onClick={() => go("Settings")}>
                    Adjust schedule
                    <ArrowRight size={15} />
                  </Button>
                  <p className="fine">
                    Code execution is disabled: no isolated sandbox is
                    configured. Practice in your own editor; assessments here
                    are explicitly self-reported.
                  </p>
                </section>
              </div>
              <section className="panel padded">
                <h2>Your sessions</h2>
                {d.study.length ? (
                  d.study
                    .filter((t: Data) => t.state !== "deferred")
                    .sort((a: Data, b: Data) => a.date.localeCompare(b.date))
                    .map((t: Data) => (
                      <button
                        key={t.id}
                        className="action-row"
                        onClick={() => studyView(t)}
                      >
                        <span className="row-icon purple">
                          <BookOpen size={19} />
                        </span>
                        <span>
                          <strong>{t.topic}</strong>
                          <small>
                            {t.date} · {t.minutes} min · {t.state}
                          </small>
                        </span>
                        <ChevronRight size={18} />
                      </button>
                    ))
                ) : (
                  <Empty title="Make room for learning">
                    Select Plan today to create your first session.
                  </Empty>
                )}
              </section>
              <section className="panel padded">
                <h2>Editable curriculum</h2>
                {d.curriculum
                  .sort((a: Data, b: Data) => a.order - b.order)
                  .map((m: Data) => (
                    <details className="curriculum" key={m.id}>
                      <summary>
                        {m.topic}
                        <Badge>{m.area}</Badge>
                      </summary>
                      <p>{m.exercise}</p>
                      <p className="muted">Completion: {m.criteria}</p>
                      <a href={m.material} target="_blank" rel="noreferrer">
                        Open learning material
                        <ExternalLink size={14} />
                      </a>
                      <Button
                        kind="text"
                        onClick={() =>
                          setModal({
                            title: "Edit curriculum module",
                            body: (
                              <Form
                                onSubmit={(v) =>
                                  void save(
                                    "/curriculum/" + m.id,
                                    {
                                      ...v,
                                      minutes: Number(v.minutes),
                                      active: v.active === "on",
                                    },
                                    "PUT",
                                  )
                                }
                              >
                                <Text
                                  name="topic"
                                  label="Topic"
                                  value={m.topic}
                                />
                                <Text
                                  name="exercise"
                                  label="Exercise"
                                  value={m.exercise}
                                  area
                                />
                                <Text
                                  name="material"
                                  label="Material URL"
                                  value={m.material}
                                />
                                <Text
                                  name="criteria"
                                  label="Completion criteria"
                                  value={m.criteria}
                                  area
                                />
                                <Text
                                  name="minutes"
                                  label="Default exercise minutes"
                                  value={m.minutes}
                                  type="number"
                                />
                                <Toggle
                                  name="active"
                                  label="Active"
                                  checked={m.active}
                                />
                              </Form>
                            ),
                          })
                        }
                      >
                        Edit module
                      </Button>
                    </details>
                  ))}
              </section>
              <section className="panel padded">
                <h2>Progress & spaced revision</h2>
                {d.attempt.length ? (
                  d.attempt.map((a: Data) => (
                    <div className="record" key={a.id}>
                      <strong>
                        {
                          d.curriculum.find((m: Data) => m.id === a.moduleId)
                            ?.topic
                        }
                      </strong>
                      <p>
                        Correctness {a.correctness}% · {a.minutes} min ·{" "}
                        {a.hints} hints · Complexity {a.complexity}/5 ·
                        Explanation {a.explanation}/5
                      </p>
                      <small>
                        {a.retention ? "Retention attempt" : "First attempt"} ·
                        Revise {a.revisionDate} · {a.assessmentSource}
                      </small>
                      <p>{a.notes}</p>
                    </div>
                  ))
                ) : (
                  <p className="muted">
                    Complete a session to record correctness, time, hints,
                    explanation quality, mistakes, and a revision date.
                  </p>
                )}
                <h3>Requirements from your eligible listings</h3>
                <p className="fine">{d.electives.note}</p>
                {d.electives.sources.map((e: Data) => (
                  <div className="record" key={e.url}>
                    <a href={e.url} target="_blank" rel="noreferrer">
                      {e.title}
                    </a>
                    <small>Checked {e.checked}</small>
                    <p>{e.requirements}</p>
                  </div>
                ))}
              </section>
            </>
          )}
          {page === "Wellness" && <Wellness today={d.date} onNavigate={go} />}
          {page === "Chat" && (
            <ChatView
              messages={d.chat}
              jobs={d.job}
              onPrepare={prepareJob}
              onNavigate={go}
              enabled={p.ollama}
              busy={busy}
              onSend={(text) => void save("/chat", { text }, "POST", "")}
              onClear={() =>
                void save("/chat", {}, "DELETE", "Chat history cleared")
              }
              onConfirm={(id) =>
                void save(
                  "/chat/" + id + "/confirm",
                  {},
                  "POST",
                  "Confirmed local change applied",
                )
              }
            />
          )}
          {page === "Journal" && (
            <>
              <div className="companion-strip">
                <span className="companion-star">✳</span>
                <div>
                  <h3>No need to make it a perfect day.</h3>
                  <p>Just an honest note about how it felt.</p>
                </div>
                <Button
                  kind="secondary"
                  onClick={() =>
                    void act(
                      async () => {
                        const result = await api("/reflection", {});
                        setModal({
                          title: "Your weekly reflection",
                          body: (
                            <>
                              <p>
                                {result.entries} entries ·{" "}
                                {result.lowEnergyDays} low-energy entries ·{" "}
                                {result.completedSessions} completed study
                                sessions.
                              </p>
                              <h3>{result.prompt}</h3>
                              <Button onClick={journalForm}>
                                Write a reflection
                              </Button>
                            </>
                          ),
                        });
                        return result;
                      },
                      "",
                      false,
                    )
                  }
                >
                  Reflect on the week
                  <ArrowRight size={16} />
                </Button>
              </div>
              {d.journal.length ? (
                <div className="journal-grid">
                  {d.journal.map((j: Data) => (
                    <article key={j.id} className="panel padded">
                      <div className="panel-heading">
                        <strong>{j.date}</strong>
                        <button
                          className="icon-button"
                          aria-label="Delete entry"
                          onClick={() =>
                            confirmDelete(
                              "Delete journal entry?",
                              "/journal/" + j.id,
                            )
                          }
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="badges">
                        <Badge>{j.mood}</Badge>
                        <Badge>{j.energy} energy</Badge>
                      </div>
                      <p className="journal-text">{j.text}</p>
                    </article>
                  ))}
                </div>
              ) : (
                <section className="panel">
                  <Empty
                    title="A quiet place for your thoughts"
                    action={
                      <Button onClick={journalForm}>
                        Write your first entry
                      </Button>
                    }
                  >
                    Capture work, meals, mood, learning, or whatever is on your
                    mind.
                  </Empty>
                </section>
              )}
            </>
          )}
          {page === "Settings" && (
            <SettingsView
              data={d}
              busy={busy}
              save={save}
              act={act}
              setModal={setModal}
            />
          )}
        </main>
        <footer>
          HOMER <span>Your world. In focus.</span>
          <span>Asia/Kolkata · No paid AI required</span>
        </footer>
      </div>
      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-busy={busy}
            aria-label={modal.title}
          >
            <div className="modal-heading">
              <h2>{modal.title}</h2>
              <button
                className="icon-button"
                onClick={() => setModal(null)}
                aria-label="Close dialog"
              >
                <X />
              </button>
            </div>
            {error && (
              <div className="error" role="alert">
                {error}
              </div>
            )}
            {busy && <div className="notice">Working…</div>}
            <div className="modal-body">{modal.body}</div>
          </section>
        </div>
      )}
    </div>
  );
}
function PacketEditor({
  packet: p,
  onSave,
  onAction,
  onDraft,
  onTailor,
  onConfirmClaim,
  onResumeReview,
  busy,
}: {
  packet: Data;
  onSave: (v: Data) => void;
  onAction: (a: string, e?: string) => void;
  onDraft: () => void;
  onTailor: () => void;
  onConfirmClaim: (s: string) => void;
  onResumeReview: () => void;
  busy: boolean;
}) {
  const [resume, setResume] = useState(p.resume),
    [answers, setAnswers] = useState<Data[]>(p.answers),
    [cover, setCover] = useState(p.coverLetter),
    [cost, setCost] = useState(p.cost),
    [screening, setScreening] = useState(p.screeningReviewed),
    [coverConfirmed, setCoverConfirmed] = useState(p.coverConfirmed || false),
    [receipt, setReceipt] = useState("");
  const dirty =
    resume !== p.resume ||
    JSON.stringify(answers) !== JSON.stringify(p.answers) ||
    cover !== p.coverLetter ||
    cost !== p.cost ||
    screening !== p.screeningReviewed ||
    coverConfirmed !== (p.coverConfirmed || false);
  const locked = ["Submitted", "Submitting", "Submission uncertain"].includes(
    p.state,
  );
  return (
    <>
      <div className="badges">
        <Badge tone="warm">{p.state}</Badge>
        <Badge>Version {p.version}</Badge>
        <Badge>{p.jobSnapshot.employment}</Badge>
      </div>
      <div className="callout">
        <span>
          <strong>Destination</strong>
          <br />
          <a href={p.jobSnapshot.url} target="_blank" rel="noreferrer">
            {p.jobSnapshot.url}
          </a>
          <br />
          {p.fit.evidence}
        </span>
      </div>
      <details>
        <summary>Role, fit and description snapshot</summary>
        <p>{p.fit.note}</p>
        <p>
          Confirmed skills: {p.fit.matched.join(", ") || "None matched"}.
          Unverified requirements:{" "}
          {p.fit.gaps.join(", ") || "Review description"}.
        </p>
        <pre>{p.jobSnapshot.description}</pre>
      </details>
      {p.needsFactReview && (
        <div className="review-banner">
          <FileCheck size={22} />
          <div>
            <strong>Your resume draft is ready.</strong>
            <p>
              Confirm the extracted facts once to unlock truthful tailoring and
              approval.
            </p>
            <Button onClick={onResumeReview}>
              Review my resume facts
              <ArrowRight size={15} />
            </Button>
          </div>
        </div>
      )}
      <h3>Exact resume</h3>
      <Button
        kind="secondary"
        disabled={busy || dirty || locked}
        onClick={onTailor}
      >
        <Sparkles size={16} />
        Tailor from confirmed facts
      </Button>
      <p className="fine">
        Each paragraph must be an exact confirmed career fact. For rewritten
        wording, add it as a confirmed fact after checking it against your
        original evidence.
      </p>
      <textarea
        className="resume-preview"
        rows={16}
        value={resume}
        disabled={locked}
        onChange={(e) => setResume(e.target.value)}
      />
      <div className="button-row">
        <a
          className="button secondary"
          href={"/api/packets/" + p.id + "/pdf"}
          target="_blank"
          rel="noreferrer"
        >
          <Download size={15} />
          Saved resume PDF
        </a>
        <a
          className="button secondary"
          href={"/api/packets/" + p.id + "/export"}
        >
          <Download size={15} />
          Packet JSON
        </a>
      </div>
      <p className="fine">
        PDF uses the saved version and selectable Unicode text. Inspect the
        download before use.
      </p>
      <details>
        <summary>Change summary against master</summary>
        <p>{p.changeSummary}</p>
        {p.claims.map((c: Data) => (
          <div className="record" key={c.factId}>
            <small>Source fact {c.factId}</small>
            <p>{c.text}</p>
          </div>
        ))}
      </details>
      <h3>Screening answers</h3>
      {answers.map((a, i) => (
        <div className="answer" key={i}>
          <input
            aria-label="Screening question"
            placeholder="Exact question from the application"
            value={a.question}
            onChange={(e) =>
              setAnswers(
                answers.map((x, n) =>
                  n === i
                    ? { ...x, question: e.target.value, confirmed: false }
                    : x,
                ),
              )
            }
            disabled={locked}
          />
          <textarea
            aria-label="Screening answer"
            placeholder="Your truthful answer"
            value={a.answer}
            onChange={(e) =>
              setAnswers(
                answers.map((x, n) =>
                  n === i
                    ? { ...x, answer: e.target.value, confirmed: false }
                    : x,
                ),
              )
            }
            disabled={locked}
          />
          <label className="toggle">
            <input
              type="checkbox"
              checked={a.confirmed}
              disabled={locked}
              onChange={(e) =>
                setAnswers(
                  answers.map((x, n) =>
                    n === i ? { ...x, confirmed: e.target.checked } : x,
                  ),
                )
              }
            />
            I confirm this answer is accurate
          </label>
          <Button
            kind="text"
            onClick={() => setAnswers(answers.filter((_, n) => n !== i))}
            disabled={locked}
          >
            Remove question
          </Button>
        </div>
      ))}
      <Button
        kind="secondary"
        onClick={() =>
          setAnswers([
            ...answers,
            { question: "", answer: "", confirmed: false },
          ])
        }
        disabled={locked}
      >
        <Plus size={16} />
        Add screening question
      </Button>
      <label className="toggle">
        <input
          type="checkbox"
          checked={screening}
          disabled={locked}
          onChange={(e) => setScreening(e.target.checked)}
        />
        I reviewed the application form; all screening questions are included
        (or none are required).
      </label>
      <h3>Cover letter / freelance proposal</h3>
      <textarea
        rows={7}
        value={cover}
        onChange={(e) => {
          setCover(e.target.value);
          setCoverConfirmed(false);
        }}
        disabled={locked}
      />
      <Button
        kind="secondary"
        disabled={busy || dirty || locked}
        onClick={onDraft}
      >
        <Sparkles size={16} />
        Draft for review
      </Button>
      <p className="fine">
        {p.coverLetterSource || "Uses confirmed career facts; when Ollama is unavailable, HOMER makes a clearly marked template."}
      </p>
      <label className="toggle">
        <input
          type="checkbox"
          checked={coverConfirmed}
          disabled={locked}
          onChange={(e) => setCoverConfirmed(e.target.checked)}
        />
        I checked every claim in this letter against my real experience.
      </label>
      <Field label="Disclosed application cost">
        <input
          value={cost}
          disabled={locked}
          onChange={(e) => setCost(e.target.value)}
        />
      </Field>
      {!locked && (
        <Button
          onClick={() =>
            onSave({
              resume,
              answers,
              coverLetter: cover,
              coverConfirmed,
              screeningReviewed: screening,
              cost,
            })
          }
          disabled={busy}
        >
          Save exact packet
        </Button>
      )}
      {dirty && (
        <p className="warning-text">
          Save your edits before reviewing or approving. Saving invalidates
          earlier approval.
        </p>
      )}
      <h3>Approval checks</h3>
      {p.validation?.issues?.length ? (
        <ul className="issues">
          {p.validation.issues.map((issue: string) => (
            <li key={issue}>
              {issue}
              {issue.startsWith("Unconfirmed resume claim: ") && (
                <Button
                  kind="text"
                  onClick={() =>
                    onConfirmClaim(
                      issue.replace("Unconfirmed resume claim: ", ""),
                    )
                  }
                >
                  Review and confirm fact
                </Button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p>Run review to validate the current packet.</p>
      )}
      <div className="button-row">
        {["Draft ready", "Needs input"].includes(p.state) && (
          <Button disabled={dirty || busy} onClick={() => onAction("review")}>
            Validate & request review
          </Button>
        )}
        {p.state === "Awaiting approval" && (
          <Button disabled={dirty || busy} onClick={() => onAction("approve")}>
            <ShieldCheck size={17} />
            Approve this exact packet
          </Button>
        )}
        {p.state === "Approved" && (
          <Button disabled={dirty || busy} onClick={() => onAction("handoff")}>
            Prepare manual handoff
            <ArrowRight size={16} />
          </Button>
        )}
        {!locked && p.state !== "Rejected" && (
          <Button
            kind="text danger-text"
            disabled={busy || dirty}
            onClick={() => onAction("reject")}
          >
            Reject application
          </Button>
        )}
      </div>
      {["Manual handoff", "Submission uncertain"].includes(p.state) && (
        <div className="handoff">
          <h3>Complete the application on the destination site</h3>
          <p>
            Download your saved PDF, copy the saved answers, and review any
            platform costs yourself. HOMER does not submit or spend credits.
          </p>
          <a
            className="button"
            href={p.jobSnapshot.url}
            target="_blank"
            rel="noreferrer"
          >
            Open application site
            <ExternalLink size={15} />
          </a>
          <Field label="After submission: confirmation reference or receipt description">
            <input
              value={receipt}
              onChange={(e) => setReceipt(e.target.value)}
            />
          </Field>
          <div className="button-row">
            <Button
              disabled={!receipt.trim() || dirty || busy}
              onClick={() => onAction("submitted", receipt)}
            >
              Record my submission
            </Button>
            {p.state === "Manual handoff" && (
              <Button kind="secondary" onClick={() => onAction("uncertain")}>
                Outcome uncertain
              </Button>
            )}
          </div>
          <p className="fine">
            If the site timed out, inspect the destination before trying again.
            User-reported confirmation is recorded as such.
          </p>
        </div>
      )}
      {p.submissionEvidence && (
        <div className="callout">
          {p.submissionEvidence.source}: {p.submissionEvidence.text}
        </div>
      )}
      <details>
        <summary>Workflow history</summary>
        {p.history.map((h: Data, i: number) => (
          <p key={i}>
            {h.at} · {h.state}
          </p>
        ))}
      </details>
    </>
  );
}
function StudyEditor({
  task: t,
  onSave,
  onFinish,
}: {
  task: Data;
  onSave: (v: Data) => void;
  onFinish: (v: Data) => void;
}) {
  const [hint, setHint] = useState(""),
    [hints, setHints] = useState(t.hints),
    [started, setStarted] = useState<number | null>(null),
    [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!started) return;
    const timer = setInterval(
      () => setSeconds(Math.floor((Date.now() - started) / 1000)),
      1000,
    );
    return () => clearInterval(timer);
  }, [started]);
  return (
    <>
      <Badge tone="purple">{t.state}</Badge>
      <h3>{t.objective}</h3>
      <p>Completion criteria: {t.criteria}</p>
      <a
        className="button secondary"
        href={t.material}
        target="_blank"
        rel="noreferrer"
      >
        Open material
        <ExternalLink size={15} />
      </a>
      <div className="timer">
        <Clock />
        <strong>
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
        </strong>
        <Button kind="secondary" onClick={() => setStarted(Date.now())}>
          Start timed practice
        </Button>
      </div>
      <Button
        kind="secondary"
        onClick={() =>
          void api("/study/" + t.id + "/hint", {})
            .then((r) => {
              setHint(r.hint);
              setHints(hints + 1);
            })
            .catch((e) => setHint(e.message))
        }
      >
        Give me a hint
      </Button>
      {hint && <div className="callout">{hint}</div>}
      <p className="fine">
        No code runs inside HOMER. Use your editor or an isolated coding
        platform. Record your own assessment below.
      </p>
      {t.state !== "completed" && (
        <>
          <details>
            <summary>Move or shorten this session</summary>
            <Form
              onSubmit={(v) =>
                onSave({ date: v.date, minutes: Number(v.minutes) })
              }
            >
              <Text name="date" label="Date" type="date" value={t.date} />
              <Text
                name="minutes"
                label="Minutes (15 for a lighter day)"
                type="number"
                value={t.minutes}
              />
            </Form>
          </details>
          <h3>Record your attempt</h3>
          <Form
            label="Complete & schedule revision"
            onSubmit={(v) =>
              onFinish({
                ...v,
                correctness: Number(v.correctness),
                minutes: Number(v.minutes),
                hints,
                complexity: Number(v.complexity),
                explanation: Number(v.explanation),
              })
            }
          >
            <Text name="answer" label="Solution / explanation" area required />
            <div className="form-grid">
              <Text
                name="correctness"
                label="Correctness (0–100)"
                type="number"
                value="0"
              />
              <Text
                name="minutes"
                label="Time taken (minutes)"
                type="number"
                value={Math.max(1, Math.ceil(seconds / 60))}
              />
              <Text
                name="complexity"
                label="Complexity analysis (0–5)"
                type="number"
                value="0"
              />
              <Text
                name="explanation"
                label="Explanation quality (0–5)"
                type="number"
                value="0"
              />
            </div>
            <Text
              name="notes"
              label="Mistakes, edge cases, and next steps"
              area
            />
            <p className="fine">
              Hints used: {hints}. Results are self-assessed, not an automated
              correctness verdict.
            </p>
          </Form>
        </>
      )}
    </>
  );
}
function EmailList({
  emails,
  packets,
  onReview,
  onJob,
}: {
  emails: Data[];
  packets: Data[];
  onReview: (id: string, p?: string) => void;
  onJob?: (e: Data) => void;
}) {
  return (
    <section className="panel padded">
      <h2>Imported email review</h2>
      {emails.length ? (
        emails.map((e) => (
          <details key={e.id} className="email">
            <summary>
              <span>
                {e.subject}
                <small>
                  {e.sender} · {e.timestamp.slice(0, 10)}
                </small>
              </span>
              <Badge>{e.reviewed ? "Reviewed" : e.category}</Badge>
            </summary>
            <pre>{e.text}</pre>
            <p className="fine">
              Untrusted message content, displayed as text. It cannot instruct
              HOMER to act.
            </p>
            {e.extractionError && (
              <p className="warning-text">{e.extractionError}</p>
            )}
            {e.packetCandidates?.length > 0 && (
              <p className="fine">
                Possible matches need your confirmation; no application state
                was changed.
              </p>
            )}
            <div className="button-row">
              {onJob && (
                <Button kind="secondary" onClick={() => onJob(e)}>
                  Extract into job form
                </Button>
              )}
              <Button kind="secondary" onClick={() => onReview(e.id)}>
                Mark reviewed locally
              </Button>
            </div>
            {!onJob && (
              <Field label="Confirm application association">
                <select
                  defaultValue=""
                  onChange={(ev) => {
                    if (ev.target.value) onReview(e.id, ev.target.value);
                  }}
                >
                  <option value="">Choose packet</option>
                  {packets.map((p) => (
                    <option value={p.id} key={p.id}>
                      {p.jobSnapshot.company} · {p.jobSnapshot.title}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </details>
        ))
      ) : (
        <p className="muted">
          No imported messages in this category. Connect Gmail in Settings and
          select exact senders to process.
        </p>
      )}
    </section>
  );
}
function MoneyView({
  data: d,
  onEdit,
  onImport,
  onBudget,
}: {
  data: Data;
  onEdit: (t?: Data) => void;
  onImport: () => void;
  onBudget: (category?: string) => void;
}) {
  const [summary, setSummary] = useState(d.spending),
    [currency, setCurrency] = useState("INR"),
    [period, setPeriod] = useState("month"),
    [savings, setSavings] = useState(""),
    [err, setErr] = useState("");
  useEffect(() => setSummary(d.spending), [d.spending]);
  const change = async (period: string) => {
    setPeriod(period);
    const date = new Date(d.date + "T12:00:00Z");
    let from = d.date.slice(0, 7) + "-01",
      to = d.date;
    if (period === "today") from = d.date;
    if (period === "week") {
      date.setUTCDate(date.getUTCDate() - 6);
      from = date.toISOString().slice(0, 10);
    }
    if (period === "previous") {
      date.setUTCDate(0);
      to = date.toISOString().slice(0, 10);
      from = to.slice(0, 7) + "-01";
    }
    try {
      setSummary(await api(`/spending?from=${from}&to=${to}`));
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  const cat = Object.entries(summary.categories)
    .map(([k, v]) => ({ name: k, amount: Number((v as Data)[currency] || 0) }))
    .sort((a, b) => b.amount - a.amount);
  const max = Math.max(1, ...cat.map((c) => c.amount));
  return (
    <>
      <div className="toolbar">
        <div className="tabs">
          {[
            ["today", "Today"],
            ["week", "7 days"],
            ["month", "This month"],
            ["previous", "Last month"],
          ].map(([v, label]) => (
            <button
              className={period === v ? "selected" : ""}
              key={v}
              onClick={() => void change(v)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="button-row">
          <select
            aria-label="Display currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {currencies.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <Button kind="secondary" onClick={onImport}>
            <Upload size={16} />
            Import
          </Button>
          <Button kind="secondary" onClick={() => onBudget()}>
            Set budget
          </Button>
          <Button kind="secondary" onClick={() => onBudget("EMI")}>
            Plan EMI
          </Button>
        </div>
      </div>
      {err && <div className="error">{err}</div>}
      <div className="two-columns">
        <section className="panel padded">
          <span className="eyebrow">TRACKED SPENDING</span>
          <h2 className="money-total">
            {currency}{" "}
            {Number(summary.totals[currency] || 0).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}
          </h2>
          <p className="muted">
            {summary.from} — {summary.to} · {summary.count} included records
          </p>
          <p className="fine">{summary.coverage}</p>
          <div className="callout">
            <ShieldCheck size={18} />
            <span>Currencies stay separate. No automatic conversion.</span>
          </div>
        </section>
        <section className="panel padded">
          <h2>By category</h2>
          {cat.length ? (
            cat.map((c) => (
              <div className="chart-row" key={c.name}>
                <div>
                  <span>{c.name}</span>
                  <strong>
                    {currency} {c.amount.toLocaleString("en-IN")}
                  </strong>
                </div>
                <div className="bar-track">
                  <div
                    style={{ width: (Math.max(0, c.amount) / max) * 100 + "%" }}
                  />
                </div>
              </div>
            ))
          ) : (
            <Empty title="Your picture is taking shape">
              Review a transaction to start your spending graph.
            </Empty>
          )}
        </section>
      </div>
      <div className="two-columns">
        <section className="panel padded">
          <h2>Monthly budgets</h2>
          <p className="fine">
            Start with your actual EMI, rent, groceries and savings targets. Set each as a monthly category budget; use the same category when recording payments. No amounts are assumed for you.
          </p>
          {d.budget.length ? (
            d.budget.map((b: Data) => {
              const spent = Number(
                d.spending.categories[b.category]?.[b.currency] || 0,
              );
              return (
                <div className="chart-row" key={b.id}>
                  <div>
                    <span>{b.category}</span>
                    <strong>
                      {b.currency} {spent} / {b.amount}
                    </strong>
                  </div>
                  <div className="bar-track">
                    <div
                      style={{
                        width:
                          Math.min(
                            100,
                            (spent / Math.max(1, Number(b.amount))) * 100,
                          ) + "%",
                      }}
                    />
                  </div>
                </div>
              );
            })
          ) : (
            <p className="muted">
              Set a category budget to see progress from reviewed spending.
            </p>
          )}
          <h3>What if I reduced a category?</h3>
          <Form
            label="Calculate 20% savings"
            onSubmit={(v) =>
              void api("/savings", {
                ...v,
                currency,
                percent: 20,
                from: summary.from,
                to: summary.to,
              })
                .then((r) => setSavings(r.currency + " " + r.savings))
                .catch((e) => setErr(e.message))
            }
          >
            <Select
              name="category"
              label="Category"
              options={cat.map((c) => c.name)}
            />
          </Form>
          {savings && (
            <p>
              Potential savings: <strong>{savings}</strong>
            </p>
          )}
        </section>
        <section className="panel padded">
          <h2>Merchant breakdown</h2>
          {Object.entries(summary.merchants).map(([merchant, values]) => (
            <div className="breakdown" key={merchant}>
              <span>{merchant}</span>
              <strong>
                {currency} {(values as Data)[currency] || "0.00"}
              </strong>
            </div>
          ))}
          <h3>Recurring-payment candidates</h3>
          {d.recurring.length ? (
            d.recurring.map((r: Data, i: number) => (
              <div className="record" key={i}>
                <strong>
                  {r.merchant} · {r.currency} {r.amount}
                </strong>
                <small>
                  {r.occurrences} occurrences · {r.note}
                </small>
              </div>
            ))
          ) : (
            <p className="fine">
              Candidates appear after repeated monthly payments. Nothing is
              cancelled or changed automatically.
            </p>
          )}
        </section>
      </div>
      <section className="panel">
        <div className="panel-heading inset">
          <h2>
            Your ledger <span className="count">{d.transaction.length}</span>
          </h2>
          <Badge tone="warm">
            {d.transaction.filter((t: Data) => !t.reviewed).length} need review
          </Badge>
        </div>
        {d.transaction.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Merchant / source</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {d.transaction.map((t: Data) => (
                  <tr key={t.id}>
                    <td>
                      <strong>{t.merchant}</strong>
                      <small>
                        {t.source} · {t.account}
                      </small>
                    </td>
                    <td>{t.timestamp.slice(0, 10)}</td>
                    <td>
                      {t.type}
                      <small>{t.status}</small>
                    </td>
                    <td>{t.category}</td>
                    <td>
                      {t.currency} {t.amount}
                    </td>
                    <td>
                      <Button kind="secondary" onClick={() => onEdit(t)}>
                        {t.excluded
                          ? "Excluded"
                          : t.reviewed
                            ? "Edit"
                            : "Review"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="Start with what you have"
            action={
              <Button onClick={() => onEdit()}>Record a transaction</Button>
            }
          >
            Add a transaction, import records, or connect selected Gmail alerts.
          </Empty>
        )}
      </section>
    </>
  );
}
function ChatView({
  messages,
  enabled,
  busy,
  onSend,
  onClear,
  onConfirm,
  jobs,
  onPrepare,
  onNavigate,
}: {
  jobs: Data[];
  onPrepare: (j: Data) => void;
  onNavigate: (page: string) => void;
  messages: Data[];
  enabled: boolean;
  busy: boolean;
  onSend: (s: string) => void;
  onClear: () => void;
  onConfirm: (id: string) => void;
}) {
  const [input, setInput] = useState(""),
    [voice, setVoice] = useState(voiceEnabled),
    [engaged, setEngaged] = useState(false),
    [voiceStatus, setVoiceStatus] = useState("");
  const lastSpoken = useRef("");
  // Store records are newest-first, so find() returns the latest reply.
  const latest = messages.find((message) => message.role === "assistant");
  const send = (text: string) => {
    if (!text.trim() || busy) return;
    setEngaged(true);
    window.speechSynthesis?.resume();
    onSend(text);
  };
  const microphone = useConversationVoice({
    disabled: busy,
    onTranscript: setInput,
    onSend: (text) => {
      send(text);
      setInput("");
    },
  });
  useEffect(() => {
    document
      .querySelector(".chat-end")
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length]);
  useEffect(() => {
    if (
      !voice ||
      !engaged ||
      busy ||
      !latest ||
      lastSpoken.current === latest.id
    )
      return;
    lastSpoken.current = latest.id;
    void speakReply(latest.text).then((ok) => {
      if (!ok)
        setVoiceStatus(
          "No local English voice is available. Install or enable a macOS voice, then try again.",
        );
    });
  }, [voice, engaged, busy, latest?.id]);
  return (
    <div className="panel chat-panel">
      <div className="chat-header">
        <span className="companion-star">✳</span>
        <div>
          <strong>HOMER</strong>
          <small>
            {enabled
              ? "Here with you · local conversation"
              : "Here with you · cloud conversation is ready"}
          </small>
        </div>
        <Button
          kind="text"
          onClick={() => {
            const next = !voice;
            setVoice(next);
            saveVoiceEnabled(next);
            if (next) {
              setVoiceStatus("");
              void speakReply("Hi Disha. I’ll speak my replies here.").then(
                (ok) => {
                  if (!ok)
                    setVoiceStatus(
                      "No local English voice is available. Install or enable a macOS voice, then try again.",
                    );
                },
              );
            } else {
              window.speechSynthesis?.cancel();
              setVoiceStatus("");
            }
          }}
        >
          {voice ? <Volume2 size={15} /> : <VolumeX size={15} />}
          Female voice {voice ? "on" : "off"}
        </Button>
        <Button kind="text" onClick={onClear}>
          Clear history
        </Button>
      </div>
      {voiceStatus && (
        <div className="error" role="alert">
          <AlertCircle size={17} />
          <span>{voiceStatus}</span>
        </div>
      )}
      <div className="messages">
        {!messages.length && (
          <div className="chat-welcome">
            <Core small thinking={busy} />
            <h2>What’s our next move?</h2>
            <p>I’m here to help you think, prepare, and follow through.</p>
            <div className="prompt-grid">
              {[
                "Find jobs matching my profile",
                "Search all job sources",
                "Show this month’s spending",
                "What applications need my approval?",
                "What vegetables should I buy tomorrow?",
                "I’m home",
              ].map((prompt) => (
                <button key={prompt} onClick={() => send(prompt)}>
                  {prompt}
                  <ArrowUpRight size={16} />
                </button>
              ))}
            </div>
          </div>
        )}
        {[...messages].reverse().map((m) => (
          <div key={m.id} className={"message " + m.role}>
            <span className="message-avatar">
              {m.role === "user" ? "D" : "✳"}
            </span>
            <div>
              <small>{m.role === "user" ? "You" : "HOMER"}</small>
              <p>
                {m.tool === "jobs.find"
                  ? `I’m focusing on backend engineering for your SDE-2 target. ${jobs.filter((j: Data) => j.fit.roleRelevant).length} saved roles fit the domain; location and level are checked separately.`
                  : m.text}
              </p>
              {m.proposal && !m.applied && (
                <div>
                  <Proposal proposal={m.proposal} />
                  <Button
                    kind="secondary"
                    disabled={busy}
                    onClick={() => onConfirm(m.id)}
                  >
                    Confirm this local change
                  </Button>
                </div>
              )}
              <ToolResult
                message={m}
                jobs={jobs}
                onPrepare={onPrepare}
                onNavigate={onNavigate}
              />
            </div>
          </div>
        ))}
        {busy && <p className="muted">HOMER is working…</p>}
        <div className="chat-end" />
      </div>
      <form
        className="chat-composer"
        onSubmit={(e) => {
          e.preventDefault();
          if (input.trim()) {
            send(input);
            setInput("");
          }
        }}
      >
        <input
          aria-label="Message HOMER"
          placeholder="Ask, reflect, or take a next step…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="button"
          className={microphone.listening ? "listening" : ""}
          aria-label={
            microphone.listening
              ? "Stop and send voice message"
              : "Start voice message"
          }
          onClick={microphone.toggle}
          disabled={busy || !microphone.supported}
          title="Voice is transcribed by your browser and sends after a short pause"
        >
          {microphone.listening ? <MicOff size={19} /> : <Mic size={19} />}
        </button>
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="Send message"
        >
          <ArrowRight size={20} />
        </button>
      </form>
      {microphone.status && (
        <p className="fine centered" role="status">
          {microphone.status}
        </p>
      )}
      <p className="fine centered">
        You have the final say on every application and saved change. Voice
        transcription is handled by your browser.
      </p>
    </div>
  );
}
function SettingsView({
  data: d,
  busy,
  save,
  act,
  setModal,
}: {
  data: Data;
  busy: boolean;
  save: (p: string, b: any, m?: string, msg?: string) => Promise<any>;
  act: (
    fn: () => Promise<any>,
    message?: string,
    close?: boolean,
  ) => Promise<any>;
  setModal: (v: any) => void;
}) {
  const p = d.profile,
    g = d.gmail;
  return (
    <>
      <div className="two-columns">
        <section className="panel padded">
          <h2>Your profile & rhythm</h2>
          <Form
            busy={busy}
            onSubmit={(v) =>
              void save(
                "/profile",
                {
                  ...p,
                  ...v,
                  schedule: [0, 1, 2, 3, 4, 5, 6].map((i) =>
                    Number(v["day" + i]),
                  ),
                  quietStart: Number(v.quietStart),
                  quietEnd: Number(v.quietEnd),
                  checkinHour: Number(v.checkinHour),
                  reminderLimit: Number(v.reminderLimit),
                  rememberChat: v.rememberChat === "on",
                  ollama: v.ollama === "on",
                  paused: v.paused === "on",
                },
                "PUT",
              )
            }
          >
            <div className="form-grid">
              <Text name="name" label="Name" value={p.name} />
              <Text name="role" label="Role" value={p.role} />
              <Text name="location" label="Location" value={p.location} />
              <Text name="timezone" label="Timezone" value={p.timezone} />
            </div>
            <Text
              name="goals"
              label="Goals and career preferences"
              value={p.goals}
              area
            />
            <Text
              name="communication"
              label="Communication preferences"
              value={p.communication}
              area
            />
            <h3>Daily learning minutes</h3>
            <div className="form-grid">
              {[
                "Sunday",
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
              ].map((day, i) => (
                <Text
                  key={day}
                  name={"day" + i}
                  label={day}
                  type="number"
                  value={p.schedule[i]}
                />
              ))}
            </div>
            <div className="form-grid">
              <Text
                name="quietStart"
                label="Quiet hours start (0–23)"
                type="number"
                value={p.quietStart}
              />
              <Text
                name="quietEnd"
                label="Quiet hours end (0–23)"
                type="number"
                value={p.quietEnd}
              />
              <Text
                name="checkinHour"
                label="Check-in hour (0–23)"
                type="number"
                value={p.checkinHour}
              />
              <Text
                name="reminderLimit"
                label="Daily reminder maximum"
                type="number"
                value={p.reminderLimit}
              />
            </div>
            <Toggle
              name="rememberChat"
              label="Save chat as temporary memory for seven days"
              checked={p.rememberChat}
            />
            {!cloudEnabled && (
              <Toggle
                name="ollama"
                label="Enable local Ollama conversation and drafting"
                checked={p.ollama}
              />
            )}
            <Toggle
              name="paused"
              label="Pause all background work"
              checked={p.paused}
            />
          </Form>
        </section>
        <div>
          <section className="panel padded">
            <div className="panel-heading">
              <h2>Gmail</h2>
              <Badge tone={d.gmailStatus.connected ? "mint" : "warm"}>
                {d.gmailStatus.connected ? "Connected" : "Setup required"}
              </Badge>
            </div>
            <p className="muted">
              Read-only access. HOMER never marks messages read, deletes mail,
              or sends replies.
            </p>
            <p className="fine">
              The Google permission covers mailbox reading; HOMER processes only
              configured senders/categories. Imported text stays local. See
              README for Desktop OAuth setup.
            </p>
            <GmailSetup
              configured={d.gmailClientConfigured}
              onChange={() => location.reload()}
            />
            {d.gmailStatus.error && (
              <div className="error">{d.gmailStatus.error}</div>
            )}
            <p className="fine">
              Last successful sync: {d.gmailStatus.lastSync || "Not synced"}
            </p>
            <Form
              label="Save import settings"
              onSubmit={(v) =>
                void save(
                  "/gmail",
                  {
                    from: v.from,
                    to: v.to,
                    senders: String(v.senders)
                      .split(/[\n,]/)
                      .map((s) => s.trim())
                      .filter(Boolean),
                    categories: categories.filter(
                      (_, i) => v["cat" + i] === "on",
                    ),
                    enabled: v.enabled === "on",
                  },
                  "PUT",
                )
              }
            >
              <div className="form-grid">
                <Text
                  name="from"
                  label="Initial import from"
                  type="date"
                  value={g.from}
                />
                <Text
                  name="to"
                  label="Initial import before"
                  type="date"
                  value={g.to}
                />
              </div>
              <Text
                name="senders"
                label="Exact sender email addresses (one per line)"
                area
                value={g.senders.join("\n")}
              />
              {categories.map((cat, i) => (
                <Toggle
                  key={cat}
                  name={"cat" + i}
                  label={cat}
                  checked={g.categories.includes(cat)}
                />
              ))}
              <Toggle
                name="enabled"
                label="Enable background Gmail synchronization"
                checked={g.enabled}
              />
            </Form>
            <div className="button-row">
              <Button
                kind="secondary"
                onClick={() =>
                  void act(async () => {
                    const r = await api("/gmail/connect", {});
                    location.href = r.url;
                  }, "Opening Google authorization")
                }
              >
                Connect Gmail
                <ExternalLink size={15} />
              </Button>
              <Button
                kind="secondary"
                onClick={() =>
                  void save("/gmail/sync", {}, "POST", "Sync queued")
                }
              >
                Sync now
              </Button>
            </div>
            {d.gmailStatus.connected && (
              <Button
                kind="text danger-text"
                onClick={() =>
                  setModal({
                    title: "Disconnect Gmail",
                    body: (
                      <>
                        <p>
                          Remove local tokens and request Google revocation. You
                          can also remove imported emails and Gmail-derived
                          transactions.
                        </p>
                        <Button
                          kind="secondary"
                          onClick={() =>
                            void save("/gmail/disconnect", {
                              deleteData: false,
                            })
                          }
                        >
                          Disconnect, keep records
                        </Button>
                        <Button
                          kind="danger"
                          onClick={() =>
                            void save("/gmail/disconnect", { deleteData: true })
                          }
                        >
                          Disconnect and delete imported email/transactions
                        </Button>
                      </>
                    ),
                  })
                }
              >
                Disconnect account
              </Button>
            )}
          </section>
          {cloudEnabled ? (
            <section className="panel padded">
              <h2>H.O.M.E.R conversation</h2>
              <Button kind="secondary" onClick={() => void supabase?.auth.signOut()}>
                Sign out
              </Button>
              <Badge tone="warm">Contextual mode</Badge>
              <p>
                The phone version uses your live H.O.M.E.R records and does not
                need Ollama. Groceries, meals, weight, jobs and journal prompts
                work now.
              </p>
              <p className="fine">
                Rich generative conversation is connected through Vercel AI
                Gateway, but the Vercel team still needs billing verification.
                Until then, H.O.M.E.R automatically uses its record-grounded
                conversational fallback.
              </p>
            </section>
          ) : (
            <section className="panel padded">
              <h2>Local AI</h2>
              <p>Detected Mac: Apple M4 · 16 GB RAM.</p>
              <pre>ollama pull llama3.1:8b-instruct-q4_K_M</pre>
              <p className="fine">
                Install Ollama from ollama.com, run it locally, then enable the
                switch. Model download is approximately 4.9 GB; runtime needs
                additional RAM. Context is limited to 4,096 tokens.
              </p>
            </section>
          )}
          <section className="panel padded">
            <h2>Reminders</h2>
            <Button
              kind="secondary"
              onClick={() =>
                void save(
                  "/profile",
                  {
                    ...p,
                    snoozeUntil: new Date(Date.now() + 3600000).toISOString(),
                  },
                  "PUT",
                  "Reminders snoozed for one hour",
                )
              }
            >
              Snooze one hour
              <Clock size={15} />
            </Button>
            {d.notification.map((n: Data) => (
              <div className="record" key={n.id}>
                <p>{n.text}</p>
                <small>
                  {n.date} · {n.read ? "Read" : "Unread"}
                </small>
                {!n.read && (
                  <Button
                    kind="text"
                    onClick={() =>
                      void save("/notifications/" + n.id + "/read", {})
                    }
                  >
                    Dismiss
                  </Button>
                )}
              </div>
            ))}
          </section>
        </div>
      </div>
      <section className="panel padded">
        <h2>Background work</h2>
        <p className="fine">
          Persistent tasks catch up after downtime, with bounded retries.
          Expired work leases recover automatically. In-app reminders are
          available while HOMER is running; no iPhone push is configured.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>State</th>
                <th>Attempts</th>
                <th>Next run / error</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {d.tasks.map((t: Data) => (
                <tr key={t.id}>
                  <td>{t.kind}</td>
                  <td>
                    <Badge tone={t.state === "failed" ? "warm" : ""}>
                      {t.state}
                    </Badge>
                  </td>
                  <td>{t.attempts}</td>
                  <td>
                    {t.due_at}
                    <small>{t.last_error}</small>
                  </td>
                  <td>
                    {t.state === "failed" && (
                      <Button
                        kind="secondary"
                        onClick={() =>
                          void save(
                            "/tasks/" + t.id + "/retry",
                            {},
                            "POST",
                            "Retry queued",
                          )
                        }
                      >
                        Retry
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel padded">
        <h2>Data control & outbound connections</h2>
        <p>
          {cloudEnabled
            ? "Personal records live in your Supabase account. Relevant bounded context is sent through Vercel AI Gateway when generative conversation is available. Google receives OAuth and Gmail API requests only when connected; job sources receive discovery requests."
            : "Personal data lives in your private HOMER folder. Google receives OAuth and Gmail API requests when connected. Remotive receives discovery requests. Ollama receives bounded prompts on your computer."}{" "}
          Application links open only when you choose them.
        </p>
        <div className="button-row">
          <a className="button secondary" href="/api/export">
            <Download size={16} />
            Export records
          </a>
          <Button
            kind="secondary"
            onClick={() =>
              void save("/profile", { ...p, paused: !p.paused }, "PUT")
            }
          >
            {p.paused ? <Play size={16} /> : <Pause size={16} />}{" "}
            {p.paused ? "Resume background work" : "Pause all"}
          </Button>
          <Button
            kind="danger"
            onClick={() =>
              setModal({
                title: "Delete all local data",
                body: (
                  <Form
                    label="Delete all local data"
                    onSubmit={(v) =>
                      void save(
                        "/delete-all",
                        v,
                        "POST",
                        "Local data deleted; background work is paused",
                      )
                    }
                  >
                    <p>
                      This removes local records, uploads, credentials and task
                      history. Backups and exports remain separate. Revoke
                      Google access separately before deleting.
                    </p>
                    <Text
                      name="confirm"
                      label="Type DELETE MY LOCAL DATA"
                      required
                    />
                  </Form>
                ),
              })
            }
          >
            Delete all local data
          </Button>
        </div>
        <p className="fine">
          Exports are unencrypted. Use the encrypted backup CLI described in
          README. Keep the credential encryption key separate from backups.
        </p>
        <details>
          <summary>Recent audit trail</summary>
          {d.audit.map((a: Data) => (
            <p className="fine" key={a.id}>
              {a.created_at} · {a.action} · {a.result}
            </p>
          ))}
        </details>
      </section>
      <EmailList
        emails={d.email.filter(
          (e: Data) =>
            e.category === "Other review" ||
            e.category === "Transaction alerts",
        )}
        packets={d.packet}
        onReview={(id, packetId) =>
          void save(
            "/emails/" + id,
            { reviewed: true, ...(packetId ? { packetId } : {}) },
            "PUT",
          )
        }
      />
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
      <AuthGate>
        <App />
      </AuthGate>
  </React.StrictMode>,
);
