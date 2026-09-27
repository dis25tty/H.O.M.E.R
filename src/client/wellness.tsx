import React, { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Leaf,
  Plus,
  Send,
  ShoppingBasket,
  Sparkles,
  TrendingDown,
  Utensils,
  X,
} from "lucide-react";
import { api } from "./api";
import { mealSlots, type Recipe } from "../shared/recipes";
import "./wellness.css";
type Row = Record<string, any>;
type State = {
  preferences: Row;
  weights: Row[];
  pantry: Row[];
  meals: Row[];
  routine: Row[];
  recipes: (Recipe & { allowed: boolean })[];
  shopping: { items: Row[]; manual: Row[]; plannedMeals: number };
};
const tabs = [
  "Overview",
  "Progress",
  "Meals",
  "Recipes",
  "Groceries",
  "Pantry",
  "Timetable",
  "Preferences",
];
const units = ["g", "kg", "ml", "l", "piece"];
const categories = [
  "Vegetables",
  "Fruit",
  "Grains & pulses",
  "Spices & staples",
  "Protein & dairy",
  "Other",
];
const mealTimes: Record<string, string> = {
  Breakfast: "08:00",
  Lunch: "13:00",
  Snack: "16:30",
  Dinner: "19:30",
};
function shiftDate(date: string, delta: number) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}
function dateLabel(date: string) {
  return new Date(date + "T12:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
function Choice({
  label,
  name,
  values,
  value,
}: {
  label: string;
  name: string;
  values: readonly string[];
  value?: string;
}) {
  return (
    <Field label={label}>
      <select name={name} defaultValue={value}>
        {values.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </Field>
  );
}
function NoData({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="journey-empty">
      <Leaf size={25} />
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
function WeightChart({
  weights,
  goal,
}: {
  weights: Row[];
  goal: number | null;
}) {
  if (!weights.length)
    return (
      <NoData title="Your first step starts here">
        Log a weight to begin your personal progress chart. Only your real
        entries will appear here.
      </NoData>
    );
  const values = weights.map((w) => w.kg),
    min = Math.min(...values, ...(goal ? [goal] : [])) - 1,
    max = Math.max(...values, ...(goal ? [goal] : [])) + 1;
  const start = Date.parse(weights[0].date),
    end = Date.parse(weights.at(-1)!.date);
  const x = (date: string) =>
    weights.length === 1
      ? 310
      : 52 + ((Date.parse(date) - start) / Math.max(1, end - start)) * 530;
  const y = (kg: number) => 160 - ((kg - min) / (max - min)) * 130;
  const points = weights.map((w) => `${x(w.date)},${y(w.kg)}`).join(" ");
  return (
    <div className="weight-chart">
      <svg
        viewBox="0 0 620 200"
        role="img"
        aria-label={`Weight history: ${weights.map((w) => `${w.date}: ${w.kg} kg`).join(", ")}${goal ? `. Goal: ${goal} kg` : ""}`}
      >
        {[0, 1, 2, 3].map((i) => {
          const kg = min + ((max - min) * i) / 3;
          return (
            <g key={i}>
              <line
                x1="52"
                x2="590"
                y1={y(kg)}
                y2={y(kg)}
                className="chart-grid"
              />
              <text x="0" y={y(kg) + 4}>
                {kg.toFixed(1)}
              </text>
            </g>
          );
        })}
        {goal && (
          <g>
            <line
              x1="52"
              x2="590"
              y1={y(goal)}
              y2={y(goal)}
              className="chart-goal"
            />
            <text x="535" y={y(goal) - 7}>
              Goal
            </text>
          </g>
        )}
        {weights.length > 1 && (
          <polygon points={`52,160 ${points} 582,160`} className="chart-fill" />
        )}
        <polyline points={points} className="chart-line" />
        {weights.map((w) => (
          <circle
            key={w.id}
            cx={x(w.date)}
            cy={y(w.kg)}
            r="4"
            className="chart-point"
          >
            <title>
              {w.date}: {w.kg} kg
            </title>
          </circle>
        ))}
        <text x="52" y="191">
          {dateLabel(weights[0].date)}
        </text>
        {weights.length > 1 && (
          <text x="582" y="191" textAnchor="end">
            {dateLabel(weights.at(-1)!.date)}
          </text>
        )}
      </svg>
    </div>
  );
}
export function Wellness({ today }: { today: string }) {
  const [date, setDate] = useState(today),
    [tab, setTab] = useState("Overview"),
    [data, setData] = useState<State | null>(null);
  const [loadedDate, setLoadedDate] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [editor, setEditor] = useState<{ kind: string; item?: Row } | null>(
      null,
    ),
    [query, setQuery] = useState(""),
    [reply, setReply] = useState(""),
    [search, setSearch] = useState("");
  const version = useRef(0);
  async function refresh() {
    const id = ++version.current;
    const result = await api("/wellness?date=" + date);
    if (id === version.current) {
      setData(result);
      setLoadedDate(date);
    }
  }
  useEffect(() => {
    if (editor)
      document
        .querySelector(".journey-editor")
        ?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [editor]);
  useEffect(() => {
    const id = ++version.current;
    api("/wellness?date=" + date)
      .then((result) => {
        if (id === version.current) {
          setData(result);
          setLoadedDate(date);
        }
      })
      .catch((e) => {
        if (id === version.current) setError(e.message);
      });
    return () => {
      version.current++;
    };
  }, [date]);
  async function mutate(
    path: string,
    body?: unknown,
    method = "POST",
    message = "Saved to your journey",
  ) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await api("/wellness/" + path, body, method);
      await refresh();
      setNotice(message);
      setEditor(null);
      return result;
    } catch (e) {
      setError((e as Error).message);
      return null;
    } finally {
      setBusy(false);
    }
  }
  async function ask(text: string) {
    if (!text.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await api("/chat", { text });
      setReply(result.reply);
      setQuery("");
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function remove(kind: string, item: Row) {
    setEditor({ kind: "delete", item: { ...item, recordKind: kind } });
  }
  if (!data)
    return (
      <section className="panel padded" role="status">
        {error || "Opening your journey…"}
        {error && (
          <button
            className="button"
            onClick={() => void refresh().catch((e) => setError(e.message))}
          >
            Try again
          </button>
        )}
      </section>
    );
  const selectedMeals = data.meals.filter((m) => m.date === date),
    activities = data.routine.filter((r) => r.date === date);
  const latest = data.weights.at(-1),
    first = data.weights[0],
    change = latest && first ? latest.kg - first.kg : 0;
  const shopping = [...data.shopping.items, ...data.shopping.manual];
  const low = data.pantry.filter((p) => p.low || p.quantity === 0);
  const recipe = (id: string) => data.recipes.find((r) => r.id === id);
  const active = editor?.item || {};
  const disabled = busy || loadedDate !== date;
  function edit(kind: string, item?: Row) {
    setError("");
    setEditor({ kind, item });
  }
  const timeline: Row[] = [
    ...selectedMeals.map((m) => ({
      ...m,
      time: mealTimes[m.slot],
      title: recipe(m.recipeId)?.name,
      type: m.slot,
      isMeal: true,
    })),
    ...activities,
  ].sort((a, b) => a.time.localeCompare(b.time));
  const done = timeline.filter((t) => t.done).length;
  const formSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    if (editor?.kind === "weight")
      void mutate("weights", { ...f, kg: Number(f.kg) });
    if (editor?.kind === "pantry")
      void mutate("pantry", {
        ...f,
        quantity: Number(f.quantity),
        low: f.low === "on",
      });
    if (editor?.kind === "grocery")
      void mutate("groceries", { ...f, date, quantity: Number(f.quantity) });
    if (editor?.kind === "buy")
      void mutate(
        "buy",
        {
          name: active.name,
          category: active.category,
          ...f,
          quantity: Number(f.quantity),
          ...(active.id ? { groceryId: active.id } : {}),
        },
        "POST",
        "Purchase added to your pantry",
      );
    if (editor?.kind === "meal")
      void mutate("meals", {
        ...f,
        servings: Number(f.servings),
        done: active.done || false,
      });
    if (editor?.kind === "routine")
      void mutate(
        "routine" + (active.id ? "/" + active.id : ""),
        { ...f, minutes: Number(f.minutes), done: active.done || false },
        active.id ? "PUT" : "POST",
      );
    if (editor?.kind === "preferences")
      void mutate(
        "preferences",
        { ...f, goalKg: f.goalKg ? Number(f.goalKg) : null },
        "PUT",
      );
    if (editor?.kind === "delete")
      void mutate(
        active.recordKind + "/" + active.id,
        {},
        "DELETE",
        "Entry removed",
      );
  };
  const chart = (
    <section className="journey-card progress-card">
      <div className="journey-card-heading">
        <div>
          <span className="journey-kicker">THE BIG PICTURE</span>
          <h2>A little progress, over time.</h2>
        </div>
        <TrendingDown size={22} />
      </div>
      <div className="weight-stats">
        <div>
          <span>Latest weight</span>
          <strong>
            {latest ? latest.kg : "—"} <small>kg</small>
          </strong>
        </div>
        <div>
          <span>Since your first entry</span>
          <strong>
            {data.weights.length > 1
              ? `${change > 0 ? "+" : ""}${change.toFixed(1)}`
              : "—"}{" "}
            <small>kg</small>
          </strong>
        </div>
        <div>
          <span>Your goal</span>
          <strong>
            {data.preferences.goalKg || "—"} <small>kg</small>
          </strong>
        </div>
      </div>
      <WeightChart weights={data.weights} goal={data.preferences.goalKg} />
      <div className="journey-card-foot">
        <span>
          {latest
            ? `Last logged ${dateLabel(latest.date)}`
            : "One entry is a beginning."}
        </span>
        <button className="journey-link" onClick={() => edit("weight")}>
          Log weight <Plus size={15} />
        </button>
      </div>
    </section>
  );
  const timetable = (
    <section className="journey-card">
      <div className="journey-card-heading">
        <div>
          <span className="journey-kicker">A DAY WITH INTENTION</span>
          <h2>Your daily rhythm</h2>
        </div>
        <button
          className="icon-button"
          aria-label="Add activity"
          onClick={() => edit("routine")}
        >
          <Plus size={19} />
        </button>
      </div>
      {timeline.length ? (
        <div className="journey-timeline">
          {timeline.map((t) => (
            <div key={t.id} className={t.done ? "is-done" : ""}>
              <time>{t.time}</time>
              <button
                className="journey-check"
                aria-label={`${t.done ? "Unmark" : "Complete"} ${t.title}`}
                aria-pressed={t.done}
                disabled={disabled}
                onClick={() =>
                  void mutate(
                    t.isMeal ? "meals" : "routine/" + t.id,
                    { ...t, done: !t.done },
                    t.isMeal ? "POST" : "PUT",
                    t.done ? "Marked as planned" : "Marked complete",
                  )
                }
              >
                {t.done && <Check size={13} />}
              </button>
              <span>
                <strong>{t.title}</strong>
                <small>
                  {t.type}
                  {t.minutes ? ` · ${t.minutes} min` : ""}
                </small>
              </span>
              <button
                className="journey-link"
                onClick={() => edit(t.isMeal ? "meal" : "routine", t)}
              >
                Edit
              </button>
            </div>
          ))}
        </div>
      ) : (
        <NoData title="Make room for your day">
          Plan a meal or add a walk, a break, or your own daily ritual.
        </NoData>
      )}
      <div className="journey-card-foot">
        <span>
          {done} of {timeline.length} complete
        </span>
        <button className="journey-link" onClick={() => edit("routine")}>
          Add an activity <Plus size={15} />
        </button>
      </div>
    </section>
  );
  return (
    <div className="wellness">
      <div className="journey-toolbar">
        <div
          className="journey-tabs"
          role="navigation"
          aria-label="Weight journey sections"
        >
          {tabs.map((t) => (
            <button
              key={t}
              aria-current={t === tab ? "page" : undefined}
              className={t === tab ? "selected" : ""}
              onClick={() => {
                setTab(t);
                setEditor(null);
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="journey-date">
          <button
            aria-label="Previous day"
            disabled={busy}
            onClick={() => setDate(shiftDate(date, -1))}
          >
            <ChevronLeft size={17} />
          </button>
          <input
            aria-label="Journey date"
            type="date"
            value={date}
            disabled={busy}
            onChange={(e) => {
              if (e.target.value) setDate(e.target.value);
            }}
          />
          <button
            aria-label="Next day"
            disabled={busy}
            onClick={() => setDate(shiftDate(date, 1))}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="notice" role="status">
          <Check size={16} />
          {notice}
          <button
            aria-label="Dismiss journey notice"
            onClick={() => setNotice("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {loadedDate !== date && <p role="status">Loading your selected day…</p>}
      {editor && (
        <section
          className="journey-card journey-editor"
          aria-label="Journey editor"
        >
          <div className="journey-card-heading">
            <h2>
              {
                {
                  weight: active.id
                    ? "Edit your weight"
                    : "A moment to check in",
                  pantry: active.id
                    ? "Update pantry item"
                    : "Add to your pantry",
                  grocery: "Add to your shopping list",
                  buy: `Restock ${active.name}`,
                  meal: "Make a meal plan",
                  routine: "Make time for yourself",
                  preferences: "Your journey, your preferences",
                  delete: "Remove this entry?",
                }[editor.kind]
              }
            </h2>
            <button
              className="icon-button"
              aria-label="Close journey editor"
              onClick={() => setEditor(null)}
            >
              <X size={18} />
            </button>
          </div>
          <form
            key={editor.kind + (active.id || active.recipeId || "")}
            onSubmit={formSubmit}
          >
            <fieldset disabled={disabled}>
              <div className="form-grid">
                {editor.kind === "weight" && (
                  <>
                    <Field label="Weight date">
                      <input
                        name="date"
                        type="date"
                        max={today}
                        defaultValue={
                          active.date || (date > today ? today : date)
                        }
                        required
                      />
                    </Field>
                    <Field label="Weight (kg)">
                      <input
                        name="kg"
                        type="number"
                        min="20"
                        max="400"
                        step="0.1"
                        defaultValue={active.kg}
                        placeholder="e.g. 72.5"
                        required
                        autoFocus
                      />
                    </Field>
                    <Field label="A note, if you like">
                      <input
                        name="note"
                        maxLength={500}
                        defaultValue={active.note}
                        placeholder="How are you feeling?"
                      />
                    </Field>
                  </>
                )}
                {["pantry", "grocery", "buy"].includes(editor.kind) && (
                  <>
                    {editor.kind !== "buy" && (
                      <Field label="Item name">
                        <input
                          name="name"
                          defaultValue={active.name}
                          readOnly={!!active.id}
                          placeholder="e.g. turmeric"
                          maxLength={80}
                          required
                        />
                      </Field>
                    )}
                    <Field
                      label={
                        editor.kind === "buy"
                          ? "Quantity purchased"
                          : "Quantity"
                      }
                    >
                      <input
                        name="quantity"
                        type="number"
                        step="0.1"
                        min={editor.kind === "pantry" ? 0 : 0.1}
                        max="100000"
                        defaultValue={active.quantity || ""}
                        required
                      />
                    </Field>
                    <Choice
                      label="Unit"
                      name="unit"
                      values={units}
                      value={active.unit || "g"}
                    />
                    {editor.kind !== "buy" && (
                      <Choice
                        label="Category"
                        name="category"
                        values={categories}
                        value={active.category || "Vegetables"}
                      />
                    )}{" "}
                    {editor.kind === "pantry" && (
                      <label className="journey-checkbox">
                        <input
                          type="checkbox"
                          name="low"
                          defaultChecked={active.low}
                        />{" "}
                        Running low — add to restock list
                      </label>
                    )}
                  </>
                )}
                {editor.kind === "meal" && (
                  <>
                    <Field label="Meal date">
                      <input
                        name="date"
                        type="date"
                        readOnly={!!active.id}
                        defaultValue={active.date || date}
                        required
                      />
                    </Field>
                    <Choice
                      label="Meal"
                      name="slot"
                      values={active.id ? [active.slot] : mealSlots}
                      value={active.slot}
                    />
                    <Field label="Recipe">
                      <select
                        name="recipeId"
                        defaultValue={active.recipeId}
                        required
                      >
                        {data.recipes
                          .filter((r) => r.allowed)
                          .map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                      </select>
                    </Field>
                    <Field label="Servings to prepare">
                      <input
                        name="servings"
                        type="number"
                        min="0.5"
                        max="12"
                        step="0.5"
                        defaultValue={active.servings || 1}
                        required
                      />
                    </Field>
                    <p className="fine">
                      One recipe per meal slot. Saving replaces that slot’s
                      recipe. Pairing ideas are shown in Recipes.
                    </p>
                  </>
                )}
                {editor.kind === "routine" && (
                  <>
                    <Field label="Activity date">
                      <input
                        type="date"
                        name="date"
                        defaultValue={active.date || date}
                        required
                      />
                    </Field>
                    <Field label="Time">
                      <input
                        type="time"
                        name="time"
                        defaultValue={active.time || "07:00"}
                        required
                      />
                    </Field>
                    <Field label="Activity">
                      <input
                        name="title"
                        maxLength={120}
                        defaultValue={active.title}
                        placeholder="A walk by the sea"
                        required
                      />
                    </Field>
                    <Field label="Minutes">
                      <input
                        name="minutes"
                        type="number"
                        min="0"
                        max="1440"
                        defaultValue={active.minutes ?? 20}
                        required
                      />
                    </Field>
                    <Choice
                      label="Activity type"
                      name="type"
                      values={["Movement", "Meal", "Rest", "Other"]}
                      value={active.type}
                    />
                  </>
                )}
                {editor.kind === "preferences" && (
                  <>
                    <Field label="Food preference">
                      <select name="diet" defaultValue={data.preferences.diet}>
                        <option value="unspecified">
                          Not chosen yet · show all ideas
                        </option>
                        <option value="vegetarian">Vegetarian</option>
                        <option value="eggs">Vegetarian with eggs</option>
                        <option value="all">
                          Vegetarian, eggs, fish and chicken
                        </option>
                      </select>
                    </Field>
                    <Field label="Target weight (kg), optional">
                      <input
                        name="goalKg"
                        type="number"
                        min="20"
                        max="400"
                        step="0.1"
                        defaultValue={data.preferences.goalKg || ""}
                      />
                    </Field>
                    <Field label="Ingredients to exclude (comma separated)">
                      <input
                        name="avoid"
                        maxLength={500}
                        defaultValue={data.preferences.avoid}
                        placeholder="e.g. coconut, dairy"
                      />
                    </Field>
                    <Field label="Your personal notes">
                      <textarea
                        name="notes"
                        maxLength={1000}
                        defaultValue={data.preferences.notes}
                        placeholder="Your routines, preferences, or a goal you have chosen"
                      />
                    </Field>
                  </>
                )}
              </div>
              {editor.kind === "delete" && (
                <p>
                  {active.name ||
                    active.title ||
                    (active.kg
                      ? `${active.kg} kg on ${active.date}`
                      : `${active.slot} on ${active.date}`)}{" "}
                  will be removed from your saved journey.
                </p>
              )}
              <button
                className={`button ${editor.kind === "delete" ? "danger" : ""}`}
                type="submit"
              >
                {busy
                  ? "Saving…"
                  : editor.kind === "delete"
                    ? "Remove entry"
                    : editor.kind === "buy"
                      ? "Add purchase to pantry"
                      : "Save to journey"}
              </button>
            </fieldset>
          </form>
        </section>
      )}
      {tab === "Overview" && (
        <>
          <section className="journey-hero">
            <div>
              <span className="journey-kicker">
                <span /> YOUR COASTAL RESET
              </span>
              <h2>
                Feel more like <em>yourself.</em>
              </h2>
              <p>
                Your Mangalorean kitchen belongs in your journey.
                <br />
                Plan familiar meals, make space for movement, and see how far
                you’ve come.
              </p>
              <div className="journey-hero-actions">
                <button className="button" onClick={() => edit("weight")}>
                  <Plus size={16} /> Log your weight
                </button>
                <button
                  className="journey-link"
                  onClick={() => setTab("Meals")}
                >
                  Plan your meals <ArrowRight size={16} />
                </button>
              </div>
            </div>
            <div className="coastal-art" aria-hidden="true">
              <div className="art-orbit" />
              <div className="art-leaf leaf-one" />
              <div className="art-leaf leaf-two" />
              <div className="art-leaf leaf-three" />
              <div className="art-bowl">
                <span />
                <span />
                <span />
                <i />
                <b />
              </div>
              <span className="art-caption">ROOTED IN YOUR ROUTINE</span>
            </div>
          </section>
          <div className="journey-summary">
            <button onClick={() => setTab("Meals")}>
              <span className="summary-icon">
                <Utensils size={19} />
              </span>
              <span>
                <small>Meals planned</small>
                <strong>
                  {selectedMeals.length}
                  <em> / 4 slots</em>
                </strong>
              </span>
              <ArrowRight size={17} />
            </button>
            <button onClick={() => setTab("Groceries")}>
              <span className="summary-icon">
                <ShoppingBasket size={19} />
              </span>
              <span>
                <small>On your shopping list</small>
                <strong>
                  {shopping.length}
                  <em> items</em>
                </strong>
              </span>
              <ArrowRight size={17} />
            </button>
            <button onClick={() => setTab("Timetable")}>
              <span className="summary-icon">
                <Clock size={19} />
              </span>
              <span>
                <small>Your daily rhythm</small>
                <strong>
                  {done}
                  <em> / {timeline.length} complete</em>
                </strong>
              </span>
              <ArrowRight size={17} />
            </button>
          </div>
          <div className="journey-columns">
            {chart}
            {timetable}
          </div>
          <section className="journey-card kitchen-note">
            <div className="summary-icon">
              <Leaf size={23} />
            </div>
            <div>
              <span className="journey-kicker">FROM YOUR KITCHEN</span>
              <h3>
                {low.length
                  ? `${low.length} pantry ${low.length === 1 ? "item needs" : "items need"} a refill.`
                  : "A familiar kitchen. A fresh start."}
              </h3>
              <p>
                {low.length
                  ? low.map((p) => p.name).join(", ") +
                    " — already on your restock list."
                  : "Neer dosa, kosambari, palya and coastal curries. Explore meal ideas and build your own day."}
              </p>
            </div>
            <button
              className="journey-link"
              onClick={() => setTab(low.length ? "Groceries" : "Recipes")}
            >
              {low.length ? "See groceries" : "Explore recipes"}{" "}
              <ArrowRight size={16} />
            </button>
          </section>
        </>
      )}
      {tab === "Progress" && (
        <>
          {chart}
          <section className="journey-card">
            <div className="journey-card-heading">
              <div>
                <span className="journey-kicker">ONE CHECK-IN AT A TIME</span>
                <h2>Your weight history</h2>
              </div>
              <button className="button" onClick={() => edit("weight")}>
                <Plus size={16} /> Log weight
              </button>
            </div>
            {data.weights.length ? (
              <div className="journey-rows">
                {[...data.weights].reverse().map((w) => (
                  <div key={w.id}>
                    <span>
                      <strong>{w.kg} kg</strong>
                      <small>
                        {dateLabel(w.date)} · {w.date.slice(0, 4)}
                        {w.note ? ` · ${w.note}` : ""}
                      </small>
                    </span>
                    <button
                      className="journey-link"
                      onClick={() => edit("weight", w)}
                    >
                      Edit
                    </button>
                    <button
                      className="journey-link"
                      onClick={() => remove("weight", w)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <NoData title="Start where you are">
                Add your first entry whenever you’re ready.
              </NoData>
            )}
          </section>
        </>
      )}
      {tab === "Meals" && (
        <>
          <div className="section-intro">
            <div>
              <h2>Good food, a little planning.</h2>
              <p>
                Plan for {dateLabel(date)}. Ingredients flow straight into your
                grocery list.
              </p>
            </div>
            <button
              className="button secondary"
              onClick={() => setDate(shiftDate(today, 1))}
              disabled={busy}
            >
              Plan tomorrow <ArrowRight size={16} />
            </button>
          </div>
          <div className="meal-grid">
            {mealSlots.map((slot) => {
              const meal = selectedMeals.find((m) => m.slot === slot),
                r = meal && recipe(meal.recipeId);
              return (
                <section className="journey-card meal-card" key={slot}>
                  <div className="journey-card-heading">
                    <span className="journey-kicker">{slot}</span>
                    <span className="fine">{mealTimes[slot]}</span>
                  </div>
                  {r ? (
                    <>
                      <div
                        className={`recipe-art ${r.color}`}
                        aria-hidden="true"
                      >
                        <Utensils size={34} />
                      </div>
                      <h2>{r.name}</h2>
                      <p>
                        {meal.servings}{" "}
                        {meal.servings === 1 ? "serving" : "servings"} ·{" "}
                        {r.minutes} min
                      </p>
                      <label className="journey-checkbox">
                        <input
                          type="checkbox"
                          checked={meal.done}
                          disabled={disabled}
                          onChange={() =>
                            void mutate("meals", { ...meal, done: !meal.done })
                          }
                        />{" "}
                        Meal complete
                      </label>
                      <div className="meal-actions">
                        <button
                          className="journey-link"
                          onClick={() => edit("meal", meal)}
                        >
                          Change meal
                        </button>
                        <button
                          className="journey-link"
                          onClick={() => remove("meal", meal)}
                        >
                          Remove
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="meal-unplanned">
                      <Utensils size={27} />
                      <h3>A little space for {slot.toLowerCase()}.</h3>
                      <button
                        className="button secondary"
                        onClick={() => edit("meal", { slot })}
                      >
                        <Plus size={16} /> Choose a recipe
                      </button>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
          <p className="fine">
            Meal times are suggested anchors. Use Timetable to add your own meal
            times or other activities. Recipes are meal ideas; portions and
            goals are yours to choose.
          </p>
        </>
      )}
      {tab === "Recipes" && (
        <>
          <div className="section-intro">
            <div>
              <span className="journey-kicker">FROM THE KONKAN COAST</span>
              <h2>Comfort food, thoughtfully planned.</h2>
              <p>
                Mangalorean and South Indian favourites for your everyday
                kitchen.
              </p>
            </div>
            <input
              aria-label="Search recipes"
              placeholder="Find a recipe or ingredient…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="recipe-grid">
            {data.recipes
              .filter((r) =>
                `${r.name} ${r.ingredients.map((i) => i.name).join(" ")}`
                  .toLowerCase()
                  .includes(search.toLowerCase()),
              )
              .map((r) => (
                <article className="journey-card recipe-card" key={r.id}>
                  <div className={`recipe-art ${r.color}`} aria-hidden="true">
                    <div className="recipe-plate">
                      <Leaf size={37} />
                    </div>
                    <span>
                      {r.diet === "vegetarian"
                        ? "PLANT-BASED INGREDIENTS"
                        : r.diet.toUpperCase()}
                    </span>
                  </div>
                  <div className="recipe-body">
                    <div className="recipe-meta">
                      <span>
                        <Clock size={13} /> {r.minutes} min*
                      </span>
                      <span>{r.servings} servings</span>
                    </div>
                    <h2>{r.name}</h2>
                    <p>{r.subtitle}</p>
                    <details>
                      <summary>Ingredients & method</summary>
                      <ul>
                        {r.ingredients.map((i) => (
                          <li key={i.name}>
                            {i.quantity} {i.unit} {i.name}
                          </li>
                        ))}
                      </ul>
                      <ol>
                        {r.steps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                      <p>{r.pairing}</p>
                      <small>
                        *Soaking or preparation may take additional time; see
                        the method.
                      </small>
                    </details>
                    <button
                      className="button secondary"
                      disabled={!r.allowed}
                      onClick={() => edit("meal", { recipeId: r.id })}
                    >
                      {r.allowed ? (
                        <>
                          Add to meal plan <Plus size={15} />
                        </>
                      ) : (
                        "Excluded by your preferences"
                      )}
                    </button>
                  </div>
                </article>
              ))}
          </div>
          {!data.recipes.some((r) =>
            `${r.name} ${r.ingredients.map((i) => i.name).join(" ")}`
              .toLowerCase()
              .includes(search.toLowerCase()),
          ) && (
            <NoData title="No recipes found">
              Try a different dish or ingredient.
            </NoData>
          )}
        </>
      )}
      {tab === "Groceries" && (
        <>
          <div className="section-intro">
            <div>
              <h2>From your plan to your basket.</h2>
              <p>
                For {dateLabel(date)} · {data.shopping.plannedMeals} planned
                meals · pantry stock already subtracted.
              </p>
            </div>
            <button className="button" onClick={() => edit("grocery")}>
              <Plus size={16} /> Add grocery
            </button>
          </div>
          {!data.shopping.plannedMeals && (
            <div className="callout">
              Plan meals for this date to build an ingredient list. Pantry
              refills and your own items appear here too.
            </div>
          )}
          {shopping.length ? (
            <div className="grocery-grid">
              {categories.map((category) => {
                const items = shopping.filter((i) => i.category === category);
                return (
                  items.length > 0 && (
                    <section className="journey-card" key={category}>
                      <div className="journey-card-heading">
                        <h2>{category}</h2>
                        <span className="badge">{items.length}</span>
                      </div>
                      <div className="journey-rows">
                        {items.map((i, index) => (
                          <div key={i.id || `${i.name}-${index}`}>
                            <span>
                              <strong className="item-name">{i.name}</strong>
                              <small>
                                {i.quantity
                                  ? `${i.quantity} ${i.unit}`
                                  : "Choose an amount"}{" "}
                                · {i.reason || "Added by you"}
                              </small>
                              {i.sources?.length > 0 && (
                                <small>{i.sources.join(", ")}</small>
                              )}
                            </span>
                            <button
                              className="button secondary"
                              onClick={() => edit("buy", i)}
                            >
                              Bought
                            </button>
                            {i.id && (
                              <button
                                className="journey-link"
                                onClick={() => remove("grocery", i)}
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  )
                );
              })}
            </div>
          ) : (
            <NoData title="Your basket has a little breathing room">
              Add a meal plan or an item to begin your shopping list.
            </NoData>
          )}
          <p className="fine">
            Buying adds stock to your pantry. Cooking does not automatically
            deduct ingredients; update quantities in Pantry after use.
          </p>
        </>
      )}
      {tab === "Pantry" && (
        <>
          <div className="section-intro">
            <div>
              <h2>A kitchen that keeps you in the loop.</h2>
              <p>Keep track of what’s here, what’s low, and what’s finished.</p>
            </div>
            <button className="button" onClick={() => edit("pantry")}>
              <Plus size={16} /> Add pantry item
            </button>
          </div>
          <section className="journey-card">
            {data.pantry.length ? (
              <div className="journey-rows">
                {data.pantry.map((p) => (
                  <div key={p.id}>
                    <span
                      className={`pantry-status ${p.quantity === 0 || p.low ? "low" : ""}`}
                    >
                      <Leaf size={18} />
                    </span>
                    <span>
                      <strong className="item-name">{p.name}</strong>
                      <small>
                        {p.quantity} {p.unit} · {p.category}
                      </small>
                    </span>
                    <span className="badge">
                      {p.quantity === 0
                        ? "Empty"
                        : p.low
                          ? "Running low"
                          : "In stock"}
                    </span>
                    <button
                      className="journey-link"
                      onClick={() => edit("pantry", p)}
                    >
                      Edit
                    </button>
                    <button
                      className="journey-link"
                      disabled={disabled || p.quantity === 0}
                      onClick={() =>
                        void mutate(
                          "pantry",
                          { ...p, quantity: 0, low: false },
                          "POST",
                          `${p.name} added to your restock list`,
                        )
                      }
                    >
                      Mark empty
                    </button>
                    <button
                      className="journey-link"
                      onClick={() => remove("pantry", p)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <NoData title="Let’s get to know your kitchen">
                Add your staples, or tell Homer “the turmeric is empty” below.
              </NoData>
            )}
          </section>
        </>
      )}
      {tab === "Timetable" && (
        <>
          {timetable}
          {activities.length > 0 && (
            <section className="journey-card">
              <div className="journey-card-heading">
                <h2>Manage activities</h2>
              </div>
              <div className="journey-rows">
                {activities.map((a) => (
                  <div key={a.id}>
                    <span>
                      <strong>{a.title}</strong>
                      <small>
                        {a.time} · {a.minutes} min · {a.type}
                      </small>
                    </span>
                    <button
                      className="journey-link"
                      onClick={() => edit("routine", a)}
                    >
                      Edit
                    </button>
                    <button
                      className="journey-link"
                      onClick={() => remove("routine", a)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
      {tab === "Preferences" && (
        <section className="journey-card">
          <div className="journey-card-heading">
            <div>
              <span className="journey-kicker">MADE PERSONAL</span>
              <h2>Food that feels like home.</h2>
            </div>
            <button className="button" onClick={() => edit("preferences")}>
              Edit preferences
            </button>
          </div>
          <div className="preference-grid">
            <div>
              <small>Food preference</small>
              <strong>
                {
                  {
                    unspecified: "Not chosen yet",
                    vegetarian: "Vegetarian",
                    eggs: "Vegetarian with eggs",
                    all: "Vegetarian, eggs, fish and chicken",
                  }[data.preferences.diet as string]
                }
              </strong>
            </div>
            <div>
              <small>Your target</small>
              <strong>
                {data.preferences.goalKg
                  ? `${data.preferences.goalKg} kg`
                  : "Set a goal when you’re ready"}
              </strong>
            </div>
            <div>
              <small>Excluded ingredients</small>
              <strong>{data.preferences.avoid || "None saved"}</strong>
            </div>
            <div>
              <small>Personal notes</small>
              <strong>
                {data.preferences.notes || "A space for what matters to you"}
              </strong>
            </div>
          </div>
          <p className="fine">
            Recipe filtering uses ingredient names. Review each recipe’s
            ingredients for your needs. Changing preferences does not remove
            previously planned meals.
          </p>
        </section>
      )}
      <section className="journey-assistant">
        <div className="assistant-heading">
          <span className="assistant-spark">
            <Sparkles size={21} />
          </span>
          <div>
            <h3>Your kitchen, in conversation.</h3>
            <p>Ask about groceries, update the pantry, or log your weight.</p>
          </div>
          <span className="assistant-label">HOMER</span>
        </div>
        <div className="journey-prompts">
          {[
            "What vegetables should I buy tomorrow?",
            "The turmeric is empty",
            "Show my timetable today",
          ].map((text) => (
            <button key={text} onClick={() => setQuery(text)}>
              {text} <ArrowRight size={13} />
            </button>
          ))}
        </div>
        {reply && (
          <div className="journey-reply" role="status">
            {reply}
          </div>
        )}
        <form
          className="journey-chat"
          onSubmit={(e) => {
            e.preventDefault();
            void ask(query);
          }}
        >
          <input
            aria-label="Ask Homer about your journey"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “I bought 500 g of tomatoes”"
            maxLength={2000}
          />
          <button
            aria-label="Send to Homer"
            disabled={disabled || !query.trim()}
          >
            <Send size={18} />
          </button>
        </form>
        <small>
          “Today” and “tomorrow” follow your profile timezone, independently of
          the date selected above.
        </small>
      </section>
    </div>
  );
}
