import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Store, seed } from "../src/server/db.js";
import {
  wellnessChat,
  pantrySet,
  mealSet,
  groceries,
  weightSet,
  buyGroceries,
  groceryAdd,
  wellnessState,
  recipeAllowed,
  dateSchema,
  checkSet,
  weeklyShopping,
} from "../src/server/wellness.js";
function setup(t: any) {
  const dir = mkdtempSync(join(tmpdir(), "homer-wellness-"));
  const s = new Store(dir);
  seed(s);
  t.after(() => {
    s.close();
    rmSync(dir, { recursive: true, force: true });
  });
  return s;
}
test("weekly cart totals every planned ingredient and purchases reduce the balance", (t) => {
  const s = setup(t);
  const state = wellnessState(s, "2026-09-28");
  const totals = new Map<string, number>();
  for (const day of state.weeklyPlan) for (const meal of day.meals) for (const item of meal.ingredients || []) {
    totals.set(item.name, (totals.get(item.name) || 0) + item.quantity);
  }
  const basket = weeklyShopping(s);
  for (const [name, quantity] of totals) assert.equal(basket.find(item => item.name === name)?.quantity, quantity, name);
  assert.ok(basket.some(item => item.name === "idli batter"));
  assert.ok(basket.some(item => item.name === "black chana"));
  assert.ok(basket.some(item => item.name === "cooking oil"));
  const beans = basket.find(item => item.name === "green beans")!;
  buyGroceries(s, { name: "beans", quantity: 0.1, unit: "kg", category: "Vegetables" });
  assert.equal(weeklyShopping(s).find(item => item.name === "green beans")?.quantity, beans.quantity - 100);
  pantrySet(s, { name: "black chana", quantity: 0, unit: "g", low: true });
  assert.equal(groceries(s, "2026-09-29").items.find(item => item.name === "black chana")?.quantity, 70);
});
test("tomorrow groceries follow servings, pantry conversion, purchases, and conversational restocking", (t) => {
  const s = setup(t);
  mealSet(s, {
    date: "2026-10-01",
    slot: "Lunch",
    recipeId: "beans-palyaa",
    servings: 1,
  });
  pantrySet(s, {
    name: "beans",
    quantity: 0.1,
    unit: "kg",
    category: "Vegetables",
  });
  let list = groceries(s, "2026-10-01");
  assert.equal(list.items.find((i) => i.name === "green beans")?.quantity, 50);
  const response = wellnessChat(
    s,
    "Okay, Homer, what vegetables should I buy tomorrow?",
    "2026-09-30",
  );
  assert.match(response!.reply, /green beans \(50 g\)/);
  assert.doesNotMatch(response!.reply, /turmeric/);
  assert.match(
    wellnessChat(s, "Homer, the turmeric is empty", "2026-09-30")!.reply,
    /out of stock/,
  );
  assert.equal(s.all("pantry").find((p) => p.name === "turmeric")?.quantity, 0);
  assert.match(
    wellnessChat(s, "I bought 500 g of beans", "2026-09-30")!.reply,
    /600 g/,
  );
  list = groceries(s, "2026-10-01");
  assert.equal(
    list.items.some((i) => i.name === "green beans"),
    false,
  );
  const manual = groceryAdd(s, {
    date: "2026-10-01",
    name: "tomatoes",
    quantity: 200,
    unit: "g",
    category: "Vegetables",
  });
  buyGroceries(s, {
    name: "tomato",
    quantity: 200,
    unit: "g",
    groceryId: manual.id,
  });
  assert.equal(groceries(s, "2026-10-01").manual.length, 0);
  assert.throws(
    () =>
      buyGroceries(s, {
        name: "tomato",
        quantity: 200,
        unit: "g",
        groceryId: manual.id,
      }),
    /Already/,
  );
});

test("tomorrow cooking answer includes planned meals and ingredients without manual entry", (t) => {
  const s = setup(t);
  const answer = wellnessChat(
    s,
    "Homer, what should I cook tomorrow?",
    "2026-09-27",
  );
  assert.equal(answer?.tool, "wellness.plan");
  assert.match(answer!.reply, /2026-09-28/);
  assert.match(answer!.reply, /Breakfast:/);
  assert.match(answer!.reply, /Check these ingredients before cooking:/);
  assert.match(answer!.reply, /Recipes for step-by-step methods/);
});
test("weight corrections persist once per date and preferences exclude conflicting recipes", (t) => {
  const s = setup(t);
  weightSet(s, { date: "2026-01-01", kg: 80 });
  weightSet(s, { date: "2026-01-01", kg: 79.5 });
  assert.equal(wellnessState(s, "2026-01-01").weights.length, 1);
  assert.equal(s.all("weight")[0].kg, 79.5);
  assert.throws(
    () => weightSet(s, { date: "2099-01-01", kg: 70 }),
    /today or earlier/,
  );
  assert.equal(dateSchema.safeParse("2026-02-30").success, false);
  s.set("wellness", {
    diet: "vegetarian",
    avoid: "coconut",
    goalKg: 70,
    notes: "",
  });
  assert.equal(recipeAllowed(s, "fish-curry"), false);
  assert.equal(recipeAllowed(s, "beans-palyaa"), false);
  assert.equal(recipeAllowed(s, "vegetable-sambar"), true);
  assert.throws(
    () =>
      mealSet(s, {
        date: "2026-01-01",
        slot: "Lunch",
        recipeId: "fish-curry",
        servings: 1,
      }),
    /conflicts/,
  );
});

test("confirmed weekly plan provides groceries without manual meal scheduling", (t) => {
  const s = setup(t);
  const list = groceries(s, "2026-09-29");
  assert.equal(list.plannedMeals, 4);
  assert.ok(list.items.some((item) => item.name === "soy chunks"));
  assert.ok(list.items.some((item) => item.name === "toor dal"));
  assert.ok(!list.items.some((item) => item.name === "eggs"));
  pantrySet(s, {
    name: "soy chunks",
    quantity: 0.1,
    unit: "kg",
    category: "Protein & dairy",
    low: false,
  });
  assert.equal(
    groceries(s, "2026-09-29").items.some((item) => item.name === "soy chunks"),
    false,
  );
});

test("vegetarian daily plans have no eggs and groceries deduct partial stock", (t) => {
  const s = setup(t);
  const state = wellnessState(s, "2026-09-29");
  for (const day of state.weeklyPlan) {
    assert.doesNotMatch(JSON.stringify(day.meals), /\beggs?\b|chicken|fish/i);
    assert.equal(day.meals.length, 4);
    assert.ok(
      day.meals.every((meal) => meal.ingredients?.length),
    );
  }
  pantrySet(s, {
    name: "rice",
    quantity: 0.02,
    unit: "kg",
    category: "Grains & pulses",
  });
  assert.equal(
    groceries(s, "2026-09-29").items.find((item) => item.name === "rice")
      ?.quantity,
    40,
  );
  assert.ok(
    weeklyShopping(s).filter((item) => /milk|curd|batter/.test(item.name)).every(item => /Buy fresh/.test(item.reason)),
  );
});

test("wellness ships with a complete plan, rhythm and pantry-aware weekly basket", (t) => {
  const s = setup(t);
  const state = wellnessState(s, "2026-09-28");
  assert.equal(
    state.suggestedDay.meals.filter((meal) => meal.slot !== "Supplement")
      .length,
    4,
  );
  assert.ok(state.dailyRhythm.some((item) => item.key === "journal"));
  assert.equal(
    state.yogaSequence.reduce((sum, step) => sum + step.minutes, 0),
    45,
  );
  assert.ok(state.glowUpHabits.some((habit) => habit.key === "movement"));
  assert.ok(
    state.fatLossProtocol.some((item) => item.checkKey === "protocol:exercise"),
  );
  assert.ok(
    state.noFridgeRules.some((rule) => /dry staples/i.test(rule.title)),
  );
  assert.ok(weeklyShopping(s).some((item) => item.name === "oats"));
  pantrySet(s, {
    name: "oats",
    quantity: 1,
    unit: "kg",
    category: "Grains & pulses",
    low: false,
  });
  assert.equal(
    weeklyShopping(s).some((item) => item.name === "oats"),
    false,
  );
  checkSet(s, { date: "2026-09-28", key: "habit:movement", done: true });
  checkSet(s, { date: "2026-09-28", key: "habit:movement", done: false });
  const checks = wellnessState(s, "2026-09-28").checks;
  assert.equal(checks.length, 1);
  assert.equal(checks[0].done, false);
});

test("conversation handles no-fridge, oats and Protinex weight-loss guidance", (t) => {
  const s = setup(t);
  weightSet(s, { date: "2026-09-28", kg: 78 });
  assert.match(
    wellnessChat(s, "I have no fridge, what should I buy?", "2026-09-29")!
      .reply,
    /no more than 2 hours/,
  );
  assert.match(
    wellnessChat(
      s,
      "Can I have oats and Protinex in the morning?",
      "2026-09-29",
    )!.reply,
    /40–50 g oats/,
  );
  assert.match(
    wellnessChat(
      s,
      "Will this make me lose good amount of weight?",
      "2026-09-29",
    )!.reply,
    /78 kg/,
  );
});

test("conversation only treats known ingredient statements as inventory changes", (t) => {
  const s = setup(t);
  assert.equal(wellnessChat(s, "my energy is low", "2026-09-27"), null);
  assert.equal(wellnessChat(s, "if turmeric is empty", "2026-09-27"), null);
  assert.equal(s.all("pantry").length, 0);
  assert.match(
    wellnessChat(s, "the turmeric is empty", "2026-09-27")!.reply,
    /out of stock/,
  );
  pantrySet(s, {
    name: "coffee",
    quantity: 30,
    unit: "g",
    category: "Spices & staples",
  });
  assert.match(
    wellnessChat(s, "coffee is running low", "2026-09-27")!.reply,
    /running low/,
  );
  assert.equal(s.all("pantry").find((p) => p.name === "coffee")?.quantity, 30);
});
