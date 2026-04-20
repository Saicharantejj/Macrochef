import { addDays, format, startOfWeek } from "date-fns";
import { getTopRecommendations } from "@/lib/recommendations";
import type {
  BehaviorPattern,
  InventoryItem,
  Recipe,
  UserProfile,
  UserRecipeLog,
  WeekPlanAssignment,
} from "@/types/domain";

function shuffle<T>(input: T[]) {
  const copy = [...input];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getWeekDates(baseDate = new Date()) {
  const monday = startOfWeek(baseDate, { weekStartsOn: 1 });
  return Array.from({ length: 7 }).map((_, index) => addDays(monday, index));
}

export async function generateWeeklyPlan(params: {
  profile: UserProfile;
  behavior: BehaviorPattern;
  inventory: InventoryItem[];
  history: UserRecipeLog[];
  recipes: Recipe[];
  rotationRecipeIds: string[];
}): Promise<WeekPlanAssignment[]> {
  const { profile, behavior, inventory, history, recipes, rotationRecipeIds } = params;
  const dates = getWeekDates();

  let candidateRecipes: Recipe[] = [];

  if (rotationRecipeIds.length >= 5) {
    const rotationRecipes = shuffle(
      recipes.filter((recipe) => rotationRecipeIds.includes(recipe.id)),
    ).slice(0, 5);

    const candidatePool = recipes.filter((recipe) => !rotationRecipeIds.includes(recipe.id));
    const topRecommendations = await getTopRecommendations({
      recipes: candidatePool,
      profile,
      inventory,
      history,
      behavior,
      limit: 2,
    });
    const newRecipes = topRecommendations
      .map((item) => candidatePool.find((recipe) => recipe.id === item.recipeId))
      .filter((recipe): recipe is Recipe => Boolean(recipe));

    candidateRecipes = [...rotationRecipes, ...newRecipes];
  } else {
    const topRecommendations = await getTopRecommendations({
      recipes,
      profile,
      inventory,
      history,
      behavior,
      limit: 7,
    });
    candidateRecipes = topRecommendations
      .map((item) => recipes.find((recipe) => recipe.id === item.recipeId))
      .filter((recipe): recipe is Recipe => Boolean(recipe));
  }

  const filled = candidateRecipes.length < 7
    ? [...candidateRecipes, ...shuffle(recipes)].slice(0, 7)
    : candidateRecipes.slice(0, 7);

  return dates.map((date, index) => ({
    date: format(date, "yyyy-MM-dd"),
    recipeId: filled[index % filled.length].id,
  }));
}
