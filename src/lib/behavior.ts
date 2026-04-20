import { todayIsoDate } from "@/lib/utils";
import type { BehaviorPattern, Recipe, UserRecipeLog } from "@/types/domain";

const PROTEIN_KEYWORDS = [
  "chicken",
  "beef",
  "turkey",
  "tofu",
  "salmon",
  "shrimp",
  "tuna",
  "egg",
  "tempeh",
];

function topFrequencies(source: Record<string, number>, total: number) {
  return Object.entries(source)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, frequency: total === 0 ? 0 : Number((count / total).toFixed(2)) }));
}

export function updateUserBehaviorPatterns(history: UserRecipeLog[], recipes: Recipe[]): BehaviorPattern {
  const recipeMap = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  const completed = history.filter((entry) => entry.completed);

  const proteinCounts: Record<string, number> = {};
  const cuisineCounts: Record<string, number> = {};

  let cookTimeTotal = 0;
  let cookTimeCount = 0;
  let repeatCount = 0;
  const seenRecipes = new Set<string>();

  completed.forEach((entry) => {
    const recipe = recipeMap.get(entry.recipeId);
    if (!recipe) return;

    recipe.ingredients.forEach((ingredient) => {
      const token = PROTEIN_KEYWORDS.find((keyword) => ingredient.name.toLowerCase().includes(keyword));
      if (token) {
        proteinCounts[token] = (proteinCounts[token] ?? 0) + 1;
      }
    });

    cuisineCounts[recipe.cuisineType] = (cuisineCounts[recipe.cuisineType] ?? 0) + 1;
    cookTimeTotal += recipe.cookTimeMinutes;
    cookTimeCount += 1;

    if (seenRecipes.has(recipe.id)) repeatCount += 1;
    seenRecipes.add(recipe.id);
  });

  const avgCookTimeMinutes = cookTimeCount === 0 ? 25 : Math.round(cookTimeTotal / cookTimeCount);

  return {
    favoriteProteins: topFrequencies(proteinCounts, completed.length),
    favoriteCuisines: topFrequencies(cuisineCounts, completed.length),
    avgCookTimeMinutes,
    dayPatterns: {},
    repeatRate: completed.length === 0 ? 0 : Number((repeatCount / completed.length).toFixed(2)),
  };
}

export function generateUserRotation(history: UserRecipeLog[], recipes: Recipe[]) {
  const counts: Record<string, number> = {};
  history.forEach((entry) => {
    if (!entry.completed) return;
    counts[entry.recipeId] = (counts[entry.recipeId] ?? 0) + 1;
  });

  const recipeMap = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  return Object.entries(counts)
    .filter(([, count]) => count >= 3)
    .map(([recipeId, count]) => ({ recipe: recipeMap.get(recipeId), count }))
    .filter((item) => Boolean(item.recipe))
    .map((item) => ({
      recipe: item.recipe as Recipe,
      timesMade: item.count,
      lastMadeDate: todayIsoDate(),
    }));
}
