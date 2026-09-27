export type Ingredient = {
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
export type Recipe = {
  id: string;
  name: string;
  subtitle: string;
  diet: "vegetarian" | "eggs" | "fish" | "chicken";
  minutes: number;
  servings: number;
  ingredients: Ingredient[];
  steps: string[];
  pairing: string;
  color: string;
};
const veg = (name: string, quantity: number): Ingredient => ({
  name,
  quantity,
  unit: "g",
  category: "Vegetables",
});
const staple = (name: string, quantity: number): Ingredient => ({
  name,
  quantity,
  unit: "g",
  category: "Spices & staples",
});
const grain = (name: string, quantity: number): Ingredient => ({
  name,
  quantity,
  unit: "g",
  category: "Grains & pulses",
});
// Editable meal ideas, not individualized calorie or weight-loss prescriptions.
export const recipes: Recipe[] = [
  {
    id: "neer-dosa",
    name: "Neer dosa",
    subtitle: "A coastal breakfast, soft and light",
    diet: "vegetarian",
    minutes: 25,
    servings: 2,
    color: "sand",
    ingredients: [grain("rice", 150), staple("coconut", 30), staple("salt", 2)],
    steps: [
      "Soak rice for 4–6 hours, then drain. Soaking is additional to the cooking time.",
      "Blend rice and coconut with water until very smooth. Add salt and enough water for a thin, pourable batter.",
      "Pour a thin layer into a hot lightly greased pan. Cover, cook until set, then fold. Repeat.",
    ],
    pairing:
      "Serve with a vegetable side and a protein such as dal, eggs or curd to suit your preferences.",
  },
  {
    id: "beans-palyaa",
    name: "Beans palya",
    subtitle: "Green beans, coconut & a gentle tempering",
    diet: "vegetarian",
    minutes: 20,
    servings: 2,
    color: "sage",
    ingredients: [
      veg("green beans", 300),
      staple("coconut", 30),
      staple("mustard seeds", 3),
      staple("turmeric", 1),
      veg("curry leaves", 2),
      { name: "oil", quantity: 10, unit: "ml", category: "Spices & staples" },
      staple("salt", 2),
    ],
    steps: [
      "Trim and finely chop the beans.",
      "Warm oil; add mustard seeds and curry leaves. Add beans, turmeric, salt and a splash of water.",
      "Cover and cook until tender. Stir in grated coconut and serve.",
    ],
    pairing:
      "A vegetable side for rice with dal, fish or another protein of your choice.",
  },
  {
    id: "cucumber-kosambari",
    name: "Cucumber kosambari",
    subtitle: "Fresh cucumber, moong & lime",
    diet: "vegetarian",
    minutes: 15,
    servings: 2,
    color: "sage",
    ingredients: [
      veg("cucumber", 250),
      grain("moong dal", 60),
      staple("coconut", 20),
      { name: "lime", quantity: 1, unit: "piece", category: "Fruit" },
      veg("coriander leaves", 10),
      staple("salt", 2),
    ],
    steps: [
      "Soak moong dal until softened, then rinse and cook until tender; cool. Allow extra time for soaking and cooking.",
      "Chop cucumber and coriander.",
      "Toss with dal, coconut, lime juice and salt just before serving.",
    ],
    pairing:
      "Serve as a side; add a grain and more protein as needed for a complete meal.",
  },
  {
    id: "vegetable-sambar",
    name: "Vegetable sambar",
    subtitle: "Dal with pumpkin, carrots & drumstick",
    diet: "vegetarian",
    minutes: 40,
    servings: 2,
    color: "clay",
    ingredients: [
      grain("toor dal", 100),
      veg("pumpkin", 150),
      veg("carrot", 100),
      veg("drumstick", 100),
      veg("tomato", 100),
      staple("tamarind", 10),
      staple("sambar powder", 10),
      staple("turmeric", 1),
      staple("salt", 3),
    ],
    steps: [
      "Rinse and pressure-cook toor dal with water and turmeric until soft.",
      "Simmer chopped vegetables with tamarind water and sambar powder until cooked.",
      "Add mashed dal, adjust water and salt, and simmer together.",
    ],
    pairing: "Pair with rice or idli and a vegetable side.",
  },
  {
    id: "fish-curry",
    name: "Mangalorean-style fish curry",
    subtitle: "Tamarind, coconut & warming spices",
    diet: "fish",
    minutes: 35,
    servings: 2,
    color: "clay",
    ingredients: [
      { name: "fish", quantity: 300, unit: "g", category: "Protein & dairy" },
      staple("coconut", 60),
      veg("onion", 100),
      veg("tomato", 100),
      staple("tamarind", 15),
      staple("turmeric", 2),
      staple("coriander seeds", 8),
      staple("chilli powder", 3),
      staple("salt", 3),
    ],
    steps: [
      "Blend coconut, coriander seeds, chilli powder, turmeric and tamarind with water.",
      "Simmer the paste with sliced onion and tomato until the vegetables soften.",
      "Add cleaned fish; simmer gently until thoroughly cooked. Check for bones before serving.",
    ],
    pairing: "Serve with rice and beans palya. Contains fish and coconut.",
  },
  {
    id: "egg-sukka",
    name: "Egg sukka",
    subtitle: "A simple coconut & spice skillet",
    diet: "eggs",
    minutes: 25,
    servings: 2,
    color: "sand",
    ingredients: [
      { name: "eggs", quantity: 4, unit: "piece", category: "Protein & dairy" },
      veg("onion", 100),
      staple("coconut", 40),
      staple("turmeric", 1),
      staple("chilli powder", 2),
      veg("curry leaves", 2),
      { name: "oil", quantity: 10, unit: "ml", category: "Spices & staples" },
      staple("salt", 2),
    ],
    steps: [
      "Hard-boil and peel the eggs.",
      "Cook chopped onion and curry leaves in oil, then add spices and coconut.",
      "Add halved eggs and a splash of water; warm through gently.",
    ],
    pairing:
      "Serve with a vegetable side and rice or neer dosa. Contains egg and coconut.",
  },
  {
    id: "chicken-sukka",
    name: "Chicken sukka",
    subtitle: "Coastal-style chicken with coconut",
    diet: "chicken",
    minutes: 40,
    servings: 2,
    color: "clay",
    ingredients: [
      {
        name: "chicken",
        quantity: 300,
        unit: "g",
        category: "Protein & dairy",
      },
      veg("onion", 150),
      staple("coconut", 50),
      veg("ginger", 10),
      veg("garlic", 10),
      staple("coriander seeds", 8),
      staple("turmeric", 2),
      staple("chilli powder", 3),
      { name: "oil", quantity: 10, unit: "ml", category: "Spices & staples" },
      staple("salt", 3),
    ],
    steps: [
      "Cook onion, ginger and garlic in oil. Add ground coriander, turmeric and chilli.",
      "Add chicken and a little water. Cover and cook until thoroughly cooked throughout.",
      "Stir in coconut and cook uncovered until the mixture coats the chicken.",
    ],
    pairing:
      "Enjoy with vegetables and a grain of your choice. Contains coconut.",
  },
  {
    id: "curd-rice",
    name: "Curd rice & cucumber",
    subtitle: "A familiar, cooling bowl",
    diet: "vegetarian",
    minutes: 25,
    servings: 2,
    color: "sand",
    ingredients: [
      grain("rice", 120),
      { name: "curd", quantity: 250, unit: "g", category: "Protein & dairy" },
      veg("cucumber", 200),
      veg("ginger", 5),
      veg("curry leaves", 2),
      staple("mustard seeds", 2),
      { name: "oil", quantity: 5, unit: "ml", category: "Spices & staples" },
      staple("salt", 2),
    ],
    steps: [
      "Cook rice, cool promptly, then stir in curd.",
      "Mix in finely chopped cucumber and ginger.",
      "Temper mustard seeds and curry leaves in oil, fold into rice and refrigerate if not serving immediately.",
    ],
    pairing:
      "Add a vegetable side. Contains dairy; not suitable for a dairy exclusion.",
  },
];
export const mealSlots = ["Breakfast", "Lunch", "Dinner", "Snack"] as const;
