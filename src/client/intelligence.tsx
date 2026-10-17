import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Search,
  Radio,
  Globe,
  CheckCircle2,
  ScanLine,
  Sparkles,
  ShieldCheck,
  ExternalLink,
  Plus,
  FileCheck,
  LoaderCircle,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";
import { api } from "./api";
type Data = Record<string, any>;
export function Core({
  thinking = false,
  small = false,
}: {
  thinking?: boolean;
  small?: boolean;
}) {
  return (
    <div
      className={`homer-core ${thinking ? "thinking" : ""} ${small ? "compact" : ""}`}
      aria-hidden="true"
    >
      <div className="core-orbit outer" />
      <div className="core-orbit middle" />
      <div className="core-orbit inner" />
      <div className="core-lens">
        <span>H</span>
      </div>
      <i />
      <i />
      <i />
      <div className="core-axis horizontal" />
      <div className="core-axis vertical" />
    </div>
  );
}
export function CommandDeck({
  data: d,
  onSend,
  onNavigate,
  busy,
}: {
  data: Data;
  onSend: (text: string) => void;
  onNavigate: (page: string) => void;
  busy: boolean;
}) {
  const [text, setText] = useState("");
  const matches = d.job.filter((j: Data) => j.fit.roleRelevant);
  return (
    <section className="command-deck">
      <div className="command-grid-bg" />
      <div className="command-status">
        <span className="live-dot" /> LOCAL WORKSPACE ONLINE
        <span>LOCAL / PRIVATE</span>
      </div>
      <div className="command-body">
        <div className="command-copy">
          <p className="micro-label">DISHA’S PERSONAL ASSISTANT</p>
          <h2>
            Good to see you,
            <br />
            <em>Disha.</em>
          </h2>
          <p className="command-intro">Your next move, already in focus.</p>
          <div className="mission-brief">
            <span>01 / CAREER SIGNAL</span>
            <p>
              {d.careerEvidence?.hasResume
                ? `Your resume is connected. I’m looking for backend SDE-2 roles around ${d.careerEvidence.skills.slice(0, 4).join(", ")}.`
                : "Connect your resume and I’ll build your career radar from your real experience."}
            </p>
            <button
              onClick={() =>
                onNavigate(d.careerEvidence?.hasResume ? "Jobs" : "Memory")
              }
            >
              {d.careerEvidence?.hasResume
                ? `${matches.length} backend roles on your radar`
                : "Connect your resume"}
              <ArrowUpRight size={15} />
            </button>
          </div>
        </div>
        <div className="core-stage">
          <Core thinking={busy} />
          <span className="core-caption">H O M E R</span>
          <span className="core-subtitle">READY WHEN YOU ARE</span>
          <div className="orbit-callout left">
            <span className="live-dot" />
            MEMORY CONNECTED
            <small>
              {d.resume.length} resume ·{" "}
              {d.memory.filter((m: Data) => m.confirmed).length} confirmed facts
            </small>
          </div>
          <div className="orbit-callout right">
            <Radio size={14} /> OPPORTUNITY RADAR
            <small>
              {d.discovery?.providers.length || 0} configured sources
            </small>
          </div>
        </div>
      </div>
      <form
        className="command-input"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) {
            onSend(text);
            setText("");
          }
        }}
      >
        <Sparkles size={20} />
        <input
          aria-label="Ask HOMER"
          placeholder="HOMER, find my next backend opportunity…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button
          type="submit"
          disabled={busy || !text.trim()}
          aria-label="Send command"
        >
          <ArrowRight size={21} />
        </button>
      </form>
      <div className="command-shortcuts">
        {[
          ["Search all job sources", Search],
          ["What should I focus on today?", ScanLine],
          ["I’m home", Radio],
        ].map(([label, Icon]: any) => (
          <button key={label} disabled={busy} onClick={() => onSend(label)}>
            <Icon size={13} />
            {label}
            <ArrowUpRight size={12} />
          </button>
        ))}
      </div>
    </section>
  );
}
export function ResumeReview({
  resume,
  onDone,
}: {
  resume: Data;
  onDone: () => void;
}) {
  const [candidates, setCandidates] = useState<Data[]>([]),
    [selected, setSelected] = useState<string[]>([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [checked, setChecked] = useState(false);
  useEffect(() => {
    void api("/resume/" + resume.id + "/facts")
      .then((r) => {
        setCandidates(r.candidates);
        setSelected(r.candidates.map((c: Data) => c.id));
      })
      .catch((e) => setError(e.message));
  }, [resume.id]);
  return (
    <div className="resume-review">
      <div className="review-banner">
        <FileCheck size={22} />
        <div>
          <strong>{resume.name}</strong>
          <p>
            These statements come directly from your uploaded resume. Check
            dates, numbers and company associations; PDF columns can be
            extracted out of order.
          </p>
        </div>
      </div>
      {error && <div className="error">{error}</div>}
      <div className="review-select">
        <span>{selected.length} statements selected</span>
        <button
          className="button text"
          onClick={() =>
            setSelected(selected.length ? [] : candidates.map((c) => c.id))
          }
        >
          {selected.length ? "Deselect all" : "Select all"}
        </button>
      </div>
      <div className="fact-checklist">
        {candidates.map((c) => (
          <label key={c.id}>
            <input
              type="checkbox"
              checked={selected.includes(c.id)}
              onChange={(e) =>
                setSelected(
                  e.target.checked
                    ? [...selected, c.id]
                    : selected.filter((x) => x !== c.id),
                )
              }
            />
            <span>{c.text}</span>
          </label>
        ))}
      </div>
      <label className="toggle">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
        />
        I checked the selected statements and confirm they accurately reflect my
        resume.
      </label>
      <button
        className="button"
        disabled={!checked || !selected.length || busy}
        onClick={async () => {
          setBusy(true);
          try {
            await api("/resume/" + resume.id + "/confirm", { ids: selected });
            onDone();
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? (
          <LoaderCircle className="spin" size={16} />
        ) : (
          <ShieldCheck size={16} />
        )}
        Confirm selected facts & unlock drafting
      </button>
    </div>
  );
}
function CandidateCard({
  job: j,
  onPrepare,
  onDetails,
  onAnalyze,
  onDecision,
  busy,
}: {
  job: Data;
  onPrepare: (j: Data) => void;
  onDetails: (j: Data) => void;
  onAnalyze: (j: Data) => void;
  onDecision: (j: Data, decision: "New" | "Accepted" | "Rejected") => void;
  busy: boolean;
}) {
  return (
    <article className="candidate-card">
      <div className="candidate-company">
        <span>{j.company.slice(0, 2).toUpperCase()}</span>
        <div>
          <strong>{j.company}</strong>
          <small>{j.source}</small>
        </div>
        <span
          className={
            "signal-badge " + (j.fit.eligible ? "positive" : "caution")
          }
        >
          {j.decision === "Accepted" ? "ACCEPTED" : j.decision === "Rejected" ? "REJECTED" : j.fit.eligible ? "MATCH" : "REVIEW"}
        </span>
      </div>
      <h2>{j.title}</h2>
      <div className="candidate-meta">
        <span>
          <Globe size={12} />
          {j.location}
        </span>
        <span>{j.employment}</span>
        <span>{j.fit.level}</span>
      </div>
      <p className="candidate-dates">
        Posted: {j.postingDate?.slice(0, 10) || "Not supplied by source"} ·
        Checked: {j.lastChecked?.slice(0, 10) || "Unknown"}
      </p>
      <div className="candidate-salary">{j.salary}</div>
      <div className="skill-chips">
        {j.fit.matched.slice(0, 6).map((skill: string) => (
          <span key={skill}>
            <CheckCircle2 size={11} />
            {skill}
          </span>
        ))}
        {!j.fit.matched.length && (
          <span className="unknown">Stack needs a closer look</span>
        )}
      </div>
      <div className="candidate-evidence">
        <strong>
          {j.fit.locationEligible
            ? "Location evidence found"
            : "Location needs confirmation"}
        </strong>
        <p>{j.fit.evidence}</p>
        {j.fit.reasons
          .filter((r: string) => !/Backend engineering role/.test(r))
          .slice(0, 2)
          .map((r: string) => (
            <p className="caution-text" key={r}>
              {r}
            </p>
          ))}
      </div>
      {j.aiBrief && (
        <details className="ai-brief">
          <summary>
            <Sparkles size={14} />
            HOMER’s role brief
            <ChevronDown size={14} />
          </summary>
          <div className="prose-output">{j.aiBrief}</div>
          <small>
            {j.aiBriefSource || "Evidence check"} · review before applying
          </small>
        </details>
      )}
      <div className="candidate-actions">
        <button className="button" disabled={busy || j.decision === "Rejected"} onClick={() => onPrepare(j)}>
          Prepare packet
          <ArrowRight size={14} />
        </button>
        <button
          className="button secondary"
          disabled={busy}
          onClick={() => onAnalyze(j)}
        >
          <Sparkles size={14} />
          {j.aiBrief ? "Refresh insight" : "Analyze fit"}
        </button>
        {j.decision !== "Accepted" && (
          <button className="button secondary" disabled={busy} onClick={() => onDecision(j, "Accepted")}>Accept</button>
        )}
        {j.decision !== "Rejected" && (
          <button className="button secondary" disabled={busy} onClick={() => onDecision(j, "Rejected")}>Reject</button>
        )}
        {j.decision && j.decision !== "New" && (
          <button className="button secondary" disabled={busy} onClick={() => onDecision(j, "New")}>Move to New</button>
        )}
        <button
          className="icon-button"
          onClick={() => onDetails(j)}
          aria-label={"Review " + j.company + " job details"}
        >
          <SlidersHorizontal size={17} />
        </button>
      </div>
      <a className="source-link" href={j.url} target="_blank" rel="noreferrer">
        Original listing · {j.source}
        <ExternalLink size={12} />
      </a>
    </article>
  );
}
export function JobRadar({
  data: d,
  onPrepare,
  onDetails,
  onAnalyze,
  onDecision,
  onScan,
  onAdd,
  busy,
  onRefresh,
}: {
  data: Data;
  onPrepare: (j: Data) => void;
  onDetails: (j: Data) => void;
  onAnalyze: (j: Data) => void;
  onDecision: (j: Data, decision: "New" | "Accepted" | "Rejected") => void;
  onScan: () => void;
  onAdd: () => void;
  busy: boolean;
  onRefresh: () => void;
}) {
  const [tab, setTab] = useState("matches"),
    [query, setQuery] = useState(""),
    [source, setSource] = useState("All sources"),
    [sort, setSort] = useState("fit"),
    [company, setCompany] = useState(""),
    [slug, setSlug] = useState(""),
    [provider, setProvider] = useState("Greenhouse"),
    [error, setError] = useState("");
  const relevant = d.job.filter((j: Data) => j.fit.roleRelevant);
  const excluded = d.job.filter((j: Data) => !j.fit.roleRelevant);
  const scanning = d.tasks.some(
    (t: Data) =>
      t.kind === "discovery" && ["pending", "running"].includes(t.state),
  );
  const providers = d.discovery?.providers || [];
  const jobs = relevant.filter(
    (j: Data) =>
      (tab === "matches" ? !j.decision || j.decision === "New" : tab === "accepted" ? j.decision === "Accepted" : tab === "rejected" ? j.decision === "Rejected" : true) &&
      (source === "All sources" || j.source === source) &&
      [j.title, j.company, ...j.fit.matched]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  if (sort === "recent")
    jobs.sort((a: Data, b: Data) =>
      (b.postingDate || "").localeCompare(a.postingDate || ""),
    );
  return (
    <>
      <div className="radar-toolbar">
        <div className="radar-focus">
          <span className="live-dot" />
          <div>
            <strong>BACKEND / SDE-2</strong>
            <small>India · worldwide remote · explicit sponsorship</small>
          </div>
        </div>
        <button
          className="button scan-button"
          disabled={busy || scanning}
          onClick={onScan}
        >
          {scanning ? (
            <LoaderCircle className="spin" size={16} />
          ) : (
            <ScanLine size={16} />
          )}{" "}
          {scanning ? "Scanning sources…" : "Search all sources"}
        </button>
      </div>
      <div className="radar-metrics">
        <div>
          <strong>{relevant.length}</strong>
          <span>Backend opportunities</span>
        </div>
        <div>
          <strong>{relevant.filter((j: Data) => j.fit.eligible).length}</strong>
          <span>Role + eligibility match</span>
        </div>
        <div>
          <strong>
            {providers.filter((p: Data) => p.state === "checked").length}
            <small>/{providers.length}</small>
          </strong>
          <span>Public sources checked</span>
        </div>
        <div>
          <strong>{excluded.length}</strong>
          <span>Unrelated roles filtered</span>
        </div>
      </div>
      <div className="radar-tabs">
        {[
          ["matches", `New (${relevant.filter((j: Data) => !j.decision || j.decision === "New").length})`],
          ["accepted", "Accepted"],
          ["rejected", "Rejected"],
          ["sources", "Connected radar"],
          ["excluded", "Excluded roles"],
        ].map(([id, label]) => (
          <button
            key={id}
            className={tab === id ? "selected" : ""}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="recency-control">
        Order jobs
        <select
          aria-label="Order jobs"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="fit">Profile fit</option>
          <option value="recent">Newest posting date</option>
        </select>
      </label>
      {["matches", "accepted", "rejected"].includes(tab) && (
        <>
          <div className="radar-search">
            <Search size={17} />
            <input
              aria-label="Filter backend jobs"
              placeholder="Search your matches by company, role or stack"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              aria-label="Filter job source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            >
              {[
                "All sources",
                ...new Set<string>(relevant.map((j: Data) => j.source)),
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </div>
          {d.careerEvidence?.needsConfirmation && (
            <div className="inline-insight">
              <Sparkles size={17} />
              <span>
                Your resume informs matching. Confirm its extracted facts when
                preparing your first packet.
              </span>
            </div>
          )}
          {jobs.length ? (
            <div className="candidate-grid">
              {jobs.map((j: Data) => (
                <CandidateCard
                  key={j.id}
                  job={j}
                  onPrepare={onPrepare}
                  onDetails={onDetails}
                  onAnalyze={onAnalyze}
                  onDecision={onDecision}
                  busy={busy}
                />
              ))}
            </div>
          ) : (
            <div className="radar-empty">
              <Core small />
              <h2>
                {scanning
                  ? "Checking the next signal."
                  : "A focused search starts here."}
              </h2>
              <p>
                {query
                  ? "No backend matches for that filter."
                  : "I’ve filtered out unrelated roles. Search the public feeds and company boards, or add a listing from a portal."}
              </p>
              <button className="button secondary" onClick={onAdd}>
                <Plus size={16} />
                Add a backend opportunity
              </button>
            </div>
          )}
        </>
      )}
      {tab === "sources" && (
        <div className="source-layout">
          <section className="panel padded">
            <h2>Public feeds & company career boards</h2>
            <p className="muted">
              Automatic discovery runs once each day while the local app is running. A configured cloud deployment uses a daily scheduled scan. New roles are saved for your review; nothing is applied to automatically. Each source reports failures and cached results here.
            </p>
            {providers.map((p: Data) => (
              <div className="source-status-row" key={p.name}>
                <span className={"source-light " + p.state} />
                <div>
                  <strong>{p.name}</strong>
                  <small>
                    {p.error ||
                      (p.lastChecked
                        ? `${p.added || 0} new roles · ${p.filtered || 0} outside target · checked ${new Date(p.lastChecked).toLocaleString()}`
                        : "Ready for the next scan")}
                  </small>
                </div>
                <span>{p.state}</span>
              </div>
            ))}
            <h3>Add a company board</h3>
            <p className="fine">
              For a public Greenhouse, Lever or Ashby career board, use its
              board name from the official URL. This adds a read-only source.
            </p>
            {error && <div className="error">{error}</div>}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await api(
                    "/jobs/boards",
                    {
                      boards: [
                        ...(d.discovery?.boards || []),
                        { provider, company, slug },
                      ],
                    },
                    "PUT",
                  );
                  setCompany("");
                  setSlug("");
                  onRefresh();
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
            >
              <div className="form-grid">
                <label className="field">
                  <span>Provider</span>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                  >
                    {["Greenhouse", "Lever", "Ashby"].map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Company</span>
                  <input
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                  />
                </label>
              </div>
              <label className="field">
                <span>Board name, e.g. postman</span>
                <input
                  required
                  pattern="[a-zA-Z0-9_-]+"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                />
              </label>
              <button className="button secondary" type="submit">
                <Plus size={14} />
                Add source
              </button>
            </form>
          </section>
          <section className="panel padded">
            <h2>Explore the wider market</h2>
            <p className="muted">
              These portals use your own search session or email alerts. HOMER
              does not claim to crawl them.
            </p>
            {(d.discovery?.portals || []).map((p: Data) => (
              <a
                className="portal-row"
                key={p.name}
                href={p.url}
                target="_blank"
                rel="noreferrer"
              >
                <Globe size={17} />
                <div>
                  <strong>{p.name}</strong>
                  <small>{p.mode}</small>
                </div>
                <ArrowUpRight size={17} />
              </a>
            ))}
            <button className="button secondary" onClick={onAdd}>
              Bring a listing into HOMER
              <Plus size={15} />
            </button>
            <p className="fine">
              LinkedIn, Naukri, foundit, Upwork and other restricted portals
              remain manual/alert sources until a permitted API is available. No
              CAPTCHA bypass or credits are used.
            </p>
          </section>
        </div>
      )}
      {tab === "excluded" && (
        <section className="panel padded">
          <h2>Filtered from your recommendations</h2>
          <p className="muted">
            Saved records are preserved for inspection. Location alone is never
            enough to recommend a role.
          </p>
          {excluded.map((j: Data) => (
            <div className="excluded-row" key={j.id}>
              <div>
                <strong>{j.title}</strong>
                <small>
                  {j.company} · {j.fit.reasons[0]}
                </small>
              </div>
              <button className="button text" onClick={() => onDetails(j)}>
                Inspect
              </button>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
export function ToolResult({
  message: m,
  jobs,
  onPrepare,
  onNavigate,
}: {
  message: Data;
  jobs: Data[];
  onPrepare: (j: Data) => void;
  onNavigate: (page: string) => void;
}) {
  let result: any;
  try {
    result = typeof m.result === "string" ? JSON.parse(m.result) : m.result;
  } catch {
    if (m.tool !== "jobs.find") return null;
    result = jobs;
  }
  if (m.tool === "jobs.find") {
    const cards = (Array.isArray(result) ? result : result?.jobs || [])
      .map((j: Data) => jobs.find((x) => x.id === j.id) || j)
      .filter((j: Data) => j.fit?.roleRelevant)
      .slice(0, 4);
    return (
      <div className="chat-job-results">
        {cards.map((j: Data) => (
          <div className="chat-job-card" key={j.id}>
            <div>
              <small>
                {j.company} · {j.source}
              </small>
              <h3>{j.title}</h3>
              <p>
                {j.location} · {j.fit.level}
              </p>
              <div className="skill-chips">
                {j.fit.matched.slice(0, 4).map((x: string) => (
                  <span key={x}>{x}</span>
                ))}
              </div>
            </div>
            <button className="button secondary" onClick={() => onPrepare(j)}>
              Prepare
              <ArrowRight size={13} />
            </button>
          </div>
        ))}
        <button className="button text" onClick={() => onNavigate("Jobs")}>
          Open your opportunity radar
          <ArrowUpRight size={14} />
        </button>
      </div>
    );
  }
  if (m.tool === "daily.summary")
    return (
      <div className="button-row">
        {["Jobs", "Applications", "Learning", "Money"].map((p) => (
          <button
            className="button secondary"
            key={p}
            onClick={() => onNavigate(p)}
          >
            {p}
          </button>
        ))}
      </div>
    );
  if (m.tool === "money.summary" && result)
    return (
      <div className="chat-result-panel">
        <small>FROM YOUR REVIEWED LEDGER</small>
        <div className="result-amounts">
          {Object.entries(result.totals || {}).map(([c, v]) => (
            <strong key={c}>
              {c} {String(v)}
            </strong>
          ))}
        </div>
        <p>
          {result.from} — {result.to} · {result.count} records
        </p>
        <button className="button text" onClick={() => onNavigate("Money")}>
          Explore spending
          <ArrowUpRight size={14} />
        </button>
      </div>
    );
  if (m.tool === "wellness.groceries" && result) {
    const items = [...(result.items || []), ...(result.manual || [])].slice(
      0,
      12,
    );
    return (
      <div className="chat-result-panel">
        <small>PANTRY-AWARE SHOPPING LIST</small>
        {items.length ? (
          <div className="skill-chips">
            {items.map((item: Data) => (
              <span key={`${item.name}-${item.unit}`}>
                {item.name}
                {item.quantity
                  ? ` · ${item.quantity} ${item.unit}`
                  : " · check stock"}
              </span>
            ))}
          </div>
        ) : (
          <p>No additional groceries are currently needed.</p>
        )}
      </div>
    );
  }
  if (
    ["wellness.weight", "wellness.pantry", "wellness.purchase"].includes(
      m.tool,
    )
  )
    return (
      <div className="action-receipt">
        <CheckCircle2 size={14} />
        {m.text}
      </div>
    );
  if (m.tool === "applications.pending" || m.tool === "career.prepare")
    return (
      <div className="chat-result-panel">
        <FileCheck size={18} />
        <p>
          {m.tool === "career.prepare"
            ? "Your packet is saved and ready to review."
            : `${Array.isArray(result) ? result.length : 0} application packets need attention.`}
        </p>
        <button
          className="button secondary"
          onClick={() => onNavigate("Applications")}
        >
          Open applications
          <ArrowRight size={14} />
        </button>
      </div>
    );
  if (m.tool === "jobs.discover")
    return (
      <div className="chat-result-panel">
        <Radio size={18} />
        <p>
          Search queued across public feeds and company boards. Track each
          source on your radar.
        </p>
        <button className="button secondary" onClick={() => onNavigate("Jobs")}>
          View scan progress
          <ArrowRight size={14} />
        </button>
      </div>
    );
  return m.tool ? (
    <div className="action-receipt">
      <CheckCircle2 size={14} />
      {m.tool === "learning.move"
        ? `Study session moved to ${result?.date || "the selected date"}.`
        : "Local action completed."}
    </div>
  ) : null;
}
export function Proposal({ proposal: p }: { proposal: Data }) {
  const labels: Data = {
    "career.prepare": "Prepare a resume packet",
    "learning.move": "Reschedule your study session",
    "memory.forget": "Forget a memory",
  };
  return (
    <div className="proposal-review">
      <Sparkles size={16} />
      <div>
        <strong>{labels[p.name] || "Review a proposed local change"}</strong>
        {p.args.date && <p>Move to {p.args.date}</p>}
        {p.args.topic && <p>Topic: {p.args.topic}</p>}
        <small>This changes local records only.</small>
      </div>
    </div>
  );
}
