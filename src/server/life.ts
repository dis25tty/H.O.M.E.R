import { z } from "zod";
import { Store, localDate, now } from "./db.js";
import { planForDate } from "../shared/weekly-plan.js";
import { checkSet, dateSchema, weightSet } from "./wellness.js";

export type LifeEventKind =
  | "WAKE_UP"
  | "MORNING_CHECK_IN"
  | "WELLNESS_ROUTINE"
  | "GET_READY_FOR_OFFICE"
  | "LEAVE_FOR_OFFICE"
  | "EVENING_CHECK_IN"
  | "DINNER_OR_WORKOUT_DECISION"
  | "LEARNING_OR_APPLICATIONS"
  | "JOURNAL_TOMORROW_PREP";

export type ScheduledAction = {
  key: string;
  kind: LifeEventKind;
  time: string;
  title: string;
  detail: string;
  route: string;
  checkIn?: "morning" | "evening";
};

export type LifeRoutine = {
  id: string;
  title: string;
  enabled: boolean;
  timezone: string;
  leaveForOffice: string;
  actions: ScheduledAction[];
};

const timeSchema = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);

export const checkInSchema = z.object({
  date: dateSchema,
  type: z.enum(["morning", "evening"]),
  slept: z.string().trim().max(500).optional(),
  symptoms: z.string().trim().max(1000).default(""),
  medication: z.boolean().optional(),
  energy: z.number().int().min(1).max(5).optional(),
  stress: z.number().int().min(1).max(5).optional(),
  hunger: z.number().int().min(1).max(5).optional(),
  mealsFollowed: z.boolean().optional(),
  exercised: z.boolean().optional(),
  weightKg: z.number().min(20).max(400).optional(),
  reflection: z.string().trim().max(5000).optional(),
});

export function defaultLifeRoutine(timezone = "Asia/Kolkata"): LifeRoutine {
  return {
    id: "default-workday",
    title: "Workday routine",
    enabled: true,
    timezone,
    leaveForOffice: "08:45",
    actions: [
      {
        key: "wake-up",
        kind: "WAKE_UP",
        time: "07:00",
        title: "Wake up",
        detail: "Start gently. Drink water and open the morning wellness flow.",
        route: "Today",
      },
      {
        key: "morning-check-in",
        kind: "MORNING_CHECK_IN",
        time: "07:05",
        title: "Morning check-in",
        detail:
          "Log sleep, sneezing/asthma symptoms, medication status, movement and breakfast.",
        route: "Today",
        checkIn: "morning",
      },
      {
        key: "wellness-routine",
        kind: "WELLNESS_ROUTINE",
        time: "07:15",
        title: "Wellness routine",
        detail: "Review today's yoga or exercise plan and breakfast.",
        route: "Wellness",
      },
      {
        key: "office-prep",
        kind: "GET_READY_FOR_OFFICE",
        time: "08:15",
        title: "Office preparation",
        detail: "Pack essentials, medication, water, lunch/snack and leave buffer.",
        route: "Today",
      },
      {
        key: "leave-office",
        kind: "LEAVE_FOR_OFFICE",
        time: "08:45",
        title: "Leave for office",
        detail: "Leave around 8:45 AM.",
        route: "Today",
      },
      {
        key: "evening-check-in",
        kind: "EVENING_CHECK_IN",
        time: "18:30",
        title: "Welcome back",
        detail:
          "Log day, energy, stress, hunger, symptoms, meals, exercise and reflection.",
        route: "Today",
        checkIn: "evening",
      },
      {
        key: "dinner-workout",
        kind: "DINNER_OR_WORKOUT_DECISION",
        time: "19:00",
        title: "Dinner or workout decision",
        detail: "Choose the next realistic step from food, rest or movement.",
        route: "Wellness",
      },
      {
        key: "learning-applications",
        kind: "LEARNING_OR_APPLICATIONS",
        time: "21:00",
        title: "Learning or applications",
        detail: "One focused career or learning block if energy allows.",
        route: "Today",
      },
      {
        key: "journal-prep",
        kind: "JOURNAL_TOMORROW_PREP",
        time: "22:30",
        title: "Journal and tomorrow prep",
        detail: "Reflect briefly and check tomorrow's first step.",
        route: "Journal",
      },
    ],
  };
}

export function lifeRoutine(s: Store): LifeRoutine {
  const profile = s.setting("profile", { timezone: "Asia/Kolkata" });
  const saved = s.setting<LifeRoutine | null>("lifeRoutine", null);
  if (saved) return saved;
  const routine = defaultLifeRoutine(profile.timezone);
  s.set("lifeRoutine", routine);
  return routine;
}

function minutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function localTime(date: Date, timezone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

function moodFromEnergy(energy?: number) {
  if (!energy) return "Okay";
  if (energy >= 5) return "Great";
  if (energy >= 4) return "Good";
  if (energy >= 3) return "Okay";
  return "Low";
}

function journalEnergy(energy?: number) {
  if (!energy) return "Medium";
  if (energy >= 4) return "High";
  if (energy <= 2) return "Low";
  return "Medium";
}

function notificationId(date: string, action: ScheduledAction) {
  return `life:${date}:${action.key}`;
}

export function emitLifeNotifications(s: Store, at = new Date()) {
  const routine = lifeRoutine(s);
  if (!routine.enabled) return [];
  const date = localDate(at, routine.timezone);
  const time = localTime(at, routine.timezone);
  const due = routine.actions.filter((action) => action.time === time);
  const created = [];
  for (const action of due) {
    const id = notificationId(date, action);
    if (s.all("notification").some((n) => n.id === id)) continue;
    created.push(
      s.put(
        "notification",
        {
          date,
          type: "life",
          lifeKey: action.key,
          text: `${action.title}. ${action.detail}`,
          read: false,
          route: action.route,
          createdAt: now(),
        },
        id,
      ),
    );
  }
  return created;
}

export function lifeState(s: Store, at = new Date()) {
  const routine = lifeRoutine(s);
  const date = localDate(at, routine.timezone);
  const time = localTime(at, routine.timezone);
  const current = minutes(time);
  const actions = [...routine.actions].sort((a, b) => a.time.localeCompare(b.time));
  const nowAction =
    [...actions].reverse().find((action) => minutes(action.time) <= current) ||
    actions[0];
  const nextAction =
    actions.find((action) => minutes(action.time) > current) || actions[0];
  const plan = planForDate(date);
  const checks = s.all("wellness-check").filter((row) => row.date === date);
  const checkIns = s.all("life-checkin").filter((row) => row.date === date);
  const latestWeight = s
    .all("weight")
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  const unread = s
    .all("notification")
    .filter((n) => !n.read && (n.type === "life" || n.type === "checkin"));
  return {
    date,
    time,
    routine,
    now: nowAction,
    next: nextAction,
    health: {
      medicationLogged: checks.some((row) => row.key === "life:medication" && row.done),
      symptomsLogged: checkIns.some((row) => row.symptoms),
      mealsFollowed: checks.some((row) => row.key === "life:meals-followed" && row.done),
      exercised: checks.some((row) => row.key === "life:exercised" && row.done),
      weightKg: latestWeight?.kg ?? null,
      weightDate: latestWeight?.date ?? null,
      breakfast: plan.meals.find((meal) => meal.slot === "Breakfast"),
      exercise: plan.workout,
    },
    checkIns,
    unread,
  };
}

export function submitLifeCheckIn(s: Store, input: unknown) {
  const v = checkInSchema.parse(input);
  return s.transaction(() => {
    const old = s
      .all("life-checkin")
      .find((row) => row.date === v.date && row.type === v.type);
    const row = s.put("life-checkin", v, old?.id);
    if (v.medication !== undefined)
      checkSet(s, { date: v.date, key: "life:medication", done: v.medication });
    if (v.mealsFollowed !== undefined)
      checkSet(s, {
        date: v.date,
        key: "life:meals-followed",
        done: v.mealsFollowed,
      });
    if (v.exercised !== undefined)
      checkSet(s, { date: v.date, key: "life:exercised", done: v.exercised });
    if (v.weightKg) weightSet(s, { date: v.date, kg: v.weightKg, note: "Life check-in" });
    if (v.reflection)
      s.put("journal", {
        date: v.date,
        text: v.reflection,
        mood: moodFromEnergy(v.energy),
        energy: journalEnergy(v.energy),
      });
    if (v.symptoms)
      s.put("memory", {
        text: `${v.date} ${v.type} symptoms: ${v.symptoms}`,
        type: "context",
        scope: "companion",
        confirmed: true,
        confidence: 1,
        source: "Life check-in",
        expiresAt: new Date(Date.now() + 90 * 86400000).toISOString(),
      });
    s.audit("life.checkin", row.id);
    return row;
  });
}
