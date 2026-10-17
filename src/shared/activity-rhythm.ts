import { dailyRhythm } from "./weekly-plan";

export const activityRhythm = dailyRhythm
  .filter((item) => item.type !== "Meal")
  .map((item) => {
    if (item.key === "leave-home")
      return {
        ...item,
        detail: "Take your essentials and leave time for your commute.",
      };
    if (item.key === "prepare-tomorrow")
      return {
        ...item,
        detail:
          "Set out your clothes, pack your bag and choose tomorrow's priorities.",
      };
    return item;
  });
