import React, { useEffect, useRef, useState } from "react";
import { Search, ArrowUpRight, X, Command, ArrowRight } from "lucide-react";

type Row = Record<string, any>;
const spaces = [
  { name: "Today", detail: "Your home & daily companion", group: "Home" },
  {
    name: "Chat",
    detail: "Talk something through with HOMER",
    group: "Everyday",
  },
  {
    name: "Wellness",
    detail: "75 Hard, movement, progress & your routine",
    group: "Everyday",
  },
  {
    name: "Spirituality",
    detail: "Bhagavad Gita, prayer & quiet reflection",
    group: "Everyday",
  },
  {
    name: "Journal",
    detail: "A quiet place for your thoughts",
    group: "Everyday",
  },
  {
    name: "Money",
    detail: "Spending, budgets & your ledger",
    group: "Everyday",
  },
  { name: "Jobs", detail: "Discover your next opportunity", group: "Growth" },
  {
    name: "Applications",
    detail: "Prepare, review & track applications",
    group: "Growth",
  },
  {
    name: "Learning",
    detail: "Build confidence with focused practice",
    group: "Growth",
  },
  {
    name: "Memory",
    detail: "Your profile, resume & saved memories",
    group: "Personal",
  },
  {
    name: "Settings",
    detail: "Preferences, connections & data controls",
    group: "Personal",
  },
];
export function SpaceFinder({
  onNavigate,
}: {
  onNavigate: (page: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState("");
  const open = () => {
    setQuery("");
    dialog.current?.showModal();
  };
  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);
  const results = spaces.filter((space) =>
    `${space.name} ${space.detail} ${space.group}`
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  return (
    <>
      <button
        ref={trigger}
        aria-label="Find your space"
        className="studio-find"
        onClick={open}
      >
        <Search size={16} />
        <span>Find your space</span>
        <kbd>
          <Command size={11} /> K
        </kbd>
      </button>
      <dialog
        ref={dialog}
        className="studio-finder"
        aria-label="Find your space"
        onClose={() => trigger.current?.focus()}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="studio-finder-content">
          <div className="studio-finder-input">
            <Search size={20} />
            <input
              autoFocus
              aria-label="Search spaces"
              placeholder="Where would you like to go?"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  dialog.current
                    ?.querySelector<HTMLButtonElement>(".studio-find-result")
                    ?.focus();
                }
              }}
            />
            <button
              aria-label="Close search"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} />
            </button>
          </div>
          <p className="studio-finder-label">YOUR SPACES</p>
          <div className="studio-find-results">
            {results.map((space) => (
              <button
                className="studio-find-result"
                key={space.name}
                onClick={() => {
                  dialog.current?.close();
                  onNavigate(space.name);
                }}
              >
                <span>
                  <strong>{space.name}</strong>
                  <small>{space.detail}</small>
                </span>
                <ArrowUpRight size={18} />
              </button>
            ))}
            {!results.length && (
              <p className="studio-no-results">
                No matching space. Try “wellness”, “jobs”, or “settings”.
              </p>
            )}
          </div>
          <div className="studio-finder-foot">
            Tab to explore · Enter to open · Esc to close
          </div>
        </div>
      </dialog>
    </>
  );
}

export function StudioOverview({
  page,
  data,
  onNavigate,
}: {
  page: string;
  data: Row;
  onNavigate: (page: string) => void;
}) {
  const count = (key: string, predicate?: (row: Row) => boolean) =>
    (data[key] || []).filter(predicate || (() => true)).length;
  const content: Record<
    string,
    {
      note: string;
      metrics: [number | string, string][];
      next: string;
      route: string;
    }
  > = {
    Jobs: {
      note: "Your next chapter starts here.",
      metrics: [
        [count("job", (j) => j.fit?.roleRelevant), "relevant saved roles"],
        [count("resume"), "uploaded resumes"],
      ],
      next: "Review your applications",
      route: "Applications",
    },
    Applications: {
      note: "Make every application count.",
      metrics: [
        [
          count("packet", (p) =>
            ["Draft ready", "Awaiting approval", "Needs input"].includes(
              p.state,
            ),
          ),
          "ready for attention",
        ],
        [count("packet", (p) => p.state === "Submitted"), "marked submitted"],
      ],
      next: "Explore opportunities",
      route: "Jobs",
    },
    Money: {
      note: "A little clarity goes a long way.",
      metrics: [
        [count("transaction", (t) => !t.reviewed), "to review"],
        [count("transaction"), "recorded transactions"],
      ],
      next: "Talk through your spending",
      route: "Chat",
    },
    Learning: {
      note: "Small sessions. Lasting confidence.",
      metrics: [
        [
          count("study", (t) => t.date === data.date && t.state === "planned"),
          "planned for today",
        ],
        [count("attempt"), "completed attempts"],
      ],
      next: "Explore your next role",
      route: "Jobs",
    },
    Journal: {
      note: "There’s room for all of it here.",
      metrics: [
        [count("journal"), "saved reflections"],
        [count("journal", (j) => j.date === data.date), "written today"],
      ],
      next: "Prefer to talk it through?",
      route: "Chat",
    },
    Memory: {
      note: "A companion that knows your world.",
      metrics: [
        [count("memory", (m) => m.confirmed), "confirmed memories"],
        [count("memory", (m) => !m.confirmed), "awaiting your review"],
      ],
      next: "Your preferences",
      route: "Settings",
    },
    Settings: {
      note: "Make HOMER feel like you.",
      metrics: [
        [data.gmailStatus?.connected ? "Connected" : "Not connected", "Gmail"],
        [data.profile.paused ? "Paused" : "Active", "background work"],
      ],
      next: "Manage your memories",
      route: "Memory",
    },
  };
  const current = content[page];
  if (!current || page === "Jobs") return null;
  return (
    <section className="studio-overview" aria-label={`${page} at a glance`}>
      <div className="studio-overview-note">
        <span className="studio-spark" aria-hidden="true">
          ✳
        </span>
        <p>{current.note}</p>
      </div>
      <div className="studio-metrics">
        {current.metrics.map(([value, label]) => (
          <div key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <button onClick={() => onNavigate(current.route)}>
        {current.next}
        <ArrowUpRight size={17} />
      </button>
    </section>
  );
}

export function SectionIndex({ page }: { page: string }) {
  const [sections, setSections] = useState<
    { label: string; element: HTMLElement }[]
  >([]);
  useEffect(() => {
    const main = document.querySelector(".studio-shell main");
    if (!main || !["Money", "Learning", "Memory", "Settings"].includes(page)) {
      setSections([]);
      return;
    }
    const refresh = () => {
      const headings = Array.from(main.querySelectorAll<HTMLElement>("h2"))
        .filter(
          (el) =>
            !el.closest(
              ".page-heading, .studio-overview, .empty, .design-gallery",
            ) && el.getClientRects().length > 0,
        )
        .slice(0, 9);
      setSections((previous) =>
        previous.length === headings.length &&
        previous.every(
          (item, index) =>
            item.element === headings[index] &&
            item.label === headings[index].textContent?.trim(),
        )
          ? previous
          : headings.map((element) => ({
              label: element.textContent?.trim() || "Section",
              element,
            })),
      );
    };
    refresh();
    const observer = new MutationObserver(refresh);
    observer.observe(main, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [page]);
  if (sections.length < 3) return null;
  return (
    <nav className="studio-section-index" aria-label="On this page">
      <span>Jump to</span>
      {sections.map(({ label, element }, index) => (
        <button
          key={`${index}-${label}`}
          onClick={() => {
            element.scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
              block: "start",
            });
            element.tabIndex = -1;
            element.focus({ preventScroll: true });
          }}
        >
          {label}
          <ArrowRight size={12} />
        </button>
      ))}
    </nav>
  );
}

export function RecordSearch({
  label,
  value,
  onChange,
  count,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  count: number;
}) {
  return (
    <div className="studio-record-tools">
      <label>
        <Search size={17} />
        <input
          aria-label={label}
          placeholder={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        {value && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onChange("")}
          >
            <X size={16} />
          </button>
        )}
      </label>
      <span aria-live="polite">
        {count} {count === 1 ? "record" : "records"}
      </span>
    </div>
  );
}
