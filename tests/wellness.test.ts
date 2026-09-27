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
