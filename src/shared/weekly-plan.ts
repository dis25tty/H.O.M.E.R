export type PlannedMeal = {
  slot: "Breakfast" | "Lunch" | "Snack" | "Dinner" | "Supplement";
  title: string;
  detail: string;
  proteinG?: number;
  ingredients?: {
    name: string;
    quantity: number;
    unit: "g" | "ml" | "piece";
  }[];
};

export type PlannedDay = {
  day: string;
  meals: PlannedMeal[];
  workout: string;
};

export type DailyRhythmItem = {
  key: string;
  time: string;
  title: string;
  detail: string;
  minutes: number;
  type: "Movement" | "Meal" | "Rest" | "Other";
};

export type YogaStep = {
  title: string;
  minutes: number;
  detail: string;
};

export type WeightLossGuidance = {
  title: string;
  detail: string;
  source: string;
  url: string;
};

export type FatLossProtocolItem = {
  title: string;
  time: string;
  detail: string;
  checkKey: string;
};

export type NoFridgeRule = {
  title: string;
  detail: string;
};

export const weightLossGuidance: WeightLossGuidance[] = [
  {
    title: "Expect gradual loss, not a crash",
    detail:
      "A useful trend is roughly 0.5 kg per week. One weigh-in can fluctuate; judge the multi-week direction.",
    source: "ICMR-NIN Dietary Guidelines for Indians 2024",
    url: "https://www.nin.res.in/dietaryguidelines2024.html",
  },
  {
    title: "Food consistency drives the deficit",
    detail:
      "Keep the planned portions, put vegetables in lunch and dinner, use whole grains, pulses, beans and soy chunks, and skip sugary drinks, fruit juice and frequent highly processed snacks.",
    source: "ICMR-NIN Dietary Guidelines for Indians 2024",
    url: "https://www.nin.res.in/dietaryguidelines2024.html",
  },
  {
    title: "Build movement across the week",
    detail:
      "Work toward 150–300 minutes of moderate activity weekly and strength work on at least two days. Start below that if needed and build steadily.",
    source: "WHO physical activity guidance",
    url: "https://www.who.int/initiatives/behealthy/physical-activity",
  },
  {
    title: "Asthma changes the pacing, not the goal",
    detail:
      "Warm up, follow your prescribed asthma action plan, and stop for chest tightness, dizziness or unusual breathlessness. Ask your clinician if symptoms limit activity.",
    source: "NHLBI asthma action guidance",
    url: "https://www.nhlbi.nih.gov/health/asthma/treatment-action-plan",
  },
];

export const fatLossProtocol: FatLossProtocolItem[] = [
  {
    title: "Water, medicine gap, no sugar",
    time: "06:00",
    detail:
      "Start with water. If thyroid medicine is part of your prescription, keep the food and milk gap your clinician gave you.",
    checkKey: "protocol:morning-water",
  },
  {
    title: "Protein breakfast",
    time: "07:25",
    detail:
      "Plain oats with milk or unsweetened soy milk and roasted chana, or besan chilla. Check the portions and approximate protein in today's plan; supplements are optional.",
    checkKey: "protocol:protein-breakfast",
  },
  {
    title: "A balanced lunch",
    time: "12:45",
    detail:
      "Combine rice, a generous dal or legume portion, and vegetables. Adjust portions to your needs and hunger; eat freshly cooked or safely stored food.",
    checkKey: "protocol:lunch",
  },
  {
    title: "Walk after food",
    time: "13:25",
    detail:
      "Do 10-15 easy minutes after lunch when possible. This is not punishment; it is a daily lever.",
    checkKey: "protocol:post-lunch-walk",
  },
  {
    title: "Planned snack only",
    time: "16:30",
    detail:
      "Try a whole fruit with roasted chana. Notice hunger and make a deliberate choice; one snack does not define your progress.",
    checkKey: "protocol:snack",
  },
  {
    title: "Finish dinner early",
    time: "19:40",
    detail:
      "Keep dinner simple: dosa/idli/avalakki/upma with sambar, soy chunks, or dal. Stop at comfortable, not stuffed.",
    checkKey: "protocol:dinner",
  },
  {
    title: "Exercise block",
    time: "20:20",
    detail:
      "If morning exercise slipped, do the day's walk or strength block now. Start the timer and finish the minimum.",
    checkKey: "protocol:exercise",
  },
];

export const noFridgeRules: NoFridgeRule[] = [
  {
    title: "Buy perishables just before cooking",
    detail:
      "Perishables and cooked food must not sit out beyond 2 hours (1 hour above 32°C). Buy milk, curd, tofu and batter immediately before use. Store unopened shelf-stable UHT milk according to its label.",
  },
  {
    title: "Keep dry staples weekly",
    detail:
      "Oats, rice, dal, roasted chana, ragi flour, spices, tamarind and sambar powder are safe to keep dry in sealed containers.",
  },
  {
    title: "Choose sturdy produce",
    detail:
      "Onion, tomato, cucumber, carrot, cabbage, beans, beetroot, guava, apple and orange are easier than leafy greens when storage is limited.",
  },
  {
    title: "Cook only what you will eat",
    detail:
      "Cook one meal at a time. Do not keep a morning rice/dal lunch at room temperature until afternoon. Hold food above 60°C or below 4°C, or get freshly cooked lunch.",
  },
];

export const dailyRhythm: DailyRhythmItem[] = [
  {
    key: "wake",
    time: "06:00",
    title: "Wake up & drink water",
    detail: "A calm start before the day gets busy.",
    minutes: 5,
    type: "Other",
  },
  {
    key: "medicine",
    time: "06:05",
    title: "Thyroid medicine",
    detail:
      "Take only as prescribed and keep the timing/food gap your clinician advised.",
    minutes: 5,
    type: "Other",
  },
  {
    key: "cook-pack",
    time: "06:10",
    title: "Prepare breakfast ingredients",
    detail:
      "Measure dry ingredients. Cook lunch close to eating or use verified hot/cold storage.",
    minutes: 30,
    type: "Meal",
  },
  {
    key: "morning-movement",
    time: "06:30",
    title: "Exercise timer",
    detail: "Follow the day’s walk, strength or yoga plan below.",
    minutes: 45,
    type: "Movement",
  },
  {
    key: "breakfast",
    time: "07:25",
    title: "Breakfast",
    detail: "Eat the breakfast already planned for today.",
    minutes: 15,
    type: "Meal",
  },
  {
    key: "gita",
    time: "07:45",
    title: "A moment with the Gita",
    detail:
      "Read today's verse and reflection on your homepage. Choose one small action to carry into the day.",
    minutes: 3,
    type: "Rest",
  },
  {
    key: "leave-home",
    time: "08:45",
    title: "Leave home",
    detail:
      "Bye for now! Take water, fruit and dry snacks. Packed cooked food needs safe hot/cold storage.",
    minutes: 0,
    type: "Other",
  },
  {
    key: "lunch",
    time: "13:00",
    title: "Lunch",
    detail:
      "Begin with vegetables and dal/soy chunks, then enjoy the measured rice portion.",
    minutes: 25,
    type: "Meal",
  },
  {
    key: "post-lunch-walk",
    time: "13:25",
    title: "10-minute walk timer",
    detail: "An easy 10–15 minute walk when the day allows.",
    minutes: 10,
    type: "Movement",
  },
  {
    key: "snack",
    time: "16:30",
    title: "Planned snack",
    detail: "Fruit, roasted chana, or the snack in today’s plan.",
    minutes: 10,
    type: "Meal",
  },
  {
    key: "prayer-reset",
    time: "18:45",
    title: "Prayer & quiet reset",
    detail: "A small transition between work and evening.",
    minutes: 15,
    type: "Rest",
  },
  {
    key: "dinner",
    time: "19:40",
    title: "Simple dinner",
    detail: "Cook the planned dinner and stop when comfortably satisfied.",
    minutes: 25,
    type: "Meal",
  },
  {
    key: "backup-exercise",
    time: "20:20",
    title: "Backup exercise timer",
    detail: "Use this if the morning movement did not happen.",
    minutes: 30,
    type: "Movement",
  },
  {
    key: "annotation",
    time: "21:00",
    title: "One income step",
    detail:
      "Check one annotation opportunity, tailor your experience and track the next step. Twenty focused minutes is enough for today.",
    minutes: 20,
    type: "Other",
  },
  {
    key: "journal",
    time: "21:45",
    title: "Two-minute journal",
    detail: "Energy, one win, and one kind adjustment for tomorrow.",
    minutes: 5,
    type: "Rest",
  },
  {
    key: "prepare-tomorrow",
    time: "22:00",
    title: "Prepare tomorrow",
    detail:
      "Set out clothes and your bag; measure dry ingredients. Without a fridge, avoid overnight soaking in a warm room and follow the ingredient's cooking instructions.",
    minutes: 15,
    type: "Other",
  },
  {
    key: "sleep",
    time: "22:15",
    title: "Sleep window",
    detail: "A consistent wind-down supports energy and appetite regulation.",
    minutes: 0,
    type: "Rest",
  },
];

export const yogaSequence: YogaStep[] = [
  {
    title: "Warm-up",
    minutes: 5,
    detail: "Gentle joint rotations and easy mobility.",
  },
  {
    title: "Surya Namaskar",
    minutes: 15,
    detail: "Start with 4–6 comfortable rounds and build gradually.",
  },
  {
    title: "Yogasana",
    minutes: 15,
    detail: "A mix of standing and seated postures.",
  },
  {
    title: "Gentle pranayama",
    minutes: 8,
    detail: "Anulom Vilom and Bhramari; stop if breathing feels uncomfortable.",
  },
  { title: "Shavasana", minutes: 2, detail: "Finish with quiet relaxation." },
];

export const glowUpHabits = [
  {
    key: "vegetables",
    title: "Vegetables twice",
    detail: "Make lunch and dinner colourful.",
  },
  {
    key: "planned-snack",
    title: "Planned snack only",
    detail: "Fruit or roasted chana before impulse hunger.",
  },
  {
    key: "movement",
    title: "Move today",
    detail: "Use the walk, strength or yoga plan.",
  },
  {
    key: "water",
    title: "Water nearby",
    detail: "Refill your bottle through the workday.",
  },
  {
    key: "journal",
    title: "Journal for 2 minutes",
    detail: "Notice energy, mood and one small win.",
  },
  {
    key: "sleep",
    title: "Protect bedtime",
    detail: "Begin winding down before 10:15 pm.",
  },
] as const;

const originalPlan: PlannedDay[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
].map((day) => ({ day, meals: [], workout: "" }));

export type StarterGrocery = {
  name: string;
  quantity: number;
  unit: "g" | "ml" | "piece";
  category:
    | "Vegetables"
    | "Fruit"
    | "Grains & pulses"
    | "Spices & staples"
    | "Protein & dairy";
};

// Protein values are rough food estimates, not measured intake or a clinical target.
export const weeklyPlan: PlannedDay[] = originalPlan.map((day, index) => ({
  ...day,
  workout: [1, 3, 5].includes(index)
    ? "Start with 10–20 minutes of comfortable walking, then 1–2 sets of 8 sit-to-stands, wall push-ups and glute bridges. Build gradually; stop for pain or unusual breathlessness."
    : "10–30 minutes of comfortable walking, with 5 minutes of gentle mobility. A shorter session still counts.",
  meals: [
    {
      slot: "Breakfast",
      title:
        index % 2 ? "Oats, milk and roasted chana" : "Besan vegetable chilla",
      detail:
        index % 2
          ? "Cook 50 g oats with 250 ml milk or protein-equivalent unsweetened soy milk; eat 30 g roasted chana alongside. Use induction; no added sugar needed. Buy a small milk pack just before use or use unopened UHT."
          : "Mix 70 g besan with water, onion and tomato; cook 2–3 chilla on induction with a measured teaspoon of oil. Eat with 100 g fresh curd or a suitable soy alternative bought just before eating.",
      proteinG: index % 2 ? 20 : 19,
      ingredients:
        index % 2
          ? [
              { name: "oats", quantity: 50, unit: "g" },
              { name: "milk", quantity: 250, unit: "ml" },
              { name: "roasted chana", quantity: 30, unit: "g" },
            ]
          : [
              { name: "besan", quantity: 70, unit: "g" },
              { name: "curd", quantity: 100, unit: "g" },
              { name: "onion", quantity: 50, unit: "g" },
              { name: "tomato", quantity: 50, unit: "g" },
            ],
    },
    {
      slot: "Lunch",
      title:
        index % 2 ? "Moong dal rice bowl" : "Toor dal, rice and vegetables",
      detail:
        "Cook 70 g dry dal on induction until fully soft. Use the rice cooker for 50–60 g dry rice; add 200 g vegetables. Eat freshly cooked; morning-to-afternoon room-temperature packing is unsafe without cold/hot storage.",
      proteinG: 22,
      ingredients: [
        { name: index % 2 ? "moong dal" : "toor dal", quantity: 70, unit: "g" },
        { name: "rice", quantity: 60, unit: "g" },
        { name: "vegetables", quantity: 200, unit: "g" },
      ],
    },
    {
      slot: "Snack",
      title: "Fruit and roasted chana",
      detail:
        "One whole fruit and 30 g roasted chana. Adjust to hunger; this is a starting portion, not a rule to ignore hunger.",
      proteinG: 6,
      ingredients: [
        { name: "fruit", quantity: 1, unit: "piece" },
        { name: "roasted chana", quantity: 30, unit: "g" },
      ],
    },
    {
      slot: "Dinner",
      title:
        index % 2 ? "Soy vegetable bowl with rice" : "Soy and vegetable poha",
      detail:
        "Boil 35 g dry soy chunks following the packet, drain, then cook with 200 g vegetables. Air-fry with a measured teaspoon of oil or sauté on induction. Serve with 50 g dry rice or poha. Cook only this meal; no overnight leftovers.",
      proteinG: 23,
      ingredients: [
        { name: "soy chunks", quantity: 35, unit: "g" },
        { name: "vegetables", quantity: 200, unit: "g" },
        { name: index % 2 ? "rice" : "avalakki", quantity: 50, unit: "g" },
      ],
    },
  ],
}));
// Article foods adapted to the owner's vegetarian, no-egg, no-fridge routine.
// Shopping quantities are raw/dry weights, not cooked serving weights.
const breakfastInputs: [string, string, PlannedMeal["ingredients"]][] = [
  ["Dosa and sambar", "Cook 2 dosas from 150 g fresh batter. Cook 60 g dry toor dal with 100 g carrot for sambar.", [{ name: "dosa batter", quantity: 150, unit: "g" }, { name: "toor dal", quantity: 60, unit: "g" }, { name: "carrot", quantity: 100, unit: "g" }]],
  ["Idli and sambar", "Steam 2 idlis from 120 g fresh batter. Cook 60 g dry toor dal with 100 g carrot for sambar.", [{ name: "idli batter", quantity: 120, unit: "g" }, { name: "toor dal", quantity: 60, unit: "g" }, { name: "carrot", quantity: 100, unit: "g" }]],
  ["Puttu and kadala", "Steam 60 g puttu flour with 10 g grated coconut. Pressure-cook 70 g dry black chana until soft; follow packet soaking instructions and avoid warm overnight soaking.", [{ name: "puttu flour", quantity: 60, unit: "g" }, { name: "coconut", quantity: 10, unit: "g" }, { name: "black chana", quantity: 70, unit: "g" }]],
  ["Besan vegetable chilla", "Cook 2 chillas from 70 g besan, 50 g onion and 50 g tomato. Serve with 100 g fresh curd.", [{ name: "besan", quantity: 70, unit: "g" }, { name: "onion", quantity: 50, unit: "g" }, { name: "tomato", quantity: 50, unit: "g" }, { name: "curd", quantity: 100, unit: "g" }]],
  ["Oats, milk and roasted chana", "Cook 50 g oats in 250 ml milk and eat 30 g roasted chana alongside. No added sugar.", [{ name: "oats", quantity: 50, unit: "g" }, { name: "milk", quantity: 250, unit: "ml" }, { name: "roasted chana", quantity: 30, unit: "g" }]],
  ["Idli and sambar", "Steam 2 idlis from 120 g fresh batter. Cook 60 g dry toor dal with 100 g carrot for sambar.", [{ name: "idli batter", quantity: 120, unit: "g" }, { name: "toor dal", quantity: 60, unit: "g" }, { name: "carrot", quantity: 100, unit: "g" }]],
  ["Vegetable uttapam with curd", "Cook one uttapam from 150 g fresh batter, 50 g onion and 50 g tomato. Serve with 150 g fresh curd.", [{ name: "dosa batter", quantity: 150, unit: "g" }, { name: "onion", quantity: 50, unit: "g" }, { name: "tomato", quantity: 50, unit: "g" }, { name: "curd", quantity: 150, unit: "g" }]],
];
weeklyPlan.forEach((day, index) => {
  const [title, detail, ingredients] = breakfastInputs[index];
  day.meals[0] = { slot: "Breakfast", title, detail: `${detail} Buy dairy and batter just before use; cook only this meal.`, ingredients };
  const vegetable = ["green beans", "cabbage", "green beans", "carrot", "cabbage", "green beans", "carrot"][index];
  for (const meal of day.meals) {
    delete meal.proteinG; // Recipe nutrition has not been calculated reliably.
    meal.ingredients = meal.ingredients?.map(item => item.name === "vegetables" ? { ...item, name: vegetable } : item.name === "fruit" ? { ...item, name: ["guava", "guava", "apple", "orange", "guava", "apple", "orange"][index] } : item);
    if (meal.slot === "Lunch" || meal.slot === "Dinner") {
      meal.title += ` with ${vegetable}`;
      meal.detail = meal.detail.replace("200 g vegetables", `200 g ${vegetable}`);
    }
    if (meal.slot !== "Snack") meal.ingredients?.push({ name: "cooking oil", quantity: 5, unit: "ml" });
  }
});

export function groceryCategory(name: string): StarterGrocery["category"] {
  if (["guava", "apple", "orange"].includes(name)) return "Fruit";
  if (["green beans", "carrot", "cabbage", "onion", "tomato"].includes(name)) return "Vegetables";
  if (["milk", "curd", "soy chunks"].includes(name)) return "Protein & dairy";
  if (["cooking oil", "coconut"].includes(name)) return "Spices & staples";
  return "Grains & pulses";
}
export const weeklyStarterBasket: StarterGrocery[] = [];
for (const day of weeklyPlan) for (const meal of day.meals) for (const ingredient of meal.ingredients || []) {
  const existing = weeklyStarterBasket.find(item => item.name === ingredient.name && item.unit === ingredient.unit);
  if (existing) existing.quantity += ingredient.quantity;
  else weeklyStarterBasket.push({ ...ingredient, category: groceryCategory(ingredient.name) });
}

export const weeklyGroceries: Record<string, string[]> = Object.fromEntries(
  weeklyPlan.map((day) => [
    day.day,
    [
      ...new Set(
        day.meals.flatMap(
          (meal) => meal.ingredients?.map((item) => item.name) || [],
        ),
      ),
    ],
  ]),
);

export function planForDate(date: string) {
  return weeklyPlan[new Date(`${date}T12:00:00Z`).getUTCDay()];
}
