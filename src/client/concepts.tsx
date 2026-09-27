import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Sparkles,
  Sun,
  Wallet,
  Briefcase,
  NotebookPen,
} from "lucide-react";
import "./concepts.css";

const concepts = [
  {
    id: "aurora",
    name: "Aurora",
    note: "Quiet. Luminous. Personal.",
    description:
      "The atmosphere of your home page, with one clear focus and a soft glow.",
  },
  {
    id: "sunday",
    name: "Sunday",
    note: "A little room to breathe.",
    description:
      "Warm paper, generous serif type, and the rhythm of a personal magazine.",
  },
  {
    id: "forma",
    name: "Forma",
    note: "Less noise. More character.",
    description:
      "Oversized typography, sharp divisions, and a bold apricot accent.",
  },
  {
    id: "tide",
    name: "Tide",
    note: "Everything feels lighter.",
    description:
      "An airy workspace with a slim navigation rail and soft blue surfaces.",
  },
] as const;
const sections = ["Wellness", "Money", "Jobs", "Journal"] as const;
type Section = (typeof sections)[number];
const icons = [Sun, Wallet, Briefcase, NotebookPen];
const content: Record<
  Section,
  {
    kicker: string;
    title: string;
    emphasis: string;
    subtitle: string;
    metric: string;
    unit: string;
    caption: string;
    action: string;
    items: [string, string, string][];
  }
> = {
  Wellness: {
    kicker: "A LITTLE CARE, EVERY DAY",
    title: "Find your",
    emphasis: "own rhythm.",
    subtitle:
      "A nourishing meal. A little movement. Time for yourself. Start with one good thing.",
    metric: "03",
    unit: "small intentions",
    caption: "A day that feels like you",
    action: "Explore your day",
    items: [
      ["01", "Nourish", "A simple lunch, made slowly"],
      ["02", "Move", "Twenty minutes in the fresh air"],
      ["03", "Unwind", "A quiet moment before bed"],
    ],
  },
  Money: {
    kicker: "MAKE ROOM FOR WHAT MATTERS",
    title: "A clearer",
    emphasis: "kind of money.",
    subtitle:
      "See where your money goes, give your plans some space, and take the next small step.",
    metric: "₹24,800",
    unit: "left this month",
    caption: "Your month, at a glance",
    action: "Explore your spending",
    items: [
      ["01", "Everyday", "₹8,400 · food, travel & little things"],
      ["02", "For later", "₹12,000 · set aside for your plans"],
      ["03", "To review", "Three transactions to look over"],
    ],
  },
  Jobs: {
    kicker: "YOUR NEXT CHAPTER",
    title: "Good work.",
    emphasis: "Your way.",
    subtitle:
      "A considered shortlist, space to explore each role, and a clear next step when you’re ready.",
    metric: "06",
    unit: "saved opportunities",
    caption: "Possibilities worth exploring",
    action: "Explore your shortlist",
    items: [
      ["01", "Backend Engineer", "Example company · remote in India"],
      ["02", "Platform Engineer", "Example company · Bengaluru"],
      ["03", "Software Engineer II", "Example company · hybrid"],
    ],
  },
  Journal: {
    kicker: "A SPACE THAT IS ONLY YOURS",
    title: "Let your",
    emphasis: "thoughts land.",
    subtitle:
      "The ordinary moments are worth keeping, too. Start anywhere. There is no right way to write.",
    metric: "12",
    unit: "moments kept",
    caption: "Little pieces of your life",
    action: "Open a blank page",
    items: [
      ["24", "A slower morning", "September · finding a little stillness"],
      ["22", "Something to remember", "September · a conversation that stayed"],
      ["19", "Starting again", "September · one small step forward"],
    ],
  },
};
export function ConceptGallery() {
  const [design, setDesign] = useState(0);
  const [section, setSection] = useState<Section>("Wellness");
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState<string>(() => {
    try {
      return localStorage.getItem("homer-concept-favourite") || "";
    } catch {
      return "";
    }
  });
  const concept = concepts[design],
    c = content[section];
  function choose() {
    const value = concept.name;
    setSaved(value);
    try {
      localStorage.setItem("homer-concept-favourite", value);
      setNote(`${value} saved as your favourite direction.`);
    } catch {
      setNote(`${value} selected for this session.`);
    }
  }
  const navigation = (
    <nav className="nc-page-nav" aria-label="Concept page">
      {sections.map((name, i) => {
        const Icon = icons[i];
        return (
          <button
            key={name}
            onClick={() => {
              setSection(name);
              setExpanded(false);
            }}
            aria-pressed={section === name}
          >
            <Icon size={17} />
            <span>{name}</span>
          </button>
        );
      })}
    </nav>
  );
  const list = (
    <div className="nc-list">
      {c.items.map(([number, title, detail]) => (
        <div className="nc-item" key={title}>
          <span>{number}</span>
          <div>
            <h3>{title}</h3>
            <p>{detail}</p>
          </div>
          <ArrowUpRight size={19} />
        </div>
      ))}
    </div>
  );
  return (
    <main className="new-concepts">
      <header className="nc-top">
        <a href="#Today">
          <ArrowLeft size={15} /> Back to Homer
        </a>
        <span>HOMER / DESIGN EXPLORATIONS</span>
        <a href="#TemplateArchive">
          Earlier collection <ArrowUpRight size={15} />
        </a>
      </header>
      <div className="nc-intro">
        <div>
          <span className="nc-label">
            COLLECTION 02 · FOUR FRESH DIRECTIONS
          </span>
          <h1>A different feeling.</h1>
          <p>
            Your first page stays. Let’s find the right feeling for everything
            after it.
          </p>
        </div>
        <span className="nc-intro-note">
          Less dashboard.
          <br />
          More personal space.
        </span>
      </div>
      <div className="nc-options" role="group" aria-label="Design direction">
        {concepts.map((item, i) => (
          <button
            key={item.id}
            className={design === i ? "selected" : ""}
            aria-pressed={design === i}
            onClick={() => {
              setDesign(i);
              setNote("");
            }}
          >
            <span className={`nc-swatch ${item.id}`}>
              <i />
              <b />
              <em />
            </span>
            <span>
              <small>0{i + 1}</small>
              <strong>{item.name}</strong>
              <span>{item.note}</span>
            </span>
            {design === i && <Check size={17} />}
          </button>
        ))}
      </div>
      <div className="nc-preview-meta">
        <span>
          <b>{concept.name}</b> / {concept.description}
        </span>
        <small>INTERACTIVE CONCEPT · SAMPLE CONTENT</small>
      </div>
      <section
        className={`nc-preview nc-${concept.id}`}
        aria-label={`${concept.name} preview`}
      >
        <div className="nc-app-nav">
          <a href="#Today" className="nc-logo">
            <Sparkles size={20} />
            <strong>HOMER</strong>
          </a>
          {navigation}
          <span className="nc-avatar">D</span>
        </div>
        <div className="nc-canvas">
          <div className="nc-dateline">
            <span>YOUR {section.toUpperCase()} SPACE</span>
            <span>
              SEPTEMBER, AT YOUR PACE <Sun size={14} />
            </span>
          </div>
          <div className="nc-composition">
            <div className="nc-hero">
              <span className="nc-label">{c.kicker}</span>
              <h2>
                {c.title}
                <br />
                <em>{c.emphasis}</em>
              </h2>
              <p>{c.subtitle}</p>
              <button
                className="nc-action"
                aria-expanded={expanded}
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? "Back to overview" : c.action}
                <ArrowRight size={17} />
              </button>
            </div>
            <div className="nc-art" aria-hidden="true">
              <div className="nc-orbit" />
              <div className="nc-sphere" />
              <span>ONE THING AT A TIME</span>
            </div>
            <div className="nc-metric">
              <span>{c.caption}</span>
              <strong>{c.metric}</strong>
              <small>{c.unit}</small>
              <div className="nc-bars" aria-hidden="true">
                {[28, 50, 39, 72, 55, 83, 68, 92, 80].map((h, i) => (
                  <i key={i} style={{ height: h + "%" }} />
                ))}
              </div>
            </div>
            <div className="nc-agenda">
              <div className="nc-agenda-title">
                <span>
                  {section === "Journal"
                    ? "RECENT PAGES"
                    : "A FEW THINGS FOR YOU"}
                </span>
                <span>01 — 03</span>
              </div>
              {list}
            </div>
          </div>
          {expanded && (
            <section className="nc-detail" aria-label="Concept detail">
              <span className="nc-label">
                {section === "Journal"
                  ? "YOUR WRITING SPACE"
                  : "TAKE A CLOSER LOOK"}
              </span>
              <h3>
                {section === "Journal" ? "What’s on your mind?" : c.items[0][1]}
              </h3>
              {section === "Journal" ? (
                <textarea
                  aria-label="Try the journal design"
                  placeholder="Today, I’m thinking about…"
                />
              ) : (
                <p>
                  {section === "Wellness"
                    ? "Lunch · 12:30 pm. A warm bowl of dal, rice, and seasonal vegetables. Leave a little space to enjoy it."
                    : section === "Money"
                      ? "Food ₹4,200 · Transport ₹1,800 · Other ₹2,400. A simple breakdown, with room to look at the details."
                      : "Backend Engineer · Illustrative role. A focused reading space for responsibilities, requirements, and your notes."}
                </p>
              )}
              <small>Design preview only. Sample edits are not saved.</small>
            </section>
          )}
          <footer className="nc-app-footer">
            <span>✳ A little more space for you.</span>
            <span>HOMER, ALWAYS NEAR.</span>
          </footer>
        </div>
      </section>
      <footer className="nc-bottom">
        <div>
          <strong>{concept.name}</strong>
          <p>{concept.description}</p>
        </div>
        <button onClick={choose}>
          {saved === concept.name ? (
            <Check size={17} />
          ) : (
            <Sparkles size={17} />
          )}{" "}
          {saved === concept.name
            ? "Your favourite direction"
            : "Save as my favourite"}
        </button>
      </footer>
      <p className="nc-feedback" role="status">
        {note ||
          "Switch pages inside the preview to compare the same design across your daily life. Favourites stay in this browser."}
      </p>
    </main>
  );
}
