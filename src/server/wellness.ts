import { z } from "zod";
import { Store, localDate } from "./db.js";
import { recipes, mealSlots } from "../shared/recipes.js";
export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((v) => {
    const d = new Date(v + "T12:00:00Z");
    return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0, 10) === v;
  }, "Use a valid calendar date");
const units = z.enum(["g", "kg", "ml", "l", "piece"]);
const categories = z.enum([
  "Vegetables",
  "Fruit",
  "Grains & pulses",
  "Spices & staples",
  "Protein & dairy",
  "Other",
]);
export const wellnessDefaults = {
  diet: "unspecified",
  avoid: "",
  goalKg: null as number | null,
  notes: "",
};
export const preferenceSchema = z.object({
  diet: z.enum(["unspecified", "vegetarian", "eggs", "all"]),
  avoid: z.string().max(500),
  goalKg: z.number().min(20).max(400).nullable(),
  notes: z.string().max(1000),
});
export function normalizeItem(value: string) {
  const name = value.trim().toLowerCase().replace(/\s+/g, " ");
  return (
    (
      {
        "turmeric powder": "turmeric",
        haldi: "turmeric",
        beans: "green beans",
        carrots: "carrot",
        tomatoes: "tomato",
        onions: "onion",
        cucumbers: "cucumber",
        egg: "eggs",
        yogurt: "curd",
        yoghurt: "curd",
      } as Record<string, string>
    )[name] || name
  );
}
export const pantrySchema = z.object({
  name: z.string().trim().min(1).max(80).transform(normalizeItem),
  quantity: z.number().min(0).max(100000),
  unit: units,
  category: categories.default("Other"),
  low: z.boolean().default(false),
});
export function pantrySet(s: Store, input: unknown) {
  const v = pantrySchema.parse(input),
    old = s.all("pantry").find((p) => p.name === v.name);
  const row = s.put("pantry", v, old?.id);
  s.audit("wellness.pantry", row.id);
  return row;
}
export function weightSet(s: Store, input: unknown) {
  const v = z
    .object({
      date: dateSchema,
      kg: z.number().min(20).max(400),
      note: z.string().max(500).default(""),
    })
    .parse(input);
  const today = localDate(
    new Date(),
    s.setting("profile", { timezone: "Asia/Kolkata" }).timezone,
  );
  if (v.date > today)
    throw new Error("A weight entry must be today or earlier.");
  const old = s.all("weight").find((w) => w.date === v.date);
  const row = s.put("weight", v, old?.id);
  s.audit("wellness.weight", row.id);
  return row;
}
export function recipeAllowed(s: Store, id: string) {
  const r = recipes.find((r) => r.id === id);
  if (!r) throw new Error("Recipe not found");
  const p = s.setting("wellness", wellnessDefaults);
  if (p.diet === "vegetarian" && r.diet !== "vegetarian") return false;
  if (p.diet === "eggs" && !["vegetarian", "eggs"].includes(r.diet))
    return false;
  const haystack = r.ingredients
    .map((i) => i.name)
    .join(" ")
    .toLowerCase();
  const aliases: Record<string, string[]> = {
    dairy: ["curd", "milk", "yogurt"],
    egg: ["eggs"],
    nuts: ["coconut"],
    coconut: ["coconut"],
    seafood: ["fish"],
  };
  const blocked = p.avoid
    .toLowerCase()
    .split(/[,;\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
  return !blocked.some((b) =>
    (aliases[b] || [normalizeItem(b)]).some((x) => haystack.includes(x)),
  );
}
export function mealSet(s: Store, input: unknown) {
  const v = z
    .object({
      date: dateSchema,
      slot: z.enum(mealSlots),
      recipeId: z.string(),
      servings: z.number().min(0.5).max(12),
      done: z.boolean().default(false),
    })
    .parse(input);
  if (!recipeAllowed(s, v.recipeId))
    throw new Error(
      "This recipe conflicts with your saved food preferences. Choose another recipe.",
    );
  const old = s.all("meal").find((m) => m.date === v.date && m.slot === v.slot);
  return s.put("meal", v, old?.id);
}
export function routineSet(s: Store, input: unknown, id?: string) {
  if (id) s.get(id, "routine");
  const v = z
    .object({
      date: dateSchema,
      time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
      title: z.string().trim().min(1).max(120),
      minutes: z.number().int().min(0).max(1440),
      type: z.enum(["Movement", "Meal", "Rest", "Other"]),
      done: z.boolean().default(false),
    })
    .parse(input);
  return s.put("routine", v, id);
}
function base(quantity: number, unit: string) {
  return {
    quantity: quantity * (unit === "kg" || unit === "l" ? 1000 : 1),
    unit: unit === "kg" ? "g" : unit === "l" ? "ml" : unit,
  };
}
export function groceries(s: Store, date: string) {
  dateSchema.parse(date);
  const pantry = s.all("pantry"),
    planned = s.all("meal").filter((m) => m.date === date);
  const needs = new Map<
    string,
    {
      name: string;
      quantity: number;
      unit: string;
      category: string;
      sources: string[];
    }
  >();
  for (const meal of planned) {
    const r = recipes.find((r) => r.id === meal.recipeId);
    if (!r) continue;
    for (const i of r.ingredients) {
      const key = i.name + "|" + i.unit,
        old = needs.get(key);
      if (old) {
        old.quantity += (i.quantity * meal.servings) / r.servings;
        old.sources.push(r.name);
      } else
        needs.set(key, {
          ...i,
          quantity: (i.quantity * meal.servings) / r.servings,
          sources: [r.name],
        });
    }
  }
  const items = [...needs.values()].flatMap((i) => {
    const stock = pantry.find((p) => p.name === i.name),
      available = stock ? base(stock.quantity, stock.unit) : null;
    const compatible = available?.unit === i.unit;
    const missing = Math.max(
      0,
      i.quantity - (compatible ? available!.quantity : 0),
    );
    return missing > 0
      ? [
          {
            ...i,
            quantity: Math.round(missing * 10) / 10,
            sources: [...new Set(i.sources)],
            reason: !stock
              ? "Check pantry"
              : !compatible
                ? "Check unit / stock"
                : "Needed for meals",
            kind: "recipe",
          },
        ]
      : [];
  });
  for (const p of pantry.filter((p) => p.quantity === 0 || p.low))
    if (!items.some((i) => i.name === p.name))
      items.push({
        name: p.name,
        quantity: 0,
        unit: p.unit,
        category: p.category,
        sources: [],
        reason: p.quantity === 0 ? "Out of stock" : "Running low",
        kind: "restock",
      });
  const manual = s.all("grocery").filter((g) => g.date === date && !g.bought);
  return { date, plannedMeals: planned.length, items, manual };
}
export function buyGroceries(s: Store, input: unknown) {
  const v = z
    .object({
      name: z.string().min(1).max(80),
      quantity: z.number().positive().max(100000),
      unit: units,
      category: categories.default("Other"),
      groceryId: z.string().optional(),
    })
    .parse(input);
  return s.transaction(() => {
    const name = normalizeItem(v.name),
      old = s.all("pantry").find((p) => p.name === name),
      incoming = base(v.quantity, v.unit);
    const current = old ? base(old.quantity, old.unit) : null;
    if (current && current.unit !== incoming.unit)
      throw new Error(
        "Use the same measurement type as this pantry item, or edit the pantry unit first.",
      );
    if (v.groceryId) {
      const g = s.get(v.groceryId, "grocery");
      if (g.bought) throw new Error("Already marked bought");
      if (normalizeItem(g.name) !== name)
        throw new Error("Grocery item does not match");
      s.put("grocery", { ...g, bought: true }, g.id);
    }
    const row = pantrySet(s, {
      name,
      quantity: (current?.quantity || 0) + incoming.quantity,
      unit: incoming.unit,
      category: old?.category || v.category,
      low: false,
    });
    s.audit("wellness.purchase", row.id);
    return row;
  });
}
export function groceryAdd(s: Store, input: unknown) {
  const v = z
    .object({
      date: dateSchema,
      name: z.string().trim().min(1).max(80).transform(normalizeItem),
      quantity: z.number().positive().max(100000),
      unit: units,
      category: categories.default("Other"),
    })
    .parse(input);
  const old = s
    .all("grocery")
    .find((g) => g.date === v.date && g.name === v.name && !g.bought);
  return s.put("grocery", { ...v, bought: false }, old?.id);
}
export function wellnessState(s: Store, date: string) {
  return {
    preferences: s.setting("wellness", wellnessDefaults),
    weights: s.all("weight").sort((a, b) => a.date.localeCompare(b.date)),
    pantry: s.all("pantry").sort((a, b) => a.name.localeCompare(b.name)),
    meals: s.all("meal"),
    routine: s.all("routine").sort((a, b) => a.time.localeCompare(b.time)),
    recipes: recipes.map((r) => ({ ...r, allowed: recipeAllowed(s, r.id) })),
    shopping: groceries(s, date),
  };
}
export function wellnessChat(
  s: Store,
  text: string,
  today: string,
): { reply: string; tool: string; result: unknown } | null {
  const t = text
    .trim()
    .replace(/^(?:(?:hey|hi|okay|ok)[, ]+)?homer[,! ]*/i, "")
    .replace(/^(?:okay|ok)[, ]+/i, "")
    .replace(/[.!?]+$/, "");
  const next = new Date(today + "T12:00:00Z");
  next.setUTCDate(next.getUTCDate() + 1);
  const date = /\btomorrow\b/i.test(t)
    ? next.toISOString().slice(0, 10)
    : today;
  const empty =
    t.match(
      /^(?:okay[, ]+)?(?:the |my |our )?([a-z][a-z -]{0,60}) (?:is|are) (empty|finished|running low|low|out of stock)$/i,
    ) ||
    t.match(
      /^(?:i|we)(?: am| are|'m|'re)? (?:out of|ran out of|have run out of) ([a-z][a-z -]{0,60})$/i,
    );
  if (empty) {
    const name = normalizeItem(empty[1]);
    const old = s.all("pantry").find((p) => p.name === name);
    const low = /low/i.test(empty[2] || "");
    const recipeIngredient = recipes
      .flatMap((r) => r.ingredients)
      .find((i) => i.name === name);
    // Only known ingredients are unambiguous inventory updates. A phrase such
    // as "my energy is low" or "if turmeric is empty" must not create stock.
    if (!old && !recipeIngredient) return null;
    const row = pantrySet(s, {
      name,
      quantity: low ? old?.quantity || 0 : 0,
      unit: old?.unit || recipeIngredient?.unit || "g",
      category: old?.category || recipeIngredient?.category || "Other",
      low,
    });
    return {
      reply: `Marked ${name} as ${low ? "running low" : "out of stock"}. It is on your restock list in Weight journey → Groceries.`,
      tool: "wellness.pantry",
      result: { name: row.name, quantity: row.quantity, unit: row.unit },
    };
  }
  if (
    /\b(?:vegetables?|grocer(?:y|ies)|shopping list)\b/i.test(t) &&
    /\b(?:what|show|need|buy|list)\b/i.test(t)
  ) {
    const list = groceries(s, date),
      vegetables = /\bvegetables?\b/i.test(t);
    const items = [...list.items, ...list.manual].filter(
      (i) => !vegetables || i.category === "Vegetables",
    );
    const summary = items
      .map(
        (i) =>
          `${i.name}${i.quantity ? ` (${i.quantity} ${i.unit})` : " (choose a restock amount)"}`,
      )
      .join(", ");
    return {
      reply: `${date}: ${summary || "Nothing is currently on this list."}${list.plannedMeals ? " This is based on your saved meals and pantry; check stock before buying." : " No meals are planned for this day yet. Add meals in Weight journey → Meals to calculate ingredients."}`,
      tool: "wellness.groceries",
      result: list,
    };
  }
  const weight = t.match(
    /^(?:log |record )?(?:my )?weight(?: is|:)? (\d{2,3}(?:\.\d{1,2})?)\s*(?:kg|kilograms?)(?: today)?$/i,
  );
  if (weight) {
    const row = weightSet(s, { date: today, kg: Number(weight[1]) });
    return {
      reply: `Saved ${row.kg} kg for ${today}. You can edit or remove it in Weight journey → Progress.`,
      tool: "wellness.weight",
      result: { date: row.date, kg: row.kg },
    };
  }
  const bought = t.match(
    /^(?:i |we )?(?:bought|restocked) (\d+(?:\.\d+)?)\s*(kg|g|ml|l|pieces?) (?:of )?([a-z][a-z -]{0,60})$/i,
  );
  if (bought) {
    const name = normalizeItem(bought[3]);
    const ingredient = recipes
      .flatMap((r) => r.ingredients)
      .find((i) => i.name === name);
    const row = buyGroceries(s, {
      name,
      quantity: Number(bought[1]),
      unit: bought[2].startsWith("piece") ? "piece" : bought[2].toLowerCase(),
      category: ingredient?.category || "Other",
    });
    return {
      reply: `Added your purchase. Pantry now has ${row.quantity} ${row.unit} of ${row.name}.`,
      tool: "wellness.purchase",
      result: { name: row.name, quantity: row.quantity, unit: row.unit },
    };
  }
  if (
    /(?:what|show).*(?:meal plan|routine|timetable)|what.*(?:eat|cook).*(?:today|tomorrow)/i.test(
      t,
    )
  ) {
    const meals = s
      .all("meal")
      .filter((m) => m.date === date)
      .map(
        (m) => `${m.slot}: ${recipes.find((r) => r.id === m.recipeId)?.name}`,
      );
    const routine = s
      .all("routine")
      .filter((r) => r.date === date)
      .sort((a, b) => a.time.localeCompare(b.time))
      .map((r) => `${r.time} ${r.title}${r.done ? " (done)" : ""}`);
    return {
      reply: `Your plan for ${date}: ${[...meals, ...routine].join("; ") || "No meals or activities saved yet. Plan them in Weight journey."}`,
      tool: "wellness.plan",
      result: { date, meals, routine },
    };
  }
  return null;
}
