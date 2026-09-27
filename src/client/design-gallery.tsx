import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Leaf,
  Search,
  SlidersHorizontal,
  Sparkles,
  Utensils,
  Wallet,
  BookOpen,
  Briefcase,
  FileText,
  Settings,
  Brain,
  NotebookPen,
  MessageCircle,
  Scale,
  CalendarDays,
  ShoppingBasket,
  Package,
  Heart,
  Monitor,
  Smartphone,
  Download,
  ArrowLeft,
  X,
} from "lucide-react";
import "./design-gallery.css";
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
  "Profile",
  "Settings",
] as const;
type Page = (typeof pages)[number];
const icons = {
  Wellness: Leaf,
  Progress: Scale,
  Meals: Utensils,
  Recipes: BookOpen,
  Groceries: ShoppingBasket,
  Pantry: Package,
  Timetable: CalendarDays,
  "Food preferences": Heart,
  Chat: MessageCircle,
  Money: Wallet,
  Jobs: Briefcase,
  Applications: FileText,
  Learning: BookOpen,
  Journal: NotebookPen,
  Profile: Brain,
  Settings,
};
const directions: Record<Page, [string, string, string]> = {
  Wellness: ["Daily companion", "Progress studio", "Kitchen first"],
  Progress: ["Trend & check-in", "Milestone journal", "Measurement ledger"],
  Meals: ["Weekly meal board", "One day at a time", "Plan & ingredients"],
  Recipes: ["Coastal cookbook", "Recipe reading room", "Find by ingredient"],
  Groceries: ["Market checklist", "Shop by meal", "Shopping companion"],
  Pantry: ["Kitchen inventory", "Restock board", "Shelf collections"],
  Timetable: ["Daily timeline", "Weekly time blocks", "Now & next"],
  "Food preferences": [
    "Personal food profile",
    "Guided preferences",
    "Preference notebook",
  ],
  Chat: ["Conversation room", "Chat & workspace", "Daily briefing"],
  Money: ["Financial overview", "Envelope planner", "Spending journal"],
  Jobs: [
    "Browse & inspect",
    "Compare a shortlist",
    "One opportunity at a time",
  ],
  Applications: [
    "Application pipeline",
    "Resume workbench",
    "Next-action timeline",
  ],
  Learning: ["Focus room", "Learning roadmap", "Weekly study desk"],
  Journal: ["Writing room", "Life timeline", "Mood & reflection"],
  Profile: ["Personal passport", "Evidence explorer", "Document library"],
  Settings: ["Quiet control panel", "Guided setup", "Quick preferences"],
};
const descriptions: Record<Page, [string, string, string]> = {
  Progress: [
    "A large, readable trend beside a quick weight check-in.",
    "A chronological journal puts your notes and milestones together.",
    "A precise entry table, date filters, and a compact trend.",
  ],
  Meals: [
    "See the whole week and move recipes between day columns.",
    "An uncluttered daily menu with preparation notes.",
    "Plan meals beside the ingredients they add to your shopping list.",
  ],
  Recipes: [
    "An editorial cookbook of Mangalorean and South Indian favourites.",
    "One recipe with a clear ingredient rail and step-by-step method.",
    "Start with your pantry and discover what you can cook.",
  ],
  Groceries: [
    "A clear, aisle-grouped checklist designed for a quick market trip.",
    "See exactly which meal needs each ingredient before buying.",
    "A focused shopping view with large checkboxes and purchase quantities.",
  ],
  Pantry: [
    "Search and edit quantities in a compact kitchen inventory.",
    "See what is in stock, running low, and empty at a glance.",
    "Browse vegetables, staples, and spices as named kitchen shelves.",
  ],
  Timetable: [
    "Meals, movement, and rest along a single daily timeline.",
    "Plan your week in time blocks with a clear view of each day.",
    "The current activity takes focus, with the next steps close by.",
  ],
  "Food preferences": [
    "Diet, exclusions, and personal goals in one considered profile.",
    "Choose food preferences in small, guided steps.",
    "A quiet settings page for your kitchen notes and ingredient exclusions.",
  ],
  Chat: [
    "A generous conversation canvas with a quiet history rail.",
    "Keep the conversation beside a useful, contextual work panel.",
    "Start from an actionable brief, then continue the conversation.",
  ],
  Wellness: [
    "A calm daily brief, meals and small habits in one place.",
    "Weight trends and a dated activity timeline lead the page.",
    "Start with your kitchen: meal plan, ingredients and shopping.",
  ],
  Money: [
    "Understand spending with a donut, trend and transaction review.",
    "Budget envelopes put remaining category amounts first.",
    "A date-led transaction journal with a compact weekly trend.",
  ],
  Jobs: [
    "Scan a compact role list; read details without leaving it.",
    "Compare requirements, location and evidence side by side.",
    "A focused role brief with save, pass and tailor decisions.",
  ],
  Applications: [
    "Track each application across clear stages.",
    "A full document workspace with requirements and change review.",
    "A chronological queue showing the next useful action.",
  ],
  Learning: [
    "A single session takes center stage; revisions stay close.",
    "Follow topic milestones and see what comes next.",
    "A weekly timetable makes room for engineering and exam prep.",
  ],
  Journal: [
    "A date index beside an uncluttered writing canvas.",
    "Browse short reflections in a spacious chronological feed.",
    "Find patterns with a mood calendar and weekly reflections.",
  ],
  Profile: [
    "An editable introduction and a few meaningful collections.",
    "Inspect each claim next to its source and confirmation state.",
    "Organize resumes, preferences and supporting documents.",
  ],
  Settings: [
    "Simple section navigation with concise connection controls.",
    "A step-by-step setup path with an honest completion checklist.",
    "Searchable preferences and everyday toggles at a glance.",
  ],
};
const themes = ["Atelier", "Orbit", "Linen"];
function Pill({ children }: { children: ReactNode }) {
  return <span className="dg-pill">{children}</span>;
}
function Cta({ children }: { children: ReactNode }) {
  return (
    <span className="dg-cta">
      {children}
      <ArrowRight size={13} />
    </span>
  );
}
function Title({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="dg-title">
      <div>
        <small>{eyebrow}</small>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}
function Box({
  title,
  children,
  className = "",
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={"dg-box " + className}>
      {title && <h3>{title}</h3>}
      {children}
    </section>
  );
}
function Rows({ items }: { items: string[][] }) {
  return (
    <div className="dg-rows">
      {items.map((r, i) => (
        <div key={i}>
          <span className="dg-monogram">{r[0].slice(0, 1)}</span>
          <span>
            <strong>{r[0]}</strong>
            <small>{r[1]}</small>
          </span>
          <em>{r[2]}</em>
          <ChevronRight size={13} />
        </div>
      ))}
    </div>
  );
}
function Trend({ weight = false }: { weight?: boolean }) {
  return (
    <svg
      className="dg-trend"
      viewBox="0 0 400 120"
      role="img"
      aria-label={
        weight ? "Illustrative weight trend" : "Illustrative spending trend"
      }
    >
      <path
        d="M10 20H390M10 55H390M10 90H390"
        stroke="currentColor"
        opacity=".1"
        fill="none"
      />
      <path
        d={
          weight
            ? "M10 25L65 39L120 31L175 63L230 58L285 81L340 78L390 97"
            : "M10 95L60 80L110 89L160 48L210 61L260 24L310 38L390 12"
        }
        stroke="var(--d-accent)"
        strokeWidth="3"
        fill="none"
      />
      <text x="10" y="117">
        WEEK 1
      </text>
      <text x="340" y="117">
        WEEK 4
      </text>
    </svg>
  );
}
function Donut() {
  return (
    <div className="dg-donut-row">
      <div className="dg-donut">
        <span>
          <small>Spent</small>
          <strong>₹24,800</strong>
        </span>
      </div>
      <div className="dg-legend">
        {[
          ["Food", "₹8,200"],
          ["Shopping", "₹6,400"],
          ["Transport", "₹4,200"],
          ["Bills", "₹6,000"],
        ].map((r, i) => (
          <div key={r[0]}>
            <i
              style={{
                background: ["#ce9c79", "#a5a8cf", "#8bacb0", "#b5b68b"][i],
              }}
            />
            {r[0]}
            <strong>{r[1]}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
function Week() {
  return (
    <div className="dg-week">
      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
        <div className={i === 2 ? "chosen" : ""} key={i}>
          <small>{d}</small>
          <strong>{21 + i}</strong>
          <i />
        </div>
      ))}
    </div>
  );
}
function Doc() {
  return (
    <article className="dg-document">
      <h3>Sample candidate</h3>
      <p>Backend Engineer · Bengaluru</p>
      <hr />
      <h4>Experience</h4>
      <strong>Software Engineer</strong>
      <p>Built Java APIs backed by PostgreSQL.</p>
      <mark>Designed REST APIs for internal services.</mark>
      <p>Worked with a team on production reliability.</p>
      <h4>Skills</h4>
      <p>Java · PostgreSQL · REST APIs</p>
      <div className="dg-document-lines" />
    </article>
  );
}
function Preview({ page, variant }: { page: Page; variant: number }) {
  if (
    [
      "Progress",
      "Meals",
      "Recipes",
      "Groceries",
      "Pantry",
      "Timetable",
      "Food preferences",
      "Chat",
    ].includes(page)
  )
    return <JourneyPreview page={page} variant={variant} />;
  if (page === "Money")
    return (
      <>
        <Title
          eyebrow="YOUR FINANCIAL PICTURE"
          title={
            [
              "Your money, at a glance.",
              "Give every category room.",
              "The story of your spending.",
            ][variant]
          }
        >
          <Pill>September ▾</Pill>
        </Title>
        {variant === 0 ? (
          <>
            <div className="dg-finance-hero">
              <div>
                <small>Tracked spending</small>
                <strong>₹24,800</strong>
                <p>₹15,200 of your budget remains</p>
              </div>
              <Trend />
            </div>
            <div className="dg-columns">
              <Box title="Where it went">
                <Donut />
              </Box>
              <Box title="Needs your attention">
                <Rows
                  items={[
                    ["Swiggy", "Today · food", "₹620"],
                    ["Amazon", "Yesterday · shopping", "₹2,480"],
                    ["Airtel", "Yesterday · bills", "₹999"],
                  ]}
                />
                <Cta>Review 3 transactions</Cta>
              </Box>
            </div>
          </>
        ) : variant === 1 ? (
          <>
            <div className="dg-budget-heading">
              <strong>
                ₹15,200 <small>left to plan with</small>
              </strong>
              <Cta>Edit this month’s plan</Cta>
            </div>
            <div className="dg-envelope-grid">
              {[
                ["Food", "₹3,800", "68%"],
                ["Shopping", "₹3,600", "64%"],
                ["Transport", "₹3,800", "52%"],
                ["Bills", "₹4,000", "60%"],
              ].map((r) => (
                <Box title={r[0]} key={r[0]}>
                  <strong className="dg-big">{r[1]}</strong>
                  <small>remaining in this envelope</small>
                  <div className="dg-progress">
                    <i style={{ width: r[2] }} />
                  </div>
                </Box>
              ))}
            </div>
            <Box title="A little more room">
              <p>
                Compare your plan with last month before adjusting an envelope.
              </p>
              <Trend />
            </Box>
          </>
        ) : (
          <div className="dg-journal-layout">
            <section>
              <div className="dg-search">
                <Search size={15} /> Search transactions
              </div>
              <h3>
                Today <small>26 September</small>
              </h3>
              <Rows
                items={[
                  ["Morning groceries", "Vegetables & staples", "₹480"],
                  ["Coffee", "Food & drink", "₹120"],
                ]}
              />
              <h3>Yesterday</h3>
              <Rows
                items={[
                  ["Metro", "Transport", "₹80"],
                  ["Electricity", "Bills", "₹1,420"],
                  ["Bookshop", "Learning", "₹590"],
                ]}
              />
            </section>
            <aside>
              <Box title="This week">
                <strong className="dg-big">₹4,260</strong>
                <Trend />
              </Box>
              <Box title="Your categories">
                <Donut />
              </Box>
            </aside>
          </div>
        )}
      </>
    );
  if (page === "Jobs")
    return (
      <>
        <Title
          eyebrow="CAREER / OPPORTUNITIES"
          title={
            [
              "Find your next chapter.",
              "A shortlist worth your time.",
              "One good opportunity.",
            ][variant]
          }
        >
          <Cta>Add a role</Cta>
        </Title>
        <div className="dg-filter">
          <Pill>Bengaluru</Pill>
          <Pill>International remote</Pill>
          <Pill>Saved</Pill>
          <Search size={15} />
        </div>
        {variant === 0 ? (
          <div className="dg-split">
            <aside>
              <Rows
                items={[
                  ["Coast Labs", "Backend Engineer II", "Remote India"],
                  ["Studio North", "Java Engineer", "Bengaluru"],
                  ["Orbit Systems", "API Engineer", "Remote India"],
                ]}
              />
            </aside>
            <Box>
              <small>COAST LABS · EXAMPLE COMPANY</small>
              <h2>Backend Engineer II</h2>
              <p>International team. Open to candidates working from India.</p>
              <div className="dg-evidence">
                <span>
                  Java<em>Confirmed experience</em>
                </span>
                <span>
                  REST APIs<em>Source fact available</em>
                </span>
                <span>
                  Kubernetes<em>Needs evidence</em>
                </span>
              </div>
              <Cta>Tailor my resume</Cta>
            </Box>
          </div>
        ) : variant === 1 ? (
          <div className="dg-compare">
            {["Coast Labs", "Studio North", "Orbit Systems"].map((name, i) => (
              <Box key={name}>
                <span className="dg-monogram">{name[0]}</span>
                <h3>{name}</h3>
                <p>Backend Engineer II</p>
                <Pill>{i === 1 ? "Bengaluru" : "Remote from India"}</Pill>
                <div className="dg-evidence">
                  <span>
                    Java<em>✓ Evidence found</em>
                  </span>
                  <span>
                    PostgreSQL<em>✓ Evidence found</em>
                  </span>
                  <span>
                    Location<em>Review listing</em>
                  </span>
                </div>
                <Cta>View role</Cta>
              </Box>
            ))}
          </div>
        ) : (
          <div className="dg-focus-role">
            <small>01 / 08 SAVED OPPORTUNITIES</small>
            <h2>Backend Engineer II</h2>
            <p>Coast Labs · International remote · India eligible</p>
            <div className="dg-columns">
              <div>
                <h3>Why consider this role</h3>
                <p>
                  Your Java and API experience align with the core requirements.
                </p>
              </div>
              <div>
                <h3>What needs a closer look</h3>
                <p>Confirm Kubernetes experience and the expected seniority.</p>
              </div>
            </div>
            <div className="dg-decision">
              <Pill>Pass for now</Pill>
              <Pill>Save</Pill>
              <Cta>Prepare a resume</Cta>
            </div>
          </div>
        )}
      </>
    );
  if (page === "Applications")
    return (
      <>
        <Title
          eyebrow="CAREER / APPLICATIONS"
          title={
            [
              "Every application, moving forward.",
              "Make your experience clear.",
              "Your next useful step.",
            ][variant]
          }
        >
          <Pill>3 active applications</Pill>
        </Title>
        {variant === 0 ? (
          <div className="dg-board">
            {[
              ["Preparing", "Coast Labs", "Match your career evidence"],
              ["Review", "Studio North", "Check two changed paragraphs"],
              ["Ready", "Orbit Systems", "Export the approved resume"],
            ].map((r, i) => (
              <section key={r[0]}>
                <h3>
                  <i />
                  {r[0]} <small>1</small>
                </h3>
                <Box>
                  <span className="dg-monogram">{r[1][0]}</span>
                  <h3>{r[1]}</h3>
                  <p>Backend Engineer II</p>
                  <hr />
                  <p>{r[2]}</p>
                  <Cta>
                    {["Continue draft", "Review changes", "Export PDF"][i]}
                  </Cta>
                </Box>
              </section>
            ))}
          </div>
        ) : variant === 1 ? (
          <>
            <div className="dg-stepper">
              <span>✓ Match</span>
              <strong>02 Tailor</strong>
              <span>03 Review</span>
              <span>04 Export</span>
            </div>
            <div className="dg-workbench">
              <aside>
                <h3>Requirements</h3>
                <p>✓ Java</p>
                <p>✓ REST APIs</p>
                <p>✓ PostgreSQL</p>
                <p>○ Kubernetes</p>
              </aside>
              <Doc />
              <aside>
                <h3>What changed</h3>
                <Box title="Experience first">
                  <p>Relevant API work moved above general responsibilities.</p>
                </Box>
                <Box title="Review wording">
                  <p>
                    Check this paragraph against your confirmed career facts.
                  </p>
                  <Cta>Confirm change</Cta>
                </Box>
              </aside>
            </div>
          </>
        ) : (
          <div className="dg-action-timeline">
            {[
              [
                "TODAY",
                "Review your Studio North resume",
                "2 paragraphs need your confirmation.",
                "Review draft",
              ],
              [
                "NEXT",
                "Prepare for Coast Labs",
                "Match each requirement to your experience.",
                "Open workspace",
              ],
              [
                "READY",
                "Export your Orbit Systems packet",
                "Submit yourself, then record the result.",
                "Export packet",
              ],
            ].map((r, i) => (
              <div key={r[0]}>
                <time>{r[0]}</time>
                <span className="dg-step-number">{i + 1}</span>
                <section>
                  <h3>{r[1]}</h3>
                  <p>{r[2]}</p>
                </section>
                <Cta>{r[3]}</Cta>
              </div>
            ))}
          </div>
        )}
      </>
    );
  if (page === "Learning")
    return (
      <>
        <Title
          eyebrow="GROWTH / YOUR STUDY SPACE"
          title={
            [
              "A little focus goes a long way.",
              "See the path ahead.",
              "Make time for what matters.",
            ][variant]
          }
        >
          <Pill>Engineering ▾</Pill>
        </Title>
        {variant === 0 ? (
          <div className="dg-focus-layout">
            <section className="dg-lesson">
              <small>YOUR NEXT SESSION</small>
              <h2>Java concurrency</h2>
              <p>
                45 minutes · Locks, threads and the ideas that connect them.
              </p>
              <div className="dg-focus-orbit">
                <BookOpen size={55} />
              </div>
              <Cta>Begin your session</Cta>
            </section>
            <aside>
              <Week />
              <Box title="Coming back to it">
                <Rows
                  items={[
                    ["SQL joins", "Revision · 15 min", "Today"],
                    ["HTTP caching", "Practice · 30 min", "Tomorrow"],
                  ]}
                />
              </Box>
              <p className="dg-soft-note">Consistency has room for rest.</p>
            </aside>
          </div>
        ) : variant === 1 ? (
          <>
            <div className="dg-roadmap">
              {[
                "Java fundamentals",
                "Concurrency",
                "API design",
                "Distributed systems",
              ].map((n, i) => (
                <div key={n} className={i === 1 ? "current" : ""}>
                  <span>{i === 0 ? <Check size={20} /> : i + 1}</span>
                  <h3>{n}</h3>
                  <p>
                    {
                      [
                        "Completed foundation",
                        "Your current focus",
                        "Next chapter",
                        "Coming later",
                      ][i]
                    }
                  </p>
                </div>
              ))}
            </div>
            <Box title="Inside your current chapter">
              <Rows
                items={[
                  ["Threads & executors", "Read + practice", "25 min"],
                  ["Locks & synchronization", "Guided exercise", "45 min"],
                  ["Check your understanding", "Self-assessment", "15 min"],
                ]}
              />
            </Box>
          </>
        ) : (
          <>
            <Week />
            <div className="dg-week-planner">
              {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map(
                (d, i) => (
                  <section key={d}>
                    <h3>{d}</h3>
                    <article>
                      <small>{i % 2 ? "19:00" : "18:30"}</small>
                      <strong>
                        {
                          [
                            "SQL revision",
                            "Java practice",
                            "Mock interview",
                            "REST APIs",
                            "Weekly review",
                          ][i]
                        }
                      </strong>
                      <p>{i % 2 ? "30" : "45"} min</p>
                    </article>
                    <div className="dg-free-slot">Room for rest</div>
                  </section>
                ),
              )}
            </div>
            <div className="dg-filter">
              <Pill>Engineering</Pill>
              <Pill>Government exams · Set up</Pill>
              <Cta>Adjust your week</Cta>
            </div>
          </>
        )}
      </>
    );
  if (page === "Journal")
    return (
      <>
        <Title
          eyebrow="EVERYDAY / REFLECT"
          title={
            [
              "A little room to reflect.",
              "Days worth remembering.",
              "Notice how you feel.",
            ][variant]
          }
        >
          <Cta>New entry</Cta>
        </Title>
        {variant === 0 ? (
          <div className="dg-writing-room">
            <aside>
              <div className="dg-search">
                <Search size={15} /> Find an entry
              </div>
              <Rows
                items={[
                  ["26 September", "A slower Saturday", ""],
                  ["24 September", "One small win", ""],
                  ["21 September", "Starting again", ""],
                ]}
              />
            </aside>
            <article>
              <small>SATURDAY, 26 SEPTEMBER</small>
              <h2>A slower Saturday</h2>
              <p>
                Today I made room for a walk and a meal at home. There was no
                big milestone. Just a few things that felt like taking care of
                myself.
              </p>
              <p>I want to remember that progress can look quiet, too.</p>
              <div className="dg-writing-cursor" />
              <small className="dg-saved">✓ Saved locally</small>
            </article>
          </div>
        ) : variant === 1 ? (
          <div className="dg-life-timeline">
            {[
              [
                "26",
                "A slower Saturday",
                "A walk, a familiar meal, and enough room to breathe.",
              ],
              [
                "24",
                "One small win",
                "I finished the session I kept putting off.",
              ],
              [
                "21",
                "Starting again",
                "A new week does not have to be a fresh start.",
              ],
            ].map((r) => (
              <div key={r[0]}>
                <time>
                  {r[0]}
                  <small>SEP</small>
                </time>
                <article>
                  <Pill>Reflection</Pill>
                  <h2>{r[1]}</h2>
                  <p>{r[2]}</p>
                  <span>
                    Read entry <ArrowUpRight size={14} />
                  </span>
                </article>
              </div>
            ))}
          </div>
        ) : (
          <div className="dg-columns">
            <Box title="September, in small moments">
              <div className="dg-mood-calendar">
                {Array.from({ length: 28 }, (_, i) => (
                  <span
                    className={
                      i % 4 === 0 ? "gentle" : i % 3 === 0 ? "steady" : ""
                    }
                    key={i}
                  >
                    {i + 1}
                  </span>
                ))}
              </div>
              <div className="dg-filter">
                <Pill>Steady</Pill>
                <Pill>Low energy</Pill>
                <Pill>Not recorded</Pill>
              </div>
            </Box>
            <section className="dg-reflection">
              <Leaf size={35} />
              <h2>What helped this week?</h2>
              <p>Take a moment to name something that supported you.</p>
              <div className="dg-writing-prompt">Start writing here…</div>
              <Cta>Save reflection</Cta>
            </section>
          </div>
        )}
      </>
    );
  if (page === "Profile")
    return (
      <>
        <Title
          eyebrow="PERSONAL / YOUR LIBRARY"
          title={
            [
              "Your story, in your words.",
              "Every claim has a source.",
              "Keep what matters close.",
            ][variant]
          }
        >
          <Cta>Add information</Cta>
        </Title>
        {variant === 0 ? (
          <>
            <div className="dg-passport">
              <span className="dg-person">D</span>
              <div>
                <small>ABOUT YOU</small>
                <h2>Disha</h2>
                <p>Backend engineering · Bengaluru & international remote</p>
              </div>
              <Pill>Edit profile</Pill>
            </div>
            <div className="dg-columns">
              <Box title="Career evidence">
                <Rows
                  items={[
                    ["Java API development", "Confirmed career fact", "✓"],
                    ["PostgreSQL experience", "From master resume", "Review"],
                  ]}
                />
              </Box>
              <Box title="Your preferences">
                <p>Food: Mangalorean & South Indian</p>
                <p>Learning: Engineering + exam preparation</p>
                <p>Communication: Warm, direct and practical</p>
              </Box>
            </div>
          </>
        ) : variant === 1 ? (
          <div className="dg-evidence-browser">
            <aside>
              <h3>Career facts</h3>
              <Rows
                items={[
                  ["Java API development", "Confirmed", "✓"],
                  ["PostgreSQL", "Needs review", "○"],
                  ["Team collaboration", "Confirmed", "✓"],
                ]}
              />
            </aside>
            <Box title="Java API development">
              <Pill>Source: uploaded resume</Pill>
              <blockquote>“Built Java APIs backed by PostgreSQL.”</blockquote>
              <div className="dg-evidence">
                <span>
                  Status<em>Confirmed by you</em>
                </span>
                <span>
                  Used in<em>2 application drafts</em>
                </span>
              </div>
              <Cta>Edit this fact</Cta>
            </Box>
          </div>
        ) : (
          <>
            <div className="dg-filter">
              <Pill>All documents</Pill>
              <Pill>Resumes</Pill>
              <Pill>Preferences</Pill>
              <Search size={15} />
            </div>
            <div className="dg-library">
              {[
                ["Master resume", "PDF · Career"],
                ["Career evidence", "6 facts · 2 to review"],
                ["Food preferences", "Personal · Editable"],
                ["Study goals", "Learning · Editable"],
              ].map((r) => (
                <Box key={r[0]}>
                  <FileText size={35} />
                  <h3>{r[0]}</h3>
                  <p>{r[1]}</p>
                  <span className="dg-library-open">
                    Open <ArrowUpRight size={15} />
                  </span>
                </Box>
              ))}
            </div>
          </>
        )}
      </>
    );
  if (page === "Settings")
    return (
      <>
        <Title
          eyebrow="PERSONAL / PREFERENCES"
          title={
            [
              "Quietly in your control.",
              "Make HOMER yours.",
              "The controls you use most.",
            ][variant]
          }
        >
          <SlidersHorizontal size={22} />
        </Title>
        {variant === 0 ? (
          <div className="dg-settings-layout">
            <aside>
              {[
                "Connections",
                "Local AI",
                "Notifications",
                "Privacy & data",
              ].map((n, i) => (
                <div className={i === 0 ? "selected" : ""} key={n}>
                  {n}
                  <ChevronRight size={13} />
                </div>
              ))}
            </aside>
            <section>
              <h3>Connections</h3>
              <Rows
                items={[
                  ["Ollama", "Local model on your Mac", "Available"],
                  ["Gmail", "Read-only email access", "Not connected"],
                ]}
              />
              <Box title="Your data stays yours">
                <p>
                  Inspect what you’ve saved, export a copy, or remove a record.
                </p>
                <Cta>Manage your data</Cta>
              </Box>
            </section>
          </div>
        ) : variant === 1 ? (
          <>
            <div className="dg-setup-progress">
              <span>2 of 4 steps complete</span>
              <div className="dg-progress">
                <i style={{ width: "50%" }} />
              </div>
            </div>
            <div className="dg-setup-list">
              {[
                ["Your profile", "Name, location and preferences", "Done"],
                ["Local AI", "Ollama available on this Mac", "Done"],
                ["Connect Gmail", "Optional read-only connection", "Set up"],
                [
                  "Set your quiet hours",
                  "Choose when to keep things quiet",
                  "Choose",
                ],
              ].map((r, i) => (
                <div key={r[0]}>
                  <span className="dg-step-number">
                    {i < 2 ? <Check size={17} /> : i + 1}
                  </span>
                  <section>
                    <h3>{r[0]}</h3>
                    <p>{r[1]}</p>
                  </section>
                  <Pill>{r[2]}</Pill>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="dg-search">
              <Search size={16} /> Search settings, connections, privacy…
            </div>
            <div className="dg-columns">
              <Box title="Everyday preferences">
                {["Local AI", "In-app reminders", "Quiet hours"].map((n, i) => (
                  <div className="dg-toggle-row" key={n}>
                    {n}
                    <span className={"dg-toggle " + (i !== 1 ? "on" : "")} />
                  </div>
                ))}
              </Box>
              <Box title="Connected to your life">
                <Rows
                  items={[
                    ["Ollama", "Ready on this Mac", "✓"],
                    ["Gmail", "Connect when you’re ready", "＋"],
                  ]}
                />
              </Box>
            </div>
            <div className="dg-settings-links">
              <Pill>Export your data ↗</Pill>
              <Pill>Manage memories ↗</Pill>
              <Pill>Privacy controls ↗</Pill>
            </div>
          </>
        )}
      </>
    );
  return (
    <>
      <Title
        eyebrow="WELLNESS / YOUR OWN PACE"
        title={
          [
            "A little care, every day.",
            "See the bigger picture.",
            "A kitchen that knows you.",
          ][variant]
        }
      >
        <Pill>Today ▾</Pill>
      </Title>
      {variant === 0 ? (
        <>
          <div className="dg-columns wide-left">
            <section className="dg-well-hero">
              <small>AT HOME IN YOUR ROUTINE</small>
              <h2>
                Familiar food.
                <br />
                Room to feel good.
              </h2>
              <p>Bring your coastal kitchen and daily rhythm together.</p>
              <Cta>Plan tomorrow</Cta>
              <Leaf className="dg-leaf-art" size={150} />
            </section>
            <Box title="Your day">
              <Rows
                items={[
                  ["07:30", "Breakfast · neer dosa", ""],
                  ["13:00", "Lunch · sambar & rice", ""],
                  ["18:00", "A gentle walk · 20 min", ""],
                ]}
              />
            </Box>
          </div>
          <div className="dg-three">
            <Box title="Your progress">
              <strong className="dg-big">Your trend</strong>
              <Trend weight />
            </Box>
            <Box title="Kitchen check">
              <PackageIcon />
              <p>
                Turmeric is empty.
                <br />
                Cucumber is running low.
              </p>
              <Cta>See restock list</Cta>
            </Box>
            <Box title="Tomorrow’s table">
              <Utensils size={30} />
              <p>
                Beans palya
                <br />
                Vegetable sambar
              </p>
              <Cta>Plan meals</Cta>
            </Box>
          </div>
        </>
      ) : variant === 1 ? (
        <div className="dg-columns wide-left">
          <Box title="Your weight history">
            <div className="dg-stat-pair">
              <div>
                <small>Latest entry · example</small>
                <strong className="dg-big">72.4 kg</strong>
              </div>
              <Pill>4 weeks</Pill>
            </div>
            <Trend weight />
            <p>Track a pattern over time, at your own pace.</p>
            <Cta>Log a check-in</Cta>
          </Box>
          <section>
            <h3>Today’s intentions</h3>
            <div className="dg-intentions">
              {["Cook a meal at home", "Take a walk", "Make time to rest"].map(
                (n, i) => (
                  <div key={n}>
                    <span className="dg-step-number">
                      {i === 0 ? <Check size={15} /> : i + 1}
                    </span>
                    {n}
                  </div>
                ),
              )}
            </div>
            <Box title="Tomorrow’s groceries">
              <p>Green beans · cucumber · turmeric</p>
              <Cta>Open list</Cta>
            </Box>
          </section>
        </div>
      ) : (
        <>
          <div className="dg-kitchen-strip">
            <span>
              <Utensils size={20} /> Your meal plan
            </span>
            <span>3 meals planned</span>
            <Cta>Add a recipe</Cta>
          </div>
          <div className="dg-three">
            {[
              ["Breakfast", "Neer dosa", "Rice · coconut"],
              ["Lunch", "Vegetable sambar", "Dal · pumpkin · carrot"],
              ["Dinner", "Beans palya & rice", "Beans · coconut · turmeric"],
            ].map((r) => (
              <Box key={r[0]}>
                <small>{r[0].toUpperCase()}</small>
                <div className="dg-food-disc">
                  <Leaf size={32} />
                </div>
                <h3>{r[1]}</h3>
                <p>{r[2]}</p>
              </Box>
            ))}
          </div>
          <div className="dg-columns">
            <Box title="Use what you have">
              <Rows
                items={[
                  ["Rice", "Pantry", "750 g"],
                  ["Coconut", "Pantry", "100 g"],
                ]}
              />
            </Box>
            <Box title="Bring these home">
              <Rows
                items={[
                  ["Green beans", "For tomorrow’s meal", "300 g"],
                  ["Turmeric", "Out of stock", "Restock"],
                ]}
              />
            </Box>
          </div>
        </>
      )}
    </>
  );
}
function PackageIcon() {
  return (
    <span className="dg-pantry-art">
      <Leaf size={30} />
    </span>
  );
}

const mealIdeas = [
  ["Breakfast", "Neer dosa", "Coconut chutney · 25 min"],
  ["Lunch", "Vegetable sambar", "Rice & cucumber · 40 min"],
  ["Dinner", "Beans palya", "Dal & rice · 20 min"],
];
const basket = [
  ["Green beans", "Vegetables · for beans palya", "300 g"],
  ["Cucumber", "Vegetables · for kosambari", "250 g"],
  ["Turmeric", "Spices · pantry empty", "Choose quantity"],
  ["Moong dal", "Pulses · for kosambari", "60 g"],
];
function FoodArt({ kind = 0 }: { kind?: number }) {
  return (
    <div className={`dg-food-art food-${kind}`} aria-hidden="true">
      <div className="dg-plate">
        <i />
        <i />
        <i />
        <b />
        <em />
      </div>
      <span className="dg-food-leaf" />
    </div>
  );
}
function CheckList({ items = basket }: { items?: string[][] }) {
  return (
    <div className="dg-check-list">
      {items.map((item, i) => (
        <div key={item[0]}>
          <span className="dg-box-check">{i === 0 && <Check size={13} />}</span>
          <span>
            <strong>{item[0]}</strong>
            <small>{item[1]}</small>
          </span>
          <em>{item[2]}</em>
        </div>
      ))}
    </div>
  );
}
function CalendarGrid({ meals = false }: { meals?: boolean }) {
  return (
    <div className="dg-week-planner">
      {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map(
        (day, i) => (
          <section key={day}>
            <h3>{day}</h3>
            <small>{21 + i} SEPT</small>
            {(meals
              ? mealIdeas
              : [
                  ["07:30", "Breakfast", "At home"],
                  ["13:00", "Lunch break", "30 min"],
                  ["18:00", "Evening walk", "20 min"],
                ]
            ).map((m, j) => (
              <article key={m[0]} className={"calendar-block block-" + j}>
                <small>{m[0]}</small>
                <strong>{meals ? mealIdeas[(i + j) % 3][1] : m[1]}</strong>
                <small>{m[2]}</small>
              </article>
            ))}
            <div className="dg-free-slot">
              + Add {meals ? "meal" : "activity"}
            </div>
          </section>
        ),
      )}
    </div>
  );
}
function DailyPlan() {
  return (
    <div className="dg-day-plan">
      {[
        [
          "07:30",
          "Breakfast",
          "Neer dosa & chutney",
          "Prepare the batter tonight",
        ],
        [
          "13:00",
          "Lunch",
          "Vegetable sambar & rice",
          "Use the pumpkin in your pantry",
        ],
        ["18:00", "Movement", "A little time outdoors", "20-minute walk"],
        ["19:30", "Dinner", "Beans palya & dal", "Cook a familiar favourite"],
      ].map((r, i) => (
        <div key={r[0]}>
          <time>{r[0]}</time>
          <span className={"dg-time-dot dot-" + i} />
          <section>
            <small>{r[1]}</small>
            <h3>{r[2]}</h3>
            <p>{r[3]}</p>
          </section>
          <ChevronRight size={15} />
        </div>
      ))}
    </div>
  );
}
function RecipeReading() {
  return (
    <div className="dg-recipe-reading">
      <aside>
        <FoodArt kind={1} />
        <h3>What you’ll need</h3>
        <Rows
          items={basket.slice(0, 1).concat([
            ["Coconut", "Freshly grated", "30 g"],
            ["Turmeric", "Ground", "1 g"],
            ["Mustard seeds", "For tempering", "3 g"],
          ])}
        />
        <Pill>2 servings · 20 minutes</Pill>
      </aside>
      <article>
        <small>FROM THE MANGALOREAN KITCHEN</small>
        <h2>Beans palya.</h2>
        <p>
          Green beans, a gentle tempering, and a little coconut. A familiar side
          for your everyday table.
        </p>
        <hr />
        {[
          [
            "Prepare",
            "Trim the beans and chop them finely. Keep the coconut and spices ready.",
          ],
          [
            "Temper & cook",
            "Warm oil, add mustard seeds and curry leaves, then the beans, turmeric and a splash of water. Cover until tender.",
          ],
          [
            "Finish & serve",
            "Stir through grated coconut. Serve with rice and a dal or another protein of your choice.",
          ],
        ].map((r, i) => (
          <div className="dg-method" key={r[0]}>
            <span>0{i + 1}</span>
            <section>
              <h3>{r[0]}</h3>
              <p>{r[1]}</p>
            </section>
          </div>
        ))}
        <Cta>Add to tomorrow’s lunch</Cta>
      </article>
    </div>
  );
}
function JourneyPreview({ page, variant }: { page: Page; variant: number }) {
  if (page === "Chat")
    return (
      <>
        <Title
          eyebrow="HOMER / A LITTLE HELP, RIGHT HERE"
          title={
            [
              "What’s on your mind?",
              "Think it through. Make it happen.",
              "Your day, thoughtfully gathered.",
            ][variant]
          }
        >
          <Pill>Local & private</Pill>
        </Title>
        {variant === 2 && (
          <div className="dg-brief-banner">
            <span>
              <Sparkles size={23} />
            </span>
            <div>
              <small>YOUR MORNING BRIEF</small>
              <h2>A little preparation goes a long way.</h2>
              <p>
                Tomorrow’s meals are planned. Four ingredients need a place in
                your basket.
              </p>
            </div>
          </div>
        )}
        <div
          className={
            variant === 0
              ? "dg-conversation-layout"
              : variant === 1
                ? "dg-chat-workspace"
                : "dg-brief-layout"
          }
        >
          {variant === 0 && (
            <aside>
              <h3>Conversations</h3>
              <Rows
                items={[
                  ["Tomorrow’s groceries", "Just now", ""],
                  ["A plan for the week", "Yesterday", ""],
                  ["My next career step", "Monday", ""],
                ]}
              />
            </aside>
          )}
          <section className="dg-chat-canvas">
            <div className="dg-chat-message from-user">
              Homer, what vegetables do I need tomorrow?
            </div>
            <div className="dg-chat-message">
              <span className="dg-chat-mark">✳</span>
              <div>
                <strong>Let’s look at your kitchen.</strong>
                <p>
                  For beans palya and kosambari, you’ll need green beans and
                  cucumber. You already have coconut.
                </p>
                {variant !== 1 && <CheckList items={basket.slice(0, 2)} />}
                <small>Based on your planned meals and pantry.</small>
              </div>
            </div>
            <div className="dg-chat-message from-user">
              The turmeric is empty too.
            </div>
            <div className="dg-chat-message">
              <span className="dg-chat-mark">✳</span>
              <p>I’ve added turmeric to your restock list.</p>
            </div>
            <div className="dg-compose">
              <span>Tell Homer what you need…</span>
              <ArrowRight size={18} />
            </div>
          </section>
          {variant === 1 && (
            <Box title="Tomorrow’s shopping list">
              <CheckList />
              <Cta>Open groceries</Cta>
            </Box>
          )}
          {variant === 2 && (
            <Box title="A good place to start">
              <Rows
                items={[
                  ["Kitchen", "4 items to pick up", "→"],
                  ["Learning", "Your next study session", "→"],
                  ["Career", "Review saved opportunities", "→"],
                ]}
              />
            </Box>
          )}
        </div>
      </>
    );
  if (page === "Progress")
    return (
      <>
        <Title
          eyebrow="WEIGHT JOURNEY / PROGRESS"
          title={
            [
              "Small steps. A clearer picture.",
              "More than a number.",
              "Your progress, in perspective.",
            ][variant]
          }
        >
          <Cta>Log weight</Cta>
        </Title>
        {variant === 0 ? (
          <div className="dg-columns wide-left">
            <Box>
              <div className="dg-stat-pair">
                <div>
                  <small>LATEST CHECK-IN · SAMPLE</small>
                  <strong className="dg-display">
                    72.4 <em>kg</em>
                  </strong>
                </div>
                <Pill>Last 30 days</Pill>
              </div>
              <Trend weight />
              <div className="dg-trend-axis">
                <span>1 September</span>
                <span>15 September</span>
                <span>30 September</span>
              </div>
              <div className="dg-three dg-inline-stats">
                <div>
                  <small>First entry</small>
                  <strong>74.0 kg</strong>
                </div>
                <div>
                  <small>Change</small>
                  <strong>−1.6 kg</strong>
                </div>
                <div>
                  <small>Entries</small>
                  <strong>8 check-ins</strong>
                </div>
              </div>
            </Box>
            <section>
              <Box title="A moment for you">
                <small>WEIGHT · KG</small>
                <div className="dg-faux-input">
                  72.4 <span>kg</span>
                </div>
                <p>Add a note about how you feel.</p>
                <Cta>Save check-in</Cta>
              </Box>
              <p className="dg-soft-note">Your pace. Your own story.</p>
            </section>
          </div>
        ) : variant === 1 ? (
          <div className="dg-journal-layout">
            <div className="dg-life-timeline">
              {[
                [
                  "26",
                  "A little more energy.",
                  "72.4 kg · A walk before breakfast",
                ],
                ["22", "Back to my routine.", "72.8 kg · Cooked at home"],
                ["18", "Showing up for myself.", "73.1 kg · Made time to rest"],
              ].map((r) => (
                <div key={r[0]}>
                  <time>
                    {r[0]}
                    <small>SEP</small>
                  </time>
                  <article>
                    <Pill>Personal check-in</Pill>
                    <h2>{r[1]}</h2>
                    <p>{r[2]}</p>
                  </article>
                </div>
              ))}
            </div>
            <Box title="The longer view">
              <Trend weight />
              <p>See your entries together. Keep notes close to the numbers.</p>
              <Cta>Add today’s note</Cta>
            </Box>
          </div>
        ) : (
          <>
            <div className="dg-finance-hero">
              <div>
                <small>LATEST ENTRY</small>
                <strong>72.4 kg</strong>
                <p>8 saved entries this month</p>
              </div>
              <Trend weight />
            </div>
            <div className="dg-ledger">
              <div>
                <strong>Date</strong>
                <strong>Weight</strong>
                <strong>Personal note</strong>
                <strong />
              </div>
              {[
                ["26 Sep", "72.4 kg", "More energy this morning"],
                ["22 Sep", "72.8 kg", "Back to my usual routine"],
                ["18 Sep", "73.1 kg", "Cooked at home"],
                ["14 Sep", "73.3 kg", "A steady day"],
              ].map((r) => (
                <div key={r[0]}>
                  {r.map((v) => (
                    <span key={v}>{v}</span>
                  ))}
                  <span>Edit ↗</span>
                </div>
              ))}
            </div>
          </>
        )}
      </>
    );
  if (page === "Meals")
    return (
      <>
        <Title
          eyebrow="WEIGHT JOURNEY / MEAL PLANNING"
          title={
            [
              "A week of familiar favourites.",
              "Tomorrow, at your table.",
              "A plan that fills your basket.",
            ][variant]
          }
        >
          <Pill>21–27 September</Pill>
        </Title>
        {variant === 0 ? (
          <>
            <CalendarGrid meals />
            <div className="dg-kitchen-strip">
              <span>
                <Utensils size={18} />
                Your plan, connected to your pantry.
              </span>
              <Cta>Build grocery list</Cta>
            </div>
          </>
        ) : variant === 1 ? (
          <div className="dg-menu-editorial">
            {mealIdeas.map((m, i) => (
              <article key={m[0]}>
                <FoodArt kind={i} />
                <div>
                  <small>
                    0{i + 1} / {m[0].toUpperCase()}
                  </small>
                  <h2>{m[1]}</h2>
                  <p>{m[2]}</p>
                  <Cta>Change this meal</Cta>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="dg-columns">
            <Box title="Tomorrow’s menu">
              <Rows items={mealIdeas} />
              <Cta>Add a meal</Cta>
            </Box>
            <Box title="What this plan needs">
              <CheckList />
              <p>Pantry quantities are subtracted before creating the list.</p>
              <Cta>Review shopping list</Cta>
            </Box>
          </div>
        )}
      </>
    );
  if (page === "Recipes")
    return (
      <>
        <Title
          eyebrow="WEIGHT JOURNEY / THE COASTAL COOKBOOK"
          title={
            [
              "Rooted in your kitchen.",
              "A familiar favourite.",
              "Good food starts with what’s here.",
            ][variant]
          }
        >
          <Pill>Mangalorean & South Indian</Pill>
        </Title>
        {variant === 0 ? (
          <>
            <div className="dg-recipe-feature">
              <FoodArt kind={0} />
              <div>
                <small>THE EVERYDAY COLLECTION / 01</small>
                <h2>
                  Food that feels
                  <br />
                  like home.
                </h2>
                <p>
                  Neer dosa. Palya. A bowl of sambar.
                  <br />
                  Familiar recipes for a routine that feels like you.
                </p>
                <Cta>Explore the collection</Cta>
              </div>
            </div>
            <div className="dg-three">
              {mealIdeas.map((m, i) => (
                <article className="dg-recipe-tile" key={m[1]}>
                  <FoodArt kind={i} />
                  <small>{m[0]} / MANGALOREAN</small>
                  <h3>{m[1]}</h3>
                  <p>{m[2]}</p>
                </article>
              ))}
            </div>
          </>
        ) : variant === 1 ? (
          <RecipeReading />
        ) : (
          <div className="dg-split">
            <aside>
              <Box title="What’s in your kitchen?">
                <div className="dg-search">
                  <Search size={14} /> Find an ingredient
                </div>
                <div className="dg-filter">
                  <Pill>Green beans ×</Pill>
                  <Pill>Coconut ×</Pill>
                  <Pill>Rice ×</Pill>
                </div>
                <CheckList
                  items={[
                    ["Green beans", "In your pantry", "300 g"],
                    ["Coconut", "In your pantry", "100 g"],
                    ["Rice", "In your pantry", "750 g"],
                  ]}
                />
              </Box>
            </aside>
            <section>
              <small>2 IDEAS FROM YOUR PANTRY</small>
              <div className="dg-three dg-two-recipes">
                {mealIdeas
                  .filter((_, i) => i !== 1)
                  .map((r, i) => (
                    <Box key={r[1]}>
                      <FoodArt kind={i} />
                      <h2>{r[1]}</h2>
                      <p>{r[2]}</p>
                      <Pill>Ingredients available</Pill>
                      <Cta>View recipe</Cta>
                    </Box>
                  ))}
              </div>
            </section>
          </div>
        )}
      </>
    );
  if (page === "Groceries")
    return (
      <>
        <Title
          eyebrow="WEIGHT JOURNEY / YOUR MARKET LIST"
          title={
            [
              "A little list. A lighter tomorrow.",
              "Every ingredient has a purpose.",
              "Let’s bring these home.",
            ][variant]
          }
        >
          <Pill>Tomorrow · 4 items</Pill>
        </Title>
        {variant === 0 ? (
          <div className="dg-columns wide-left">
            <section>
              <h3>01 / Vegetables</h3>
              <CheckList items={basket.slice(0, 2)} />
              <h3 className="dg-section-label">02 / Spices & pulses</h3>
              <CheckList items={basket.slice(2)} />
              <Cta>Add an item</Cta>
            </section>
            <Box title="Your kitchen has a head start">
              <Package size={35} />
              <p>
                Coconut and rice are already in your pantry. They’re accounted
                for in this list.
              </p>
              <hr />
              <small>FROM YOUR MEAL PLAN</small>
              <Rows
                items={[
                  ["Beans palya", "Tomorrow · lunch", ""],
                  ["Kosambari", "Tomorrow · dinner", ""],
                ]}
              />
            </Box>
          </div>
        ) : variant === 1 ? (
          <div className="dg-three">
            {[
              [
                "Beans palya",
                "Lunch",
                basket.slice(0, 1).concat(basket.slice(2, 3)),
              ],
              [
                "Kosambari",
                "Dinner",
                basket.slice(1, 2).concat(basket.slice(3)),
              ],
              [
                "Pantry refills",
                "Your staples",
                [["Turmeric", "Out of stock", "Choose quantity"]],
              ],
            ].map((r, i) => (
              <Box key={i}>
                <small>{r[1] as string}</small>
                <h2>{r[0] as string}</h2>
                <CheckList items={r[2] as string[][]} />
                <Cta>Review quantities</Cta>
              </Box>
            ))}
          </div>
        ) : (
          <div className="dg-shopping-focus">
            <small>YOUR NEXT MARKET TRIP</small>
            <h2>
              Four things.
              <br />
              Ready when you are.
            </h2>
            <CheckList />
            <div className="dg-purchase-bar">
              <span>
                <strong>Picked it up?</strong>
                <small>Enter what you bought to update the pantry.</small>
              </span>
              <Cta>Record purchase</Cta>
            </div>
          </div>
        )}
      </>
    );
  if (page === "Pantry")
    return (
      <>
        <Title
          eyebrow="WEIGHT JOURNEY / YOUR PANTRY"
          title={
            [
              "Know what’s in your kitchen.",
              "A little kitchen check.",
              "Everything in its place.",
            ][variant]
          }
        >
          <Cta>Add pantry item</Cta>
        </Title>
        {variant === 0 ? (
          <>
            <div className="dg-search">
              <Search size={16} /> Search your pantry{" "}
              <span className="dg-search-end">All categories ▾</span>
            </div>
            <div className="dg-ledger">
              <div>
                <strong>Ingredient</strong>
                <strong>Quantity</strong>
                <strong>Status</strong>
                <strong />
              </div>
              {[
                ["Rice", "750 g", "In stock"],
                ["Coconut", "100 g", "In stock"],
                ["Cucumber", "50 g", "Running low"],
                ["Turmeric", "0 g", "Empty"],
              ].map((r) => (
                <div key={r[0]}>
                  <span>{r[0]}</span>
                  <span>{r[1]}</span>
                  <Pill>{r[2]}</Pill>
                  <span>Edit ↗</span>
                </div>
              ))}
            </div>
            <div className="dg-inline-assistant">
              <Sparkles size={19} />
              <span>“Homer, the turmeric is empty.”</span>
              <small>Keep your pantry updated in conversation.</small>
            </div>
          </>
        ) : variant === 1 ? (
          <div className="dg-board">
            {[
              [
                "In stock",
                [
                  ["Rice", "Grains & pulses", "750 g"],
                  ["Coconut", "Staples", "100 g"],
                ],
              ],
              ["Running low", [["Cucumber", "Vegetables", "50 g"]]],
              ["Empty", [["Turmeric", "Spices", "0 g"]]],
            ].map((r, i) => (
              <section key={i}>
                <h3>
                  <i />
                  {r[0] as string}
                </h3>
                <Box>
                  <Rows items={r[1] as string[][]} />
                  <Cta>{i === 2 ? "Add to grocery list" : "Update stock"}</Cta>
                </Box>
              </section>
            ))}
          </div>
        ) : (
          <div className="dg-three">
            {[
              [
                "The vegetable drawer",
                "Cucumber · green beans",
                "2 ingredients",
              ],
              ["Everyday staples", "Rice · moong dal", "2 ingredients"],
              [
                "The spice shelf",
                "Turmeric · mustard seeds",
                "1 refill needed",
              ],
            ].map((r, i) => (
              <Box key={r[0]}>
                <div className={"dg-shelf-art shelf-" + i}>
                  <Package size={45} />
                </div>
                <small>{r[2]}</small>
                <h2>{r[0]}</h2>
                <p>{r[1]}</p>
                <Cta>Open shelf</Cta>
              </Box>
            ))}
          </div>
        )}
      </>
    );
  if (page === "Timetable")
    return (
      <>
        <Title
          eyebrow="WEIGHT JOURNEY / YOUR DAILY RHYTHM"
          title={
            [
              "Make room for a good day.",
              "A little structure. Plenty of life.",
              "Just the next good thing.",
            ][variant]
          }
        >
          <Pill>Wednesday, 23 September</Pill>
        </Title>
        {variant === 0 ? (
          <div className="dg-columns wide-left">
            <DailyPlan />
            <aside>
              <Box title="A little preparation">
                <p>Soak the rice for tomorrow’s neer dosa.</p>
                <p>Pick up green beans on your way home.</p>
                <Cta>Add a reminder</Cta>
              </Box>
              <p className="dg-soft-note">Leave some breathing room.</p>
            </aside>
          </div>
        ) : variant === 1 ? (
          <CalendarGrid />
        ) : (
          <div className="dg-focus-layout">
            <section className="dg-now-card">
              <small>UP NEXT / 18:00</small>
              <div className="dg-now-orbit">
                <Leaf size={45} />
              </div>
              <h2>
                Step outside.
                <br />
                Take your time.
              </h2>
              <p>A gentle walk · 20 minutes</p>
              <Cta>Mark complete</Cta>
            </section>
            <Box title="The rest of your day">
              <Rows
                items={[
                  ["19:30", "Dinner · beans palya & dal", ""],
                  ["20:30", "Prepare tomorrow’s breakfast", ""],
                  ["22:00", "A little time to unwind", ""],
                ]}
              />
              <Cta>Adjust your day</Cta>
            </Box>
          </div>
        )}
      </>
    );
  return (
    <>
      <Title
        eyebrow="WEIGHT JOURNEY / FOOD PREFERENCES"
        title={
          [
            "A kitchen that feels like you.",
            "Let’s make this personal.",
            "Your kitchen notebook.",
          ][variant]
        }
      >
        <Pill>Your choices, always editable</Pill>
      </Title>
      {variant === 0 ? (
        <>
          <div className="dg-passport">
            <span className="dg-person">
              <Leaf size={34} />
            </span>
            <div>
              <small>FOOD ROOTS</small>
              <h2>South Indian. Mangalorean.</h2>
              <p>Familiar meals, your way.</p>
            </div>
          </div>
          <div className="dg-three">
            {[
              [
                "Food preference",
                "Choose vegetarian, eggs, or a wider range of meals.",
              ],
              [
                "Ingredient exclusions",
                "Keep the ingredients you avoid out of suggestions.",
              ],
              ["Personal goals", "Add a goal and notes when you’re ready."],
            ].map((r) => (
              <Box key={r[0]} title={r[0]}>
                <p>{r[1]}</p>
                <Cta>Edit preference</Cta>
              </Box>
            ))}
          </div>
        </>
      ) : variant === 1 ? (
        <div className="dg-guided">
          <div className="dg-stepper">
            <strong>01 / Food</strong>
            <span>02 / Exclusions</span>
            <span>03 / Goals</span>
          </div>
          <h2>What feels right for your table?</h2>
          <p>Choose the food ideas you want to see.</p>
          {[
            "Vegetarian",
            "Vegetarian with eggs",
            "Vegetarian, eggs, fish & chicken",
          ].map((v, i) => (
            <div className="dg-radio-option" key={v}>
              <span className="dg-box-check">
                {i === 0 && <Check size={13} />}
              </span>
              <strong>{v}</strong>
            </div>
          ))}
          <Cta>Continue to exclusions</Cta>
        </div>
      ) : (
        <div className="dg-settings-layout">
          <aside>
            {[
              "Food & culture",
              "Ingredients to avoid",
              "Personal goals",
              "Kitchen notes",
            ].map((v, i) => (
              <div className={i === 0 ? "selected" : ""} key={v}>
                {v}
                <ChevronRight size={13} />
              </div>
            ))}
          </aside>
          <section>
            <h2>Food & culture</h2>
            <p>Keep the familiar things close.</p>
            <small>CUISINE</small>
            <div className="dg-faux-input">South Indian · Mangalorean</div>
            <small>FOOD PREFERENCE</small>
            <div className="dg-faux-input">
              Choose a preference <ChevronRight size={14} />
            </div>
            <small>YOUR NOTES</small>
            <div className="dg-writing-prompt">
              A place for your routines and favourites…
            </div>
            <Cta>Save preferences</Cta>
          </section>
        </div>
      )}
    </>
  );
}

type Selection = { layout: number; theme: number };
function readSelections(): Partial<Record<Page, Selection>> {
  try {
    const raw = JSON.parse(
      localStorage.getItem("homer-template-selections-v1") || "{}",
    );
    return Object.fromEntries(
      Object.entries(raw).filter(
        ([p, v]) =>
          pages.includes(p as Page) &&
          typeof v === "object" &&
          v !== null &&
          [0, 1, 2].includes((v as Selection).layout) &&
          [0, 1, 2].includes((v as Selection).theme),
      ),
    );
  } catch {
    return {};
  }
}
const labels: Partial<Record<Page, string>> = {
  Wellness: "Journey overview",
  Progress: "Weight tracking",
  Meals: "Meal planner",
  Profile: "Memory & profile",
  Chat: "Homer chat",
};
const flows: Record<string, string[]> = {
  Wellness: ["Check in", "Plan meals", "Review groceries", "Follow your day"],
  Progress: ["Log a weight", "Add a note", "Review the trend", "Edit an entry"],
  Meals: [
    "Choose a date",
    "Pick recipes",
    "Adjust servings",
    "Build groceries",
  ],
  Recipes: [
    "Browse or search",
    "Read the recipe",
    "Choose a meal slot",
    "Add to your plan",
  ],
  Groceries: [
    "Review ingredients",
    "Check pantry",
    "Record a purchase",
    "Update stock",
  ],
  Pantry: [
    "Find an ingredient",
    "Edit quantity",
    "Mark low or empty",
    "See the restock list",
  ],
  Timetable: [
    "Choose a day",
    "Add an activity",
    "Adjust the time",
    "Mark complete",
  ],
  "Food preferences": [
    "Choose your diet",
    "Add exclusions",
    "Set a personal goal",
    "Review meal ideas",
  ],
  Chat: [
    "Ask Homer",
    "Review the response",
    "Open the related page",
    "Continue the conversation",
  ],
  Money: [
    "Import or add",
    "Review transactions",
    "Explore categories",
    "Check your plan",
  ],
  Jobs: [
    "Find opportunities",
    "Inspect evidence",
    "Save a shortlist",
    "Prepare an application",
  ],
  Applications: [
    "Choose a role",
    "Tailor a draft",
    "Review changes",
    "Approve & export",
  ],
  Learning: [
    "Choose a topic",
    "Start a session",
    "Reflect on progress",
    "Plan a revision",
  ],
  Journal: [
    "Choose a date",
    "Write freely",
    "Add a feeling",
    "Revisit your entries",
  ],
  Profile: [
    "Add your information",
    "Attach sources",
    "Confirm facts",
    "Edit or forget",
  ],
  Settings: [
    "Choose a section",
    "Review preferences",
    "Connect a service",
    "Save changes",
  ],
};
function LayoutSketch({ variant }: { variant: number }) {
  return (
    <span className={"ts-sketch sketch-" + variant} aria-hidden="true">
      <i />
      <span>
        <b />
        <em />
        <span>
          <i />
          <i />
          <i />
        </span>
        <em />
      </span>
    </span>
  );
}
export function DesignGallery() {
  const [saved, setSaved] = useState(readSelections);
  const [page, setPage] = useState<Page>("Wellness"),
    [variant, setVariant] = useState(saved.Wellness?.layout ?? 0),
    [theme, setTheme] = useState(saved.Wellness?.theme ?? 1);
  const [mobile, setMobile] = useState(false),
    [notice, setNotice] = useState(""),
    [summary, setSummary] = useState(false);
  const count = Object.keys(saved).length;
  const changePage = (p: Page) => {
    setPage(p);
    setVariant(saved[p]?.layout ?? 0);
    setTheme(saved[p]?.theme ?? theme);
    setNotice("");
  };
  const save = () => {
    const next = { ...saved, [page]: { layout: variant, theme } };
    try {
      localStorage.setItem(
        "homer-template-selections-v1",
        JSON.stringify(next),
      );
      setSaved(next);
      setNotice(
        `${labels[page] || page}: ${directions[page][variant]} selected. ${count + (saved[page] ? 0 : 1)} of ${pages.length} pages chosen.`,
      );
    } catch {
      setNotice(
        "Your browser could not save the selection. Please download your choices.",
      );
      setSaved(next);
    }
  };
  const download = () => {
    const text = [
      "HOMER — My template choices",
      "Home: preserve the existing Hi Homer page.",
      "These choices are a design brief, not authorization to change my records.",
      "",
      ...pages.map((p) =>
        saved[p]
          ? `${labels[p] || p}: ${directions[p][saved[p]!.layout]} / ${themes[saved[p]!.theme]}\n  Flow: ${flows[p].join(" → ")}`
          : `${labels[p] || p}: not chosen yet`,
      ),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "homer-my-template-choices.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="template-studio">
      <header className="ts-topbar">
        <a className="ts-brand" href="#Today">
          <span>✳</span> HOMER <i>/</i>
          <small>DESIGN STUDIO</small>
        </a>
        <div>
          <span className="ts-status-dot" /> CONCEPT COLLECTION{" "}
          <a href="#Today">
            <ArrowLeft size={14} /> Back to Homer
          </a>
        </div>
      </header>
      <div className="ts-intro">
        <div>
          <span className="ts-eyebrow">
            A MORE CONSIDERED EVERYDAY / COLLECTION 01
          </span>
          <h1>
            Your space.
            <br />
            <em>Your point of view.</em>
          </h1>
          <p>
            Choose how each part of Homer should feel and work.
            <br />
            Three distinct layouts per page. Every detail open to your
            direction.
          </p>
        </div>
        <div className="ts-intro-aside">
          <span className="ts-collection-number">
            48<span>LAYOUT STUDIES</span>
          </span>
          <div>
            <span>16 pages</span>
            <span>3 visual styles</span>
            <span>1 familiar home, preserved</span>
          </div>
        </div>
      </div>
      <div className="ts-workspace">
        <aside className="ts-navigation">
          <div className="ts-nav-title">
            <span>EXPLORE THE PAGES</span>
            <small>
              {count}/{pages.length} chosen
            </small>
          </div>
          <div className="ts-nav-progress">
            <i style={{ width: `${(count / pages.length) * 100}%` }} />
          </div>
          <nav aria-label="Template pages">
            {pages.map((p, i) => {
              const Icon = icons[p];
              return (
                <div key={p}>
                  {[0, 8, 9, 11, 13, 14].includes(i) && (
                    <span className="ts-nav-group">
                      {
                        (
                          {
                            0: "YOUR WEIGHT JOURNEY",
                            8: "YOUR COMPANION",
                            9: "CAREER & EVERYDAY",
                            11: "YOUR WORK",
                            13: "PERSONAL SPACE",
                            14: "YOUR INFORMATION",
                          } as Record<number, string>
                        )[i]
                      }
                    </span>
                  )}
                  <button
                    className={p === page ? "active" : ""}
                    aria-current={p === page ? "page" : undefined}
                    onClick={() => changePage(p)}
                  >
                    <Icon size={16} />
                    <span>{labels[p] || p}</span>
                    {saved[p] && <Check size={13} />}
                  </button>
                </div>
              );
            })}
          </nav>
          <div className="ts-home-note">
            <span>✳</span>
            <p>Your “Hi Homer” home stays just as you like it.</p>
          </div>
          <button
            className="ts-review-button"
            onClick={() => setSummary(!summary)}
          >
            {summary ? "Hide" : "Review"} my choices <ArrowRight size={15} />
          </button>
        </aside>
        <main className="ts-main">
          <div className="ts-page-heading">
            <div>
              <span className="ts-eyebrow">
                {String(pages.indexOf(page) + 1).padStart(2, "0")} /{" "}
                {page === "Wellness"
                  ? "YOUR JOURNEY STARTS HERE"
                  : "FIND YOUR FAVOURITE"}
              </span>
              <h2>{labels[page] || page}</h2>
            </div>
            <span className="ts-step-hint">
              01 Choose a layout <span>→</span> 02 Pick a style <span>→</span>{" "}
              03 Save
            </span>
          </div>
          <div
            className="ts-layout-options"
            role="group"
            aria-label={`Layout templates for ${page}`}
          >
            {directions[page].map((title, i) => (
              <button
                key={title}
                className={variant === i ? "chosen" : ""}
                aria-pressed={variant === i}
                onClick={() => {
                  setVariant(i);
                  setNotice("");
                }}
              >
                <LayoutSketch variant={i} />
                <div>
                  <small>LAYOUT 0{i + 1}</small>
                  <strong>{title}</strong>
                  <p>{descriptions[page][i]}</p>
                </div>
                <span className="ts-choice-check">
                  {variant === i ? (
                    <Check size={12} />
                  ) : (
                    String(i + 1).padStart(2, "0")
                  )}
                </span>
              </button>
            ))}
          </div>
          <div className="ts-preview-toolbar">
            <div
              className="ts-theme-options"
              role="group"
              aria-label="Preview visual style"
            >
              {themes.map((t, i) => (
                <button
                  key={t}
                  aria-pressed={theme === i}
                  className={theme === i ? "selected" : ""}
                  onClick={() => setTheme(i)}
                >
                  <i className={"swatch-" + i} />
                  {t}
                </button>
              ))}
            </div>
            <div
              className="ts-device-options"
              role="group"
              aria-label="Preview size"
            >
              <button
                aria-label="Desktop preview"
                aria-pressed={!mobile}
                onClick={() => setMobile(false)}
              >
                <Monitor size={16} />
              </button>
              <button
                aria-label="Mobile preview"
                aria-pressed={mobile}
                onClick={() => setMobile(true)}
              >
                <Smartphone size={16} />
              </button>
            </div>
          </div>
          <div className={"ts-preview-stage" + (mobile ? " show-mobile" : "")}>
            <div className="ts-browser-chrome">
              <span>
                <i />
                <i />
                <i />
              </span>
              <span>HOMER / {labels[page] || page}</span>
              <span>SAMPLE CONTENT</span>
            </div>
            <div className={`dg-preview direction-${theme} layout-${variant}`}>
              <div className="dg-mini-nav">
                <strong>
                  H<span>OMER</span>
                </strong>
                {[Leaf, Briefcase, Wallet, BookOpen, NotebookPen].map(
                  (Icon, i) => (
                    <span className={i === 0 ? "active" : ""} key={i}>
                      <Icon size={17} />
                    </span>
                  ),
                )}
                <i />
                <Settings size={17} />
              </div>
              <div className="dg-screen">
                <Preview page={page} variant={variant} />
                <div className="dg-screen-note">
                  DESIGN CONCEPT · ILLUSTRATIVE SAMPLE CONTENT
                </div>
              </div>
            </div>
          </div>
          <div className="ts-preview-caption">
            <span>
              <span /> {directions[page][variant]} / {themes[theme]}
            </span>
            <small>Layout preview. Sample numbers and content.</small>
          </div>
          <section className="ts-flow">
            <div>
              <span className="ts-eyebrow">HOW THIS PAGE WOULD WORK</span>
              <h3>A complete path, from start to finish.</h3>
            </div>
            <ol>
              {flows[page].map((step, i) => (
                <li key={step}>
                  <span>0{i + 1}</span>
                  {step}
                  {i < 3 && <ArrowRight size={14} />}
                </li>
              ))}
            </ol>
          </section>
          <div className="ts-selection-bar">
            <div>
              <strong>{directions[page][variant]}</strong>
              <p>{descriptions[page][variant]}</p>
            </div>
            <button onClick={save}>
              {saved[page]?.layout === variant &&
              saved[page]?.theme === theme ? (
                <>
                  <Check size={17} /> Selected for this page
                </>
              ) : (
                <>
                  Choose this template <ArrowRight size={17} />
                </>
              )}
            </button>
          </div>
          {notice && (
            <p className="ts-notice" role="status">
              <Check size={16} />
              {notice}
            </p>
          )}
          {summary && (
            <section className="ts-summary" aria-label="Your template choices">
              <div>
                <h2>Your design brief</h2>
                <button
                  aria-label="Close choices"
                  onClick={() => setSummary(false)}
                >
                  <X size={19} />
                </button>
              </div>
              <p>
                Mix layouts and styles across pages, or keep one style
                throughout.
              </p>
              {pages.map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    changePage(p);
                    setSummary(false);
                    window.scrollTo({ top: 200, behavior: "smooth" });
                  }}
                >
                  <span>{labels[p] || p}</span>
                  <strong>
                    {saved[p]
                      ? `${directions[p][saved[p]!.layout]} · ${themes[saved[p]!.theme]}`
                      : "Not chosen yet"}
                  </strong>
                  <ChevronRight size={14} />
                </button>
              ))}
              <button className="ts-download" onClick={download}>
                <Download size={16} /> Download my choices
              </button>
            </section>
          )}
          <footer className="ts-footer">
            <span>Preview first. Build from your choices.</span>
            <button onClick={download}>
              <Download size={14} /> Download choices ({count}/{pages.length})
            </button>
            <p>
              Selections stay in this browser. Template controls illustrate the
              proposed experience; they do not change your live data.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
