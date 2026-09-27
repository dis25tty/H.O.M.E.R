import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Search,
  Sparkles,
  X,
  LayoutGrid,
  Columns2,
} from "lucide-react";
import "./explorations.css";
import { RealPhoto, PhotoCredits, type PhotoName } from "./photo-library";
import "./photo-designs.css";

const worlds = [
  {
    id: "observatory",
    name: "Observatory",
    tag: "An evening in the woods",
    description:
      "Forest greens, warm photography, and a quiet place to make plans.",
    color: "#c5f38a",
  },
  {
    id: "scrapbook",
    name: "Scrapbook",
    tag: "Organised, with a little joy",
    description:
      "Real food, favourite corners, and little notes pinned to warm paper.",
    color: "#f9b6a0",
  },
  {
    id: "monograph",
    name: "Monograph",
    tag: "Your life, beautifully typeset",
    description:
      "A personal weekend magazine, with generous photographs and beautifully set type.",
    color: "#e9e4d8",
  },
  {
    id: "electric",
    name: "Electric",
    tag: "A little unapologetic",
    description:
      "Rich blue, sunny accents, and colourful photography full of everyday life.",
    color: "#dfff00",
  },
  {
    id: "sanctuary",
    name: "Sanctuary",
    tag: "One thing, completely",
    description:
      "A soft reading room with natural light, lavender tones, and space to slow down.",
    color: "#d5b7fa",
  },
] as const;
const pages = [
  "Wellness",
  "Progress",
  "Meals",
  "Recipes",
  "Groceries",
  "Pantry",
  "Timetable",
  "Food preferences",
  "Chat",
  "Money",
  "Jobs",
  "Applications",
  "Learning",
  "Journal",
  "Memory & profile",
  "Settings",
] as const;
type Page = (typeof pages)[number];
const recipePhotos: {
  name: string;
  photo: PhotoName;
  time: number;
  note: string;
}[] = [
  {
    name: "Masala dosa",
    photo: "dosa",
    time: 30,
    note: "Crisp edges, comforting centre",
  },
  {
    name: "Vegetable & tofu soup",
    photo: "soup",
    time: 25,
    note: "A warm bowl for a slow evening",
  },
  {
    name: "Chickpea curry & rice",
    photo: "rice",
    time: 35,
    note: "Something hearty for lunch",
  },
  {
    name: "Broccoli bowl",
    photo: "bowl",
    time: 20,
    note: "Colourful, fresh, and simple",
  },
];
const pagePhotos: Record<
  Page,
  { photo: PhotoName; aside: PhotoName; caption: string; note: string }
> = {
  Wellness: {
    photo: "forest",
    aside: "rice",
    caption: "Take the scenic route.",
    note: "Something nourishing for later.",
  },
  Progress: {
    photo: "forest",
    aside: "reading",
    caption: "There’s a whole life around the numbers.",
    note: "Rest belongs in the picture, too.",
  },
  Meals: {
    photo: "dosa",
    aside: "market",
    caption: "A taste of home, any day of the week.",
    note: "See what’s fresh this week.",
  },
  Recipes: {
    photo: "dosa",
    aside: "market",
    caption: "Good food starts with a little curiosity.",
    note: "Fresh finds for your next meal.",
  },
  Groceries: {
    photo: "market",
    aside: "rice",
    caption: "Bring home something good.",
    note: "Tonight’s dinner starts here.",
  },
  Pantry: {
    photo: "market",
    aside: "dosa",
    caption: "A kitchen full of possibilities.",
    note: "A favourite worth making again.",
  },
  Timetable: {
    photo: "journal",
    aside: "forest",
    caption: "Leave some of the day unwritten.",
    note: "A walk can be part of the plan.",
  },
  "Food preferences": {
    photo: "dosa",
    aside: "market",
    caption: "The flavours you always come back to.",
    note: "A little seasonal inspiration.",
  },
  Chat: {
    photo: "reading",
    aside: "journal",
    caption: "Pull up a chair. What’s on your mind?",
    note: "Somewhere for your next idea.",
  },
  Money: {
    photo: "market",
    aside: "reading",
    caption: "For the things that make life good.",
    note: "What are you making room for?",
  },
  Jobs: {
    photo: "journal",
    aside: "reading",
    caption: "Good work should fit your life.",
    note: "Your next chapter can start slowly.",
  },
  Applications: {
    photo: "journal",
    aside: "forest",
    caption: "One thoughtful step forward.",
    note: "Take a breath between drafts.",
  },
  Learning: {
    photo: "reading",
    aside: "journal",
    caption: "Find your corner. Follow your curiosity.",
    note: "A notebook for the things that click.",
  },
  Journal: {
    photo: "journal",
    aside: "forest",
    caption: "The ordinary days are worth keeping.",
    note: "A little stillness, just for you.",
  },
  "Memory & profile": {
    photo: "reading",
    aside: "journal",
    caption: "A collection of what matters to you.",
    note: "Your story is still being written.",
  },
  Settings: {
    photo: "reading",
    aside: "forest",
    caption: "Make this little space your own.",
    note: "A setup with room to breathe.",
  },
};
const info: Record<
  Page,
  {
    title: string;
    subtitle: string;
    metric: string;
    label: string;
    hint: string;
    action: string;
  }
> = {
  Wellness: {
    title: "A day on your terms.",
    subtitle: "A little movement, a nourishing meal, a moment to pause.",
    metric: "3 / 5",
    label: "daily intentions",
    hint: "You have room for a slower afternoon.",
    action: "Plan my afternoon",
  },
  Progress: {
    title: "Small steps count.",
    subtitle: "Look at the whole journey, one check-in at a time.",
    metric: "6",
    label: "check-ins this month",
    hint: "Your notes add context to the numbers.",
    action: "Add a check-in",
  },
  Meals: {
    title: "Something good is cooking.",
    subtitle: "A week of meals that makes room for your actual life.",
    metric: "12 / 21",
    label: "meals planned",
    hint: "Start with what is already in your kitchen.",
    action: "Plan a meal",
  },
  Recipes: {
    title: "The kitchen collection.",
    subtitle: "Old favourites, new rituals, and something worth trying.",
    metric: "24",
    label: "saved recipes",
    hint: "A few familiar ingredients can become something lovely.",
    action: "Save a recipe",
  },
  Groceries: {
    title: "A thoughtful little list.",
    subtitle: "Everything you need, grouped for an easier market trip.",
    metric: "8",
    label: "items to pick up",
    hint: "Check the pantry before heading out.",
    action: "Add an item",
  },
  Pantry: {
    title: "Good things in store.",
    subtitle: "Know what you have. Make something of it.",
    metric: "18",
    label: "ingredients in stock",
    hint: "Three staples could use a top-up.",
    action: "Add an ingredient",
  },
  Timetable: {
    title: "Make time for yourself.",
    subtitle: "A little structure, with room for life to happen.",
    metric: "2h",
    label: "unplanned breathing room",
    hint: "Your next focus session starts at 3:00.",
    action: "Add a time block",
  },
  "Food preferences": {
    title: "Your kind of kitchen.",
    subtitle: "The flavours, habits, and ingredients that feel like home.",
    metric: "04",
    label: "preferences collected",
    hint: "These preferences guide your meal ideas.",
    action: "Edit preferences",
  },
  Chat: {
    title: "Think out loud.",
    subtitle: "A conversation that leaves room for the next good idea.",
    metric: "01",
    label: "open conversation",
    hint: "Bring a question. We can start anywhere.",
    action: "Start a conversation",
  },
  Money: {
    title: "Know where you stand.",
    subtitle: "A clear picture of this month, and a little space for later.",
    metric: "₹15,200",
    label: "left in your sample budget",
    hint: "Three transactions are ready to review.",
    action: "Add a transaction",
  },
  Jobs: {
    title: "Find your next chapter.",
    subtitle: "A shortlist with substance. Give the right role a closer look.",
    metric: "06",
    label: "saved opportunities",
    hint: "Eligibility needs evidence, even for remote roles.",
    action: "Add an opportunity",
  },
  Applications: {
    title: "Good work, in progress.",
    subtitle:
      "From an interesting role to an application you feel ready to send.",
    metric: "03",
    label: "applications in progress",
    hint: "Your next step: review the draft for Example Studio.",
    action: "Open a draft",
  },
  Learning: {
    title: "Stay curious.",
    subtitle: "A clear next lesson and a little time to understand it.",
    metric: "4h 20m",
    label: "studied this week",
    hint: "A short revision is waiting when you are ready.",
    action: "Start a focus session",
  },
  Journal: {
    title: "Keep a little of today.",
    subtitle: "A blank page. No performance. Just what is on your mind.",
    metric: "12",
    label: "entries this month",
    hint: "What is one thing you want to remember?",
    action: "Write an entry",
  },
  "Memory & profile": {
    title: "The things that make you.",
    subtitle: "Your story, your preferences, and the facts you choose to keep.",
    metric: "18",
    label: "confirmed memories",
    hint: "You decide what Homer remembers.",
    action: "Add a memory",
  },
  Settings: {
    title: "Make yourself at home.",
    subtitle: "Your connections, preferences, and everyday controls.",
    metric: "02",
    label: "connections configured",
    hint: "Review your choices whenever life changes.",
    action: "Review preferences",
  },
};
const rows: Partial<Record<Page, string[][]>> = {
  Groceries: [
    ["Produce", "Tomatoes", "500 g"],
    ["Produce", "Spinach", "1 bunch"],
    ["Staples", "Toor dal", "1 kg"],
    ["Dairy", "Curd", "500 ml"],
    ["Spices", "Cumin", "100 g"],
  ],
  Pantry: [
    ["Rice", "Staples", "2.5 kg · In stock"],
    ["Toor dal", "Pulses", "250 g · Running low"],
    ["Coconut", "Fresh", "2 · In stock"],
    ["Cumin", "Spices", "40 g · Running low"],
    ["Olive oil", "Oils", "500 ml · In stock"],
  ],
  Money: [
    ["Fresh market", "Today · Groceries", "− ₹480"],
    ["Coffee & company", "Today · Eating out", "− ₹180"],
    ["Internet", "Yesterday · Bills", "− ₹999"],
    ["Bookshop", "24 Sep · Learning", "− ₹620"],
  ],
  Jobs: [
    ["Backend Engineer II", "Example Studio · India remote", "Review role"],
    ["Platform Engineer", "Example Labs · Bengaluru", "Check eligibility"],
    ["Software Engineer", "Example Works · Hybrid", "Saved"],
  ],
  "Memory & profile": [
    ["Career", "Java & PostgreSQL", "Confirmed"],
    ["Location", "Bengaluru, India", "Confirmed"],
    ["Learning", "System design", "Preference"],
    ["Resume", "Resume-september.pdf", "Source attached"],
  ],
  Settings: [
    ["Appearance", "Follow device theme", "Automatic"],
    ["Notifications", "Your daily brief", "9:00 am"],
    ["Gmail", "Import preferences", "Not connected"],
    ["Data & privacy", "Local records and export", "Manage"],
  ],
};
function Table({ page }: { page: Page }) {
  return (
    <div className="ex-table">
      {rows[page]?.map(([a, b, c], i) => (
        <div key={a}>
          <span className="ex-row-number">0{i + 1}</span>
          <div>
            <strong>{a}</strong>
            <small>{b}</small>
          </div>
          <span>{c}</span>
        </div>
      ))}
    </div>
  );
}
function Plot() {
  return (
    <div className="ex-plot">
      <div>
        <span>YOUR RECENT CHECK-INS</span>
        <strong>Steady, at your pace.</strong>
      </div>
      <svg
        viewBox="0 0 600 160"
        role="img"
        aria-label="Illustrative six-entry weight trend"
      >
        <path d="M0 30H600M0 80H600M0 130H600" className="ex-gridline" />
        <path
          d="M15 42C70 35 83 86 125 72S205 45 245 87S325 74 365 105S451 86 485 119S555 113 585 132"
          className="ex-trend"
        />
        {[
          [15, 42],
          [125, 72],
          [245, 87],
          [365, 105],
          [485, 119],
          [585, 132],
        ].map(([cx, cy]) => (
          <circle key={cx} cx={cx} cy={cy} r="5" />
        ))}
      </svg>
      <div className="ex-axis">
        <span>01 SEP</span>
        <span>08 SEP</span>
        <span>15 SEP</span>
        <span>22 SEP</span>
      </div>
    </div>
  );
}
function PageCanvas({ page }: { page: Page }) {
  const [checked, setChecked] = useState<string[]>([]),
    [query, setQuery] = useState(""),
    [message, setMessage] = useState(""),
    [sent, setSent] = useState(false),
    [selected, setSelected] = useState("Balanced");
  if (page === "Wellness")
    return (
      <>
        <div className="ex-day ex-photo-day">
          <span>A little time outside</span>
          <h3>A little fresh air.</h3>
          <p>Twenty minutes outside. Your favourite route. No rush.</p>
          <RealPhoto name="forest" className="ex-walk-photo" eager />
          <small>4:30 pm · Your favourite walking route</small>
        </div>
        <div className="ex-three">
          {["Drink some water", "Enjoy a proper lunch", "Wind down early"].map(
            (x, i) => (
              <button
                className={checked.includes(x) ? "is-done" : ""}
                key={x}
                onClick={() =>
                  setChecked(
                    checked.includes(x)
                      ? checked.filter((v) => v !== x)
                      : [...checked, x],
                  )
                }
              >
                <span>{checked.includes(x) ? "✓" : "0" + (i + 1)}</span>
                <strong>{x}</strong>
                <small>
                  {checked.includes(x) ? "Done for today" : "Tap to check in"}
                </small>
              </button>
            ),
          )}
        </div>
      </>
    );
  if (page === "Progress")
    return (
      <>
        <Plot />
        <div className="ex-three">
          {[
            ["24 SEP", "Feeling energised", "A walk after work helped."],
            ["17 SEP", "Finding a routine", "Made time for breakfast."],
            ["10 SEP", "A small beginning", "One day at a time."],
          ].map(([a, b, c]) => (
            <article key={a}>
              <span>{a}</span>
              <strong>{b}</strong>
              <small>{c}</small>
            </article>
          ))}
        </div>
      </>
    );
  if (page === "Meals")
    return (
      <div className="ex-meal-week">
        {["MON", "TUE", "WED", "THU", "FRI"].map((day, i) => (
          <article key={day}>
            <header>
              {day}
              <strong>{23 + i}</strong>
            </header>
            {["Breakfast", "Lunch", "Dinner"].map((meal, j) => (
              <div key={meal}>
                <small>{meal}</small>
                <strong>
                  {
                    [
                      "Neer dosa",
                      "Dal & rice",
                      "Vegetable stew",
                      "Ragi dosa",
                      "Lemon rice",
                    ][(i + j) % 5]
                  }
                </strong>
                <span>{15 + j * 10} MIN</span>
              </div>
            ))}
          </article>
        ))}
      </div>
    );
  if (page === "Recipes")
    return (
      <>
        <label className="ex-search">
          <Search size={16} />
          <input
            placeholder="Find a recipe or ingredient"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="ex-recipes">
          {recipePhotos
            .filter((recipe) =>
              recipe.name.toLowerCase().includes(query.toLowerCase()),
            )
            .map((recipe) => (
              <article key={recipe.name}>
                <RealPhoto name={recipe.photo} className="ex-recipe-photo" />
                <small>From the everyday kitchen</small>
                <h3>{recipe.name}</h3>
                <p>
                  {recipe.time} minutes · {recipe.note}
                </p>
              </article>
            ))}
        </div>
        {!recipePhotos.some((recipe) =>
          recipe.name.toLowerCase().includes(query.toLowerCase()),
        ) && <p>No sample recipes match. Try “rice”.</p>}
      </>
    );
  if (page === "Groceries")
    return (
      <div className="ex-shopping">
        {rows.Groceries!.map(([a, b, c]) => (
          <label key={b} className={checked.includes(b) ? "is-done" : ""}>
            <input
              type="checkbox"
              checked={checked.includes(b)}
              onChange={(e) =>
                setChecked(
                  e.target.checked
                    ? [...checked, b]
                    : checked.filter((x) => x !== b),
                )
              }
            />
            <div>
              <small>{a}</small>
              <strong>{b}</strong>
            </div>
            <span>{c}</span>
          </label>
        ))}
        <p>{checked.length} of 5 sample items picked up</p>
      </div>
    );
  if (page === "Timetable")
    return (
      <div className="ex-timeline">
        {[
          ["08:30", "A gentle start", "Breakfast & a little planning"],
          ["10:00", "Deep work", "System design · 90 minutes"],
          ["12:30", "Lunch break", "Step away from the screen"],
          ["15:00", "Make some progress", "Review your application draft"],
          ["16:30", "Fresh air", "An easy neighbourhood walk"],
        ].map(([a, b, c], i) => (
          <article key={a}>
            <time>{a}</time>
            <i />
            <div>
              <small>{i === 3 ? "UP NEXT" : "YOUR DAY"}</small>
              <h3>{b}</h3>
              <p>{c}</p>
            </div>
          </article>
        ))}
      </div>
    );
  if (page === "Food preferences")
    return (
      <>
        <div className="ex-preferences">
          <small>01 / HOW YOU LIKE TO EAT</small>
          <h3>Start with what feels right.</h3>
          <div>
            {["Balanced", "Vegetarian", "Pescatarian", "Plant-based"].map(
              (x) => (
                <button
                  aria-pressed={selected === x}
                  onClick={() => setSelected(x)}
                  key={x}
                >
                  {selected === x && <Check size={15} />} {x}
                </button>
              ),
            )}
          </div>
        </div>
        <div className="ex-three">
          {[
            ["FAMILIAR FLAVOURS", "Mangalorean", "Coastal, fresh, comforting"],
            ["YOUR EXCLUSIONS", "You decide", "Ingredients to avoid"],
            ["EVERYDAY PACE", "30 minutes", "Time for a weekday meal"],
          ].map(([a, b, c]) => (
            <article key={a}>
              <span>{a}</span>
              <strong>{b}</strong>
              <small>{c}</small>
            </article>
          ))}
        </div>
      </>
    );
  if (page === "Chat")
    return (
      <div className="ex-chat">
        <small>TODAY · A FRESH CONVERSATION</small>
        <div className="ex-chat-user">
          Help me make a little room in my afternoon.
        </div>
        <div className="ex-chat-answer">
          <span>✳ HOMER</span>
          <h3>Let’s start with one thing.</h3>
          <p>
            You have a study session and an application draft on your sample
            plan. What would feel most useful to move forward?
          </p>
          <div className="ex-chat-chips">
            {["Plan a focus session", "Make time for a walk"].map((x) => (
              <button
                key={x}
                onClick={() => {
                  setMessage(x);
                  setSent(false);
                }}
              >
                {x}
                <ArrowUpRight size={13} />
              </button>
            ))}
          </div>
        </div>
        {sent && (
          <div className="ex-chat-user">
            {message}
            <small>Preview message · no AI request sent</small>
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (message.trim()) setSent(true);
          }}
        >
          <input
            aria-label="Preview chat message"
            placeholder="Think out loud…"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setSent(false);
            }}
          />
          <button aria-label="Preview send message">
            <ArrowRight size={18} />
          </button>
        </form>
      </div>
    );
  if (page === "Applications")
    return (
      <div className="ex-kanban">
        {["Preparing", "In review", "Ready"].map((x, i) => (
          <section key={x}>
            <small>
              0{i + 1} / {x.toUpperCase()}
            </small>
            <article>
              <span>
                EXAMPLE {i === 0 ? "STUDIO" : i === 1 ? "LABS" : "WORKS"}
              </span>
              <h3>
                {
                  [
                    "Backend Engineer II",
                    "Platform Engineer",
                    "Software Engineer",
                  ][i]
                }
              </h3>
              <p>
                {
                  [
                    "Tailor your experience to this role.",
                    "Read through the latest draft.",
                    "Your packet is ready for a final look.",
                  ][i]
                }
              </p>
              <div className="ex-mini-document">
                <i />
                <i />
                <i />
                <i />
              </div>
              <strong>
                {["Resume draft", "Review changes", "Final checklist"][i]}
                <ArrowUpRight size={15} />
              </strong>
            </article>
          </section>
        ))}
      </div>
    );
  if (page === "Learning")
    return (
      <>
        <div className="ex-focus">
          <span>NEXT SESSION / SYSTEM DESIGN</span>
          <h3>Design a rate limiter.</h3>
          <p>Token buckets, sliding windows, and where each approach fits.</p>
          <strong>
            25<span>minutes of focus</span>
          </strong>
          <div className="ex-focus-line">
            <i />
          </div>
          <small>LESSON 04 OF 12 · DISTRIBUTED SYSTEMS</small>
        </div>
        <div className="ex-three">
          {["Read the problem", "Sketch a solution", "Reflect & revise"].map(
            (x, i) => (
              <article key={x}>
                <span>0{i + 1}</span>
                <strong>{x}</strong>
                <small>
                  {
                    [
                      "Understand the constraints",
                      "Think through trade-offs",
                      "Write what you learned",
                    ][i]
                  }
                </small>
              </article>
            ),
          )}
        </div>
      </>
    );
  if (page === "Journal")
    return (
      <div className="ex-notebook">
        <aside>
          <small>SEPTEMBER</small>
          {[
            "24 / A slower morning",
            "22 / Something to remember",
            "19 / Starting again",
          ].map((x) => (
            <span key={x}>{x}</span>
          ))}
        </aside>
        <div>
          <small>FRIDAY, SEPTEMBER 25 · A NEW PAGE</small>
          <input
            aria-label="Journal title preview"
            placeholder="Give today a title…"
          />
          <textarea
            aria-label="Journal entry preview"
            placeholder="What stayed with you today?"
          />
          <span>Just for this preview. Your words are not saved.</span>
        </div>
      </div>
    );
  if (page === "Money")
    return (
      <>
        <div className="ex-money">
          <div>
            <small>SEPTEMBER SPENDING</small>
            <strong>₹24,800</strong>
            <p>Of a ₹40,000 sample budget</p>
            <div className="ex-budget-bar">
              <i />
              <i />
              <i />
            </div>
            <small>FOOD 42% · BILLS 33% · OTHER 25%</small>
          </div>
          <div className="ex-donut">
            <span>
              62%<small>of budget</small>
            </span>
          </div>
        </div>
        <Table page={page} />
      </>
    );
  if (page === "Jobs")
    return (
      <div className="ex-job-browser">
        <div>
          <Table page={page} />
        </div>
        <article>
          <small>A CLOSER LOOK / EXAMPLE STUDIO</small>
          <h3>
            Build things
            <br />
            that matter.
          </h3>
          <p>Backend Engineer II</p>
          <div>Java · PostgreSQL · APIs</div>
          <hr />
          <small>LOCATION</small>
          <p>India remote · illustrative role</p>
          <small>ELIGIBILITY</small>
          <p>Needs confirmation from the original listing.</p>
        </article>
      </div>
    );
  if (page === "Pantry")
    return (
      <>
        <div className="ex-three">
          {[
            ["12", "In stock"],
            ["03", "Running low"],
            ["03", "Fresh this week"],
          ].map(([a, b]) => (
            <article key={b}>
              <strong className="ex-large">{a}</strong>
              <small>{b}</small>
            </article>
          ))}
        </div>
        <Table page={page} />
      </>
    );
  return (
    <>
      {page === "Memory & profile" && (
        <div className="ex-profile">
          <span>D</span>
          <div>
            <small>YOUR PERSONAL INDEX</small>
            <h3>Disha’s space.</h3>
            <p>Facts, preferences, and the source behind each one.</p>
          </div>
        </div>
      )}
      <Table page={page} />
      {page === "Settings" && (
        <div className="ex-setting-note">
          <Sparkles size={20} />
          <div>
            <strong>A setup that fits you.</strong>
            <p>Connections and preferences shown here are illustrative.</p>
          </div>
        </div>
      )}
    </>
  );
}
type Choices = Partial<Record<Page, string>>;
function readChoices(): Choices {
  try {
    const value = JSON.parse(
      localStorage.getItem("homer-exploration-choices") || "{}",
    );
    return Object.fromEntries(
      Object.entries(value).filter(
        ([p, w]) => pages.includes(p as Page) && worlds.some((x) => x.id === w),
      ),
    );
  } catch {
    return {};
  }
}
export function Explorations() {
  const [world, setWorld] = useState(1),
    [page, setPage] = useState<Page>("Wellness"),
    [compare, setCompare] = useState(false),
    [choices, setChoices] = useState(readChoices),
    [notice, setNotice] = useState(""),
    [dialog, setDialog] = useState(false);
  const selected = worlds[world],
    d = info[page];
  function changePage(p: Page) {
    setPage(p);
    setNotice("");
    setDialog(false);
  }
  function save() {
    const next = { ...choices, [page]: selected.id };
    setChoices(next);
    try {
      localStorage.setItem("homer-exploration-choices", JSON.stringify(next));
      setNotice(`${selected.name} saved for ${page}.`);
    } catch {
      setNotice(`${selected.name} selected for ${page} for this session.`);
    }
  }
  function preview(index: number) {
    const w = worlds[index];
    return (
      <section
        key={w.id}
        className={`ex-world ex-${w.id}`}
        aria-label={`${w.name} ${page} preview`}
      >
        <div className="ex-world-nav">
          <a href="#Today" className="ex-wordmark">
            homer<span>✳</span>
          </a>
          <div>
            <span>A place for your everyday</span>
            <b>{page}</b>
          </div>
          <span className="ex-person">D</span>
        </div>
        <div className="ex-world-main">
          <div className="ex-world-heading">
            <span>
              {String(pages.indexOf(page) + 1).padStart(2, "0")} /{" "}
              {page.toUpperCase()}
            </span>
            <span>A glimpse of your everyday</span>
          </div>
          <header className="ex-page-heading">
            <div>
              <h2>{d.title}</h2>
              <p>{d.subtitle}</p>
            </div>
            <button onClick={() => setDialog(true)}>
              {d.action}
              <ArrowUpRight size={16} />
            </button>
          </header>
          {page !== "Wellness" && page !== "Recipes" && (
            <div className="ex-life-banner">
              <RealPhoto name={pagePhotos[page].photo} eager />
              <div>
                <span>A little inspiration</span>
                <p>{pagePhotos[page].caption}</p>
              </div>
            </div>
          )}
          <div className="ex-page-layout">
            <div className="ex-primary">
              <PageCanvas key={`${w.id}-${page}`} page={page} />
            </div>
            <aside className="ex-context">
              <span className="ex-context-label">Your little overview</span>
              <strong>{d.metric}</strong>
              <small>{d.label}</small>
              <div className="ex-context-rule" />
              <span className="ex-context-label">A thought for today</span>
              <p>{d.hint}</p>
              <figure className="ex-photo-note">
                <RealPhoto name={pagePhotos[page].aside} />
                <figcaption>{pagePhotos[page].note}</figcaption>
              </figure>
              <small>Make a little room for yourself.</small>
            </aside>
          </div>
          <div className="ex-world-footer">
            <span>HOMER / {w.name.toUpperCase()}</span>
            <span>DESIGN CONCEPT · SAMPLE CONTENT</span>
          </div>
        </div>
      </section>
    );
  }
  return (
    <main className="explorations">
      <header className="ex-top">
        <a href="#Today">
          <ArrowLeft size={15} /> Back to your home
        </a>
        <span>HOMER / THE DESIGN LAB</span>
        <a href="#Concepts">
          Previous designs <ArrowUpRight size={15} />
        </a>
      </header>
      <section className="ex-intro ex-photo-intro">
        <div>
          <span className="ex-eyebrow">A MORE PERSONAL HOMER</span>
          <h1>
            Room for <em>real life.</em>
          </h1>
          <p>
            Five different worlds. Every page reimagined.
            <br />
            Your first home page stays exactly as it is.
          </p>
        </div>
        <div className="ex-intro-pictures" aria-hidden="true">
          <figure>
            <RealPhoto name="reading" eager />
            <figcaption>your quiet corner</figcaption>
          </figure>
          <figure>
            <RealPhoto name="dosa" eager />
            <figcaption>a taste of home</figcaption>
          </figure>
        </div>
      </section>
      <div className="ex-world-picker" role="group" aria-label="Design worlds">
        {worlds.map((w, i) => (
          <button
            key={w.id}
            aria-pressed={world === i}
            className={world === i ? "active" : ""}
            onClick={() => {
              setWorld(i);
              setNotice("");
            }}
          >
            <span className={`ex-world-swatch swatch-${w.id}`}>
              <RealPhoto
                name={
                  (
                    [
                      "forest",
                      "dosa",
                      "journal",
                      "market",
                      "reading",
                    ] as PhotoName[]
                  )[i]
                }
                eager
              />
            </span>
            <small>0{i + 1}</small>
            <strong>{w.name}</strong>
            <span>{w.tag}</span>
            {world === i && <Check size={15} />}
          </button>
        ))}
      </div>
      <div className="ex-workspace">
        <aside className="ex-index">
          <div className="ex-index-heading">
            <span>EXPLORE EVERY PAGE</span>
            <small>{Object.keys(choices).length}/16 chosen</small>
          </div>
          <nav aria-label="Explore pages">
            {pages.map((p, i) => (
              <button
                key={p}
                aria-current={page === p ? "page" : undefined}
                onClick={() => changePage(p)}
              >
                <small>{String(i + 1).padStart(2, "0")}</small>
                <span>{p}</span>
                {choices[p] && <Check size={12} />}
              </button>
            ))}
          </nav>
          <a href="#Today">✳ Home, just as you like it.</a>
        </aside>
        <div className="ex-stage">
          <div className="ex-toolbar">
            <div>
              <span>
                {selected.name} / {page}
              </span>
              <p>{selected.description}</p>
            </div>
            <button aria-pressed={compare} onClick={() => setCompare(!compare)}>
              {compare ? <LayoutGrid size={15} /> : <Columns2 size={15} />}{" "}
              {compare ? "Single view" : "Compare two"}
            </button>
          </div>
          <div className={compare ? "ex-preview-pair" : "ex-preview-single"}>
            {preview(world)}
            {compare && preview((world + 1) % worlds.length)}
          </div>
          <div className="ex-decision">
            <button
              aria-label="Previous design"
              onClick={() =>
                setWorld((world + worlds.length - 1) % worlds.length)
              }
            >
              <ChevronLeft size={18} />
            </button>
            <div>
              <strong>{selected.name}</strong>
              <span>for {page}</span>
            </div>
            <button
              aria-label="Next design"
              onClick={() => setWorld((world + 1) % worlds.length)}
            >
              <ChevronRight size={18} />
            </button>
            <button className="ex-save" onClick={save}>
              {choices[page] === selected.id ? (
                <Check size={15} />
              ) : (
                <Sparkles size={15} />
              )}{" "}
              {choices[page] === selected.id
                ? "Selected for this page"
                : "Choose for this page"}
            </button>
          </div>
          <p role="status" className="ex-notice">
            {notice ||
              "Mix different worlds across pages. Choices stay in this browser; these previews use sample content."}
          </p>
        </div>
      </div>
      <PhotoCredits />
      {dialog && (
        <div className="ex-modal-backdrop" onClick={() => setDialog(false)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label={d.action}
            className="ex-modal"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === "Escape") setDialog(false);
              if (e.key === "Tab") {
                e.preventDefault();
                e.currentTarget.querySelector("button")?.focus();
              }
            }}
          >
            <button
              autoFocus
              onClick={() => setDialog(false)}
              aria-label="Close preview detail"
            >
              <X size={20} />
            </button>
            <span className="ex-eyebrow">
              {page.toUpperCase()} / CONCEPT WALKTHROUGH
            </span>
            <h2>{d.action}</h2>
            <p>{d.hint}</p>
            <p>
              This is a design preview. The final page would open the{" "}
              {page.toLowerCase()} workflow here, using your actual records.
            </p>
            <small>No live records were changed.</small>
          </section>
        </div>
      )}
    </main>
  );
}
