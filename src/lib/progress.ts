import { differenceInCalendarDays, format, subDays } from "date-fns";
import { EMPTY_MACROS } from "@/lib/macro";
import type {
  DailyCheckin,
  DailyMacroSnapshot,
  Recipe,
  UserProfile,
  UserRecipeLog,
} from "@/types/domain";

export function buildDailyMacroSnapshots(
  logs: UserRecipeLog[],
  recipes: Recipe[],
  checkins: DailyCheckin[],
  days = 30,
): DailyMacroSnapshot[] {
  const recipeMap = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  const checkinMap = new Map(checkins.map((item) => [item.checkinDate, item]));

  return Array.from({ length: days }).map((_, index) => {
    const date = format(subDays(new Date(), days - 1 - index), "yyyy-MM-dd");
    const dayLogs = logs.filter((log) => log.madeDate === date && log.completed);
    const macros = dayLogs.reduce(
      (acc, log) => {
        const recipe = recipeMap.get(log.recipeId);
        if (!recipe) return acc;
        return {
          calories: acc.calories + recipe.macros.calories,
          protein: acc.protein + recipe.macros.protein,
          carbs: acc.carbs + recipe.macros.carbs,
          fat: acc.fat + recipe.macros.fat,
        };
      },
      { ...EMPTY_MACROS },
    );

    return {
      date,
      ...macros,
      macrosHit: checkinMap.get(date)?.macrosHit ?? false,
    };
  });
}

export function calculateProgressStats(params: {
  profile: UserProfile;
  logs: UserRecipeLog[];
  checkins: DailyCheckin[];
  snapshots: DailyMacroSnapshot[];
}) {
  const { profile, logs, checkins, snapshots } = params;
  const completedLogs = logs.filter((log) => log.completed);
  const macrosHitCount = checkins.filter((checkin) => checkin.macrosHit).length;
  const macroHitRate = checkins.length
    ? Math.round((macrosHitCount / checkins.length) * 100)
    : 0;

  const hoursSaved = Math.round(completedLogs.length * 0.35);
  const moneySaved = completedLogs.length * 8;
  const wasteReduction = Math.min(60, Math.round(completedLogs.length * 0.8));
  const activeDays = snapshots.filter((item) => item.calories > 0).length;

  const dateThirtyDaysAgo = subDays(new Date(), 30);
  const recentRecipes = completedLogs.filter(
    (log) => differenceInCalendarDays(new Date(log.madeDate), dateThirtyDaysAgo) >= 0,
  ).length;

  return {
    streakDays: profile.streakDays,
    totalRecipes: completedLogs.length,
    macroHitRate,
    hoursSaved,
    moneySaved,
    wasteReduction,
    activeDays,
    recentRecipes,
  };
}
