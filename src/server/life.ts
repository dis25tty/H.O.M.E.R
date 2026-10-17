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

export type LifeEventStatus =
  | "pending"
  | "active"
  | "completed"
  | "skipped"
  | "snoozed"
  | "expired";

export type ScheduledAction = {
  key: string;
  kind: LifeEventKind;
  time: string;
  title: string;
  detail: string;
  route: string;
  flexible?: boolean;
  hardDeadline?: boolean;
  minSpacingMinutes?: number;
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

export type DayContext = {
  date: string;
  workingFromHome?: boolean;
  officeHoliday?: boolean;
  sickDay?: boolean;
  wakeTime?: string;
  officeLeaveTime?: string;
};


export const checkInSchema = z.object({
  date: dateSchema,
  type: z.enum(["morning", "evening"]),
  daySummary: z.string().trim().max(1000).optional(),
  slept: z.string().trim().max(500).optional(),
  symptoms: z.string().trim().max(1000).default(""),
  morningSneezingSeverity: z.number().int().min(0).max(5).optional(),
  asthmaSymptoms: z.string().trim().max(1000).optional(),
  medication: z.boolean().optional(),
  energy: z.number().int().min(1).max(5).optional(),
  stress: z.number().int().min(1).max(5).optional(),
  hunger: z.number().int().min(1).max(5).optional(),
  mealsFollowed: z.boolean().optional(),
  exercised: z.boolean().optional(),
  waterGoal: z.boolean().optional(),
  weightKg: z.number().min(20).max(400).optional(),
  reflection: z.string().trim().max(5000).optional(),
});

export const lifeActionSchema = z.object({
  eventId: z.string().min(1).max(200).optional(),
  key: z.string().min(1).max(80).optional(),
  date: dateSchema.optional(),
  at: z.string().datetime().optional(),
  action: z.enum([
    "awake",
    "snooze",
    "skip",
    "start-checkin",
    "feeling-good",
    "not-feeling-well",
    "later",
    "starting-now",
    "already-ready",
    "delay",
    "leaving-now",
    "already-left",
    "working-from-home",
    "start-evening-checkin",
    "tired",
    "good-day",
    "medicine-taken",
    "exercise-skip",
    "reached-home",
    "bad-day",
  ]),
  minutes: z.number().int().min(1).max(240).default(10),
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
        detail: "Good morning. Ready to start your day?",
        route: "Today",
        flexible: true,
      },
      {
        key: "morning-check-in",
        kind: "MORNING_CHECK_IN",
        time: "07:05",
        title: "Morning check-in",
        detail:
          "Log sleep, sneezing/asthma symptoms, medication status and movement.",
        route: "Today",
        flexible: true,
        minSpacingMinutes: 5,
        checkIn: "morning",
      },
      {
        key: "wellness-routine",
        kind: "WELLNESS_ROUTINE",
        time: "07:15",
        title: "Wellness routine",
        detail: "Review today's yoga or exercise plan.",
        route: "Wellness",
        flexible: true,
        minSpacingMinutes: 10,
      },
      {
        key: "office-prep",
        kind: "GET_READY_FOR_OFFICE",
        time: "08:15",
        title: "Office preparation",
        detail: "Pack essentials, medication and water, and leave buffer.",
        route: "Today",
        hardDeadline: true,
      },
      {
        key: "leave-office",
        kind: "LEAVE_FOR_OFFICE",
        time: "08:45",
        title: "Leave for office",
        detail: "Leave around 8:45 AM.",
        route: "Today",
        hardDeadline: true,
      },
      {
        key: "evening-check-in",
        kind: "EVENING_CHECK_IN",
        time: "18:30",
        title: "Welcome back",
        detail: "How was your day?",
        route: "Today",
        flexible: true,
        checkIn: "evening",
      },
      {
        key: "dinner-workout",
        kind: "DINNER_OR_WORKOUT_DECISION",
        time: "19:00",
        title: "Rest or workout decision",
        detail: "Choose the next realistic step from rest or movement.",
        route: "Wellness",
        flexible: true,
      },
      {
        key: "learning-applications",
        kind: "LEARNING_OR_APPLICATIONS",
        time: "21:00",
        title: "Learning or applications",
        detail: "One focused career or learning block if energy allows.",
        route: "Today",
        flexible: true,
      },
      {
        key: "journal-prep",
        kind: "JOURNAL_TOMORROW_PREP",
        time: "22:30",
        title: "Journal and tomorrow prep",
        detail: "Reflect briefly and check tomorrow's first step.",
        route: "Journal",
        flexible: true,
      },
    ],
  };
}

export function lifeRoutine(s: Store): LifeRoutine {
  const profile = s.setting("profile", { timezone: "Asia/Kolkata" });
  const saved = s.setting<LifeRoutine | null>("lifeRoutine", null);
  if (saved) return { ...saved, actions: saved.actions.map(withoutFoodPrompts) };
  const routine = defaultLifeRoutine(profile.timezone);
  s.set("lifeRoutine", routine);
  return routine;
}

function withoutFoodPrompts<T extends { title: string; detail: string }>(value: T): T {
  const replacements: Record<string, string> = {
    "Dinner or workout decision": "Rest or workout decision",
    "Choose the next realistic step from food, rest or movement.": "Choose the next realistic step from rest or movement.",
    "Log sleep, sneezing/asthma symptoms, medication status, movement and breakfast.": "Log sleep, sneezing/asthma symptoms, medication status and movement.",
    "Review today's yoga or exercise plan and breakfast.": "Review today's yoga or exercise plan.",
    "Pack essentials, medication, water, lunch/snack and leave buffer.": "Pack essentials, medication and water, and leave buffer.",
  };
  return { ...value, title: replacements[value.title] || value.title, detail: replacements[value.detail] || value.detail };
}

function minutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function timeFromMinutes(value: number) {
  const clamped = Math.max(0, Math.min(1439, value));
  return `${String(Math.floor(clamped / 60)).padStart(2, "0")}:${String(
    clamped % 60,
  ).padStart(2, "0")}`;
}

function localTime(date: Date, timezone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

function parseInstant(value: string) {
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : 0;
}

function eventId(date: string, key: string) {
  return `life:${date}:${key}`;
}

function notificationId(id: string, count: number) {
  return `${id}:notification:${count}`;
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

function actionButtons(kind: LifeEventKind) {
  if (kind === "WAKE_UP")
    return [
      { label: "I'm awake", action: "awake" },
      { label: "Snooze 10 min", action: "snooze", minutes: 10 },
      { label: "Skip", action: "skip" },
    ];
  if (kind === "MORNING_CHECK_IN")
    return [
      { label: "Start check-in", action: "start-checkin" },
      { label: "Feeling good", action: "feeling-good" },
      { label: "Not feeling well", action: "not-feeling-well" },
      { label: "Later", action: "later", minutes: 15 },
    ];
  if (kind === "GET_READY_FOR_OFFICE")
    return [
      { label: "Starting now", action: "starting-now" },
      { label: "Already ready", action: "already-ready" },
      { label: "Delay 15 min", action: "delay", minutes: 15 },
    ];
  if (kind === "LEAVE_FOR_OFFICE")
    return [
      { label: "Leaving now", action: "leaving-now" },
      { label: "Already left", action: "already-left" },
      { label: "Working from home", action: "working-from-home" },
      { label: "Delay", action: "delay", minutes: 15 },
    ];
  if (kind === "EVENING_CHECK_IN")
    return [
      { label: "Start evening check-in", action: "start-evening-checkin" },
      { label: "I'm tired", action: "tired" },
      { label: "Good day", action: "good-day" },
      { label: "Later", action: "later", minutes: 20 },
    ];
  return [
    { label: "Starting now", action: "starting-now" },
    { label: "Skip", action: "skip" },
    { label: "Later", action: "later", minutes: 20 },
  ];
}

function dayContext(s: Store, date: string): DayContext {
  const row = s.all("day-context").find((item) => item.date === date);
  return row ? (row as unknown as DayContext) : { date };
}

function setDayContext(s: Store, patch: Partial<DayContext> & { date: string }) {
  const old = s.all("day-context").find((item) => item.date === patch.date);
  const row = s.put("day-context", { ...(old || { date: patch.date }), ...patch }, old?.id);
  s.audit("life.context", row.id);
  return row;
}

function completionKey(action: ScheduledAction) {
  if (action.kind === "WAKE_UP") return "life:wake-up";
  if (action.kind === "MORNING_CHECK_IN") return "life:morning-check-in";
  if (action.kind === "WELLNESS_ROUTINE") return "life:exercised";
  if (action.kind === "GET_READY_FOR_OFFICE") return "life:office-ready";
  if (action.kind === "LEAVE_FOR_OFFICE") return "life:left-office";
  if (action.kind === "EVENING_CHECK_IN") return "life:evening-check-in";
  if (action.kind === "JOURNAL_TOMORROW_PREP") return "life:journal";
  return `life:${action.key}`;
}

function isCompletedByExistingData(s: Store, date: string, action: ScheduledAction) {
  const checks = s.all("wellness-check").filter((row) => row.date === date);
  const checkIns = s.all("life-checkin").filter((row) => row.date === date);
  if (checks.some((row) => row.key === completionKey(action) && row.done))
    return true;
  if (action.kind === "MORNING_CHECK_IN")
    return checkIns.some((row) => row.type === "morning");
  if (action.kind === "EVENING_CHECK_IN")
    return checkIns.some((row) => row.type === "evening");
  if (action.kind === "JOURNAL_TOMORROW_PREP")
    return s.all("journal").some((row) => row.date === date);
  return false;
}

function adaptedActions(s: Store, routine: LifeRoutine, date: string) {
  const context = dayContext(s, date);
  const wake = s.all("life-event").find((row) => row.id === eventId(date, "wake-up"));
  const wakeDoneTime =
    context.wakeTime ||
    (wake?.completedAt ? localTime(new Date(wake.completedAt), routine.timezone) : "");
  let lastFlexible = wakeDoneTime ? minutes(wakeDoneTime) : null;
  return routine.actions
    .filter((action) => {
      if (
        (context.workingFromHome || context.officeHoliday) &&
        ["GET_READY_FOR_OFFICE", "LEAVE_FOR_OFFICE"].includes(action.kind)
      )
        return false;
      return true;
    })
    .map((action) => {
      if (action.kind === "WAKE_UP") return action;
      if (!action.flexible || !lastFlexible) return action;
      const base = minutes(action.time);
      const spacing = action.minSpacingMinutes ?? 5;
      const shifted = Math.max(base, lastFlexible + spacing);
      if (action.hardDeadline) return action;
      lastFlexible = shifted;
      return { ...action, time: timeFromMinutes(shifted) };
    });
}

function eventFromAction(
  s: Store,
  date: string,
  action: ScheduledAction,
  routine: LifeRoutine,
) {
  const id = eventId(date, action.key);
  const old = s.all("life-event").find((row) => row.id === id);
  if (old) {
    if (
      old.status === "pending" &&
      (old.scheduledTime !== action.time || old.title !== action.title)
    )
      return s.put(
        "life-event",
        {
          ...old,
          scheduledTime: action.time,
          scheduledAt: `${date}T${action.time}:00`,
          title: action.title,
          detail: action.detail,
          route: action.route,
          eventType: action.kind,
          metadata: { ...(old.metadata || {}), adapted: old.scheduledTime !== action.time },
        },
        id,
      );
    return withoutFoodPrompts({ ...old, title: old.title, detail: old.detail });
  }
  return s.put(
    "life-event",
    {
      date,
      key: action.key,
      eventType: action.kind,
      title: action.title,
      detail: action.detail,
      route: action.route,
      scheduledTime: action.time,
      scheduledAt: `${date}T${action.time}:00`,
      triggeredAt: "",
      completedAt: "",
      status: isCompletedByExistingData(s, date, action) ? "completed" : "pending",
      actionTaken: "",
      source: "life-engine",
      notificationCount: 0,
      nextTriggerAt: "",
      actions: actionButtons(action.kind),
      metadata: {
        routineId: routine.id,
        flexible: !!action.flexible,
        hardDeadline: !!action.hardDeadline,
      },
    },
    id,
  );
}

export function ensureLifeEvents(s: Store, at = new Date()) {
  const routine = lifeRoutine(s);
  const date = localDate(at, routine.timezone);
  return ensureLifeEventsForDate(s, date);
}

function ensureLifeEventsForDate(s: Store, date: string) {
  const routine = lifeRoutine(s);
  return adaptedActions(s, routine, date).map((action) =>
    eventFromAction(s, date, action, routine),
  );
}

function markExistingCompletions(s: Store, date: string) {
  for (const event of s
    .all("life-event")
    .filter((row) => row.date === date && ["pending", "active", "snoozed"].includes(row.status))) {
    const action = lifeRoutine(s).actions.find((item) => item.key === event.key);
    if (action && isCompletedByExistingData(s, date, action))
      s.put(
        "life-event",
        {
          ...event,
          status: "completed",
          completedAt: event.completedAt || now(),
          actionTaken: event.actionTaken || "existing-record",
        },
        event.id,
      );
  }
}

export function emitLifeNotifications(s: Store, at = new Date()) {
  const routine = lifeRoutine(s);
  if (!routine.enabled) return [];
  const date = localDate(at, routine.timezone);
  ensureLifeEvents(s, at);
  markExistingCompletions(s, date);
  const current = minutes(localTime(at, routine.timezone));
  const events: any[] = s
    .all("life-event")
    .filter((event) => event.date === date)
    .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
  const next = events.find((event) => {
    if (!["pending", "snoozed"].includes(event.status)) return false;
    if (event.nextTriggerAt) return parseInstant(event.nextTriggerAt) <= at.getTime();
    return minutes(event.scheduledTime) <= current;
  });
  if (!next) return [];
  const count = Number(next.notificationCount || 0) + 1;
  const event = s.put(
    "life-event",
    {
      ...next,
      status: "active",
      triggeredAt: next.triggeredAt || at.toISOString(),
      notificationCount: count,
      nextTriggerAt: "",
    },
    next.id,
  );
  const unread = s
    .all("notification")
    .some((row) => row.lifeEventId === event.id && !row.read);
  if (unread) return [];
  return [
    s.put(
      "notification",
      {
        date,
        type: "life",
        lifeKey: event.key,
        lifeEventId: event.id,
        text: `${event.title}. ${event.detail}`,
        read: false,
        route: event.route,
        actions: event.actions,
        createdAt: at.toISOString(),
      },
      notificationId(event.id, count),
    ),
  ];
}

function completeEvent(
  s: Store,
  event: any,
  actionTaken: string,
  status: LifeEventStatus = "completed",
) {
  const row = s.put(
    "life-event",
    {
      ...event,
      status,
      completedAt: status === "completed" || status === "skipped" ? now() : event.completedAt,
      actionTaken,
      nextTriggerAt: "",
    },
    event.id,
  );
  for (const n of s.all("notification").filter((item) => item.lifeEventId === event.id && !item.read))
    s.put("notification", { ...n, read: true }, n.id);
  return row;
}

function snoozeEvent(s: Store, event: any, minutesValue: number, actionTaken = "snooze") {
  const nextTriggerAt = new Date(Date.now() + minutesValue * 60000).toISOString();
  for (const n of s.all("notification").filter((item) => item.lifeEventId === event.id && !item.read))
    s.put("notification", { ...n, read: true }, n.id);
  return s.put(
    "life-event",
    { ...event, status: "snoozed", nextTriggerAt, actionTaken },
    event.id,
  );
}

function findEventForAction(s: Store, input: z.infer<typeof lifeActionSchema>) {
  if (input.eventId) return s.get(input.eventId, "life-event");
  const routine = lifeRoutine(s);
  const date =
    input.date || localDate(new Date(), routine.timezone);
  ensureLifeEventsForDate(s, date);
  const event =
    s.all("life-event").find((row) => row.date === date && row.key === input.key) ||
    s
      .all("life-event")
      .filter((row) => row.date === date && ["active", "snoozed", "pending"].includes(row.status))
      .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime))[0];
  if (!event) throw new Error("Life event not found.");
  return event;
}

export function handleLifeAction(s: Store, input: unknown) {
  const v = lifeActionSchema.parse(input);
  return s.transaction(() => {
    const event = findEventForAction(s, v);
    const date = event.date;
    if (["snooze", "later", "delay"].includes(v.action))
      return { event: snoozeEvent(s, event, v.minutes, v.action), context: dayContext(s, date) };
    if (v.action === "working-from-home") {
      const context = setDayContext(s, { date, workingFromHome: true });
      for (const row of s
        .all("life-event")
        .filter(
          (item) =>
            item.date === date &&
            ["office-prep", "leave-office"].includes(item.key) &&
            !["completed", "skipped"].includes(item.status),
        ))
        completeEvent(s, row, "working-from-home", "skipped");
      return { event: completeEvent(s, event, v.action, "skipped"), context };
    }
    if (v.action === "awake") {
      const time = localTime(v.at ? new Date(v.at) : new Date(), lifeRoutine(s).timezone);
      setDayContext(s, { date, wakeTime: time });
      checkSet(s, { date, key: "life:wake-up", done: true });
      return { event: completeEvent(s, event, v.action), context: dayContext(s, date) };
    }
    if (v.action === "medicine-taken")
      checkSet(s, { date, key: "life:medication", done: true });
    if (["already-ready", "starting-now"].includes(v.action))
      checkSet(s, { date, key: "life:office-ready", done: true });
    if (["leaving-now", "already-left"].includes(v.action))
      checkSet(s, { date, key: "life:left-office", done: true });
    if (v.action === "exercise-skip")
      checkSet(s, { date, key: "life:exercised", done: false });
    if (["feeling-good", "not-feeling-well"].includes(v.action))
      submitLifeCheckIn(s, {
        date,
        type: "morning",
        symptoms: v.action === "not-feeling-well" ? "Not feeling well" : "",
        medication: undefined,
      });
    if (["tired", "good-day", "bad-day", "reached-home"].includes(v.action))
      submitLifeCheckIn(s, {
        date,
        type: "evening",
        daySummary:
          v.action === "good-day"
            ? "Good day"
            : v.action === "bad-day"
              ? "Bad day"
              : v.action === "tired"
                ? "Tired"
                : "Reached home",
        energy: v.action === "tired" ? 2 : v.action === "good-day" ? 4 : undefined,
      });
    if (v.action === "skip") return { event: completeEvent(s, event, v.action, "skipped"), context: dayContext(s, date) };
    return { event: completeEvent(s, event, v.action), context: dayContext(s, date) };
  });
}

export function healthInsights(s: Store, date: string) {
  const end = new Date(date + "T12:00:00Z");
  const days = Array.from({ length: 7 }, (_, index) => {
    const d = new Date(end);
    d.setUTCDate(d.getUTCDate() - (6 - index));
    return d.toISOString().slice(0, 10);
  });
  const checkIns = s.all("life-checkin").filter((row) => days.includes(row.date));
  const checks = s.all("wellness-check").filter((row) => days.includes(row.date));
  const weights = s
    .all("weight")
    .filter((row) => row.date <= date)
    .sort((a, b) => a.date.localeCompare(b.date));
  const sneezeDays = new Set(
    checkIns
      .filter(
        (row) =>
          row.type === "morning" &&
          (row.symptoms || Number(row.morningSneezingSeverity || 0) > 0),
      )
      .map((row) => row.date),
  ).size;
  const energyValues = checkIns
    .map((row) => row.energy)
    .filter((value) => typeof value === "number");
  const exerciseDays = new Set(
    checks
      .filter((row) => row.key === "life:exercised" && row.done)
      .map((row) => row.date),
  ).size;
  const firstWeight = weights.at(0);
  const lastWeight = weights.at(-1);
  return {
    sneezeSummary: `Morning sneezing was reported ${sneezeDays} of the last 7 mornings.`,
    exerciseSummary: `Exercise was completed ${exerciseDays} times in the last 7 days.`,
    energySummary: energyValues.length
      ? `Average recorded energy this week is ${(
          energyValues.reduce((sum, value) => sum + value, 0) /
          energyValues.length
        ).toFixed(1)}/5.`
      : "No energy average yet this week.",
    weightSummary:
      firstWeight && lastWeight && firstWeight.id !== lastWeight.id
        ? `Weight changed by ${(lastWeight.kg - firstWeight.kg).toFixed(1)} kg from ${firstWeight.date} to ${lastWeight.date}.`
        : "No multi-entry weight trend yet.",
  };
}

function relevantNow(s: Store, date: string, current: number, events: any[]) {
  const pending = events.filter((event) =>
    ["pending", "active", "snoozed"].includes(event.status),
  );
  const due = pending.find((event) => {
    if (event.nextTriggerAt) return parseInstant(event.nextTriggerAt) <= Date.now();
    return minutes(event.scheduledTime) <= current;
  });
  if (due) return due;
  const learning = s
    .all("study")
    .find((task) => task.date === date && task.state === "planned");
  if (current >= 21 * 60 && learning)
    return {
      key: "learning-now",
      kind: "LEARNING_OR_APPLICATIONS",
      title: "Continue today's learning plan",
      detail: `${learning.topic} · ${learning.minutes} min`,
      route: "Learning",
      status: "active",
    };
  return (
    pending[0] || {
      key: "caught-up",
      kind: "NONE",
      title: "You're caught up",
      detail: events.find((event) => minutes(event.scheduledTime) > current)
        ? `Next: ${events.find((event) => minutes(event.scheduledTime) > current).title}.`
        : "No urgent routine step is waiting.",
      route: "Today",
      status: "completed",
    }
  );
}

export function lifeState(s: Store, at = new Date()) {
  const routine = lifeRoutine(s);
  const date = localDate(at, routine.timezone);
  ensureLifeEvents(s, at);
  markExistingCompletions(s, date);
  const time = localTime(at, routine.timezone);
  const current = minutes(time);
  const events: any[] = s
    .all("life-event")
    .filter((row) => row.date === date)
    .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime))
    .map((event) => ({ ...event, kind: event.eventType || event.kind }));
  const nowAction = relevantNow(s, date, current, events);
  const nextAction =
    events.find(
      (event) =>
        ["pending", "snoozed"].includes(event.status) &&
        event.id !== nowAction.id &&
        minutes(event.scheduledTime) >= current,
    ) || events.find((event) => event.id !== nowAction.id);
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
    context: dayContext(s, date),
    now: nowAction,
    next: nextAction,
    events,
    insights: healthInsights(s, date),
    health: {
      medicationLogged: checks.some((row) => row.key === "life:medication" && row.done),
      symptomsLogged: checkIns.some((row) => row.symptoms || row.asthmaSymptoms),
      mealsFollowed: checks.some((row) => row.key === "life:meals-followed" && row.done),
      exercised: checks.some((row) => row.key === "life:exercised" && row.done),
      waterGoal: checks.some((row) => row.key === "life:water-goal" && row.done),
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
    if (v.waterGoal !== undefined)
      checkSet(s, { date: v.date, key: "life:water-goal", done: v.waterGoal });
    if (v.weightKg) weightSet(s, { date: v.date, kg: v.weightKg, note: "Life check-in" });
    if (v.reflection || v.daySummary)
      s.put("journal", {
        date: v.date,
        text: v.reflection || v.daySummary,
        mood: moodFromEnergy(v.energy),
        energy: journalEnergy(v.energy),
      });
    const symptomText = [v.symptoms, v.asthmaSymptoms]
      .filter(Boolean)
      .join(" ");
    if (symptomText)
      s.put("memory", {
        text: `${v.date} ${v.type} symptoms: ${symptomText}`,
        type: "context",
        scope: "companion",
        confirmed: true,
        confidence: 1,
        source: "Life check-in",
        expiresAt: new Date(Date.now() + 90 * 86400000).toISOString(),
      });
    const event = s
      .all("life-event")
      .find(
        (item) =>
          item.date === v.date &&
          item.key === (v.type === "morning" ? "morning-check-in" : "evening-check-in"),
      );
    if (event) completeEvent(s, event, `${v.type}-check-in`);
    checkSet(s, {
      date: v.date,
      key: v.type === "morning" ? "life:morning-check-in" : "life:evening-check-in",
      done: true,
    });
    s.audit("life.checkin", row.id);
    return row;
  });
}

export function lifeChatAction(s: Store, text: string, date: string) {
  const lower = text.trim().toLowerCase();
  if (/^(?:i'?m|i am) awake\b/.test(lower))
    return { reply: "Marked you awake. Morning check-in is next.", result: handleLifeAction(s, { date, key: "wake-up", action: "awake" }) };
  if (/medicine|medication/.test(lower) && /took|taken|done|completed/.test(lower))
    return { reply: "Marked regular medication as completed for today.", result: handleLifeAction(s, { date, action: "medicine-taken" }) };
  if (/skip .*exercise|exercise .*skip/.test(lower))
    return { reply: "Skipped exercise for today. I will not keep nudging you about that same item.", result: handleLifeAction(s, { date, key: "wellness-routine", action: "exercise-skip" }) };
  const snooze = lower.match(/remind me .*?(\d{1,3})\s*(?:min|minute)/);
  if (snooze)
    return { reply: `Snoozed the current life event for ${snooze[1]} minutes.`, result: handleLifeAction(s, { date, action: "snooze", minutes: Number(snooze[1]) }) };
  if (/working from home/.test(lower))
    return { reply: "Marked today as working from home. Office-leaving reminders are skipped for today only.", result: handleLifeAction(s, { date, key: "leave-office", action: "working-from-home" }) };
  if (/reached home/.test(lower))
    return { reply: "Welcome back. I marked the evening check-in as started for today.", result: handleLifeAction(s, { date, key: "evening-check-in", action: "reached-home" }) };
  if (/bad day/.test(lower))
    return { reply: "I saved that as today's evening context. We can keep the next step small.", result: handleLifeAction(s, { date, key: "evening-check-in", action: "bad-day" }) };
  if (/what should i do now|what.*now/.test(lower)) {
    const state = lifeState(s);
    return { reply: `${state.now.title}. ${state.now.detail}`, result: state.now };
  }
  return null;
}
