import { scoreRecipe } from "@/lib/recipeMatching";
import type {
  BehaviorPattern,
  InventoryItem,
  Recipe,
  RecipeScore,
  UserProfile,
  UserRecipeLog,
} from "@/types/domain";

const ONE_HOUR_MS = 60 * 60 * 1000;

interface CacheEntry {
  createdAt: number;
  scores: RecipeScore[];
}

const recommendationCache = new Map<string, CacheEntry>();

function buildCacheKey(params: {
  profile: UserProfile;
  inventory: InventoryItem[];
  history: UserRecipeLog[];
  behavior: BehaviorPattern;
}) {
  const { profile, inventory, history, behavior } = params;
  const inventoryKey = inventory
    .map((item) => `${item.ingredientName.toLowerCase()}:${item.amount}:${item.unit}:${item.isStaple}`)
    .sort()
    .join("|");

  const historyKey = history
    .slice(-60)
    .map((item) => `${item.recipeId}:${item.madeDate}:${item.completed}`)
    .join("|");

  const behaviorKey = JSON.stringify({
    favoriteProteins: behavior.favoriteProteins,
    favoriteCuisines: behavior.favoriteCuisines,
    avgCookTimeMinutes: behavior.avgCookTimeMinutes,
    repeatRate: behavior.repeatRate,
  });

  const profileKey = JSON.stringify({
    id: profile.id,
    goal: profile.goal,
    macros: profile.dailyMacros,
    tolerance: profile.macroTolerance,
    skill: profile.skillLevel,
    time: profile.timeAvailable,
    equipment: [...profile.equipment].sort(),
    restrictions: [...profile.restrictions]
      .map((item) => `${item.restrictionType}:${item.restrictionValue.toLowerCase()}`)
      .sort(),
  });

  return `${profileKey}::${inventoryKey}::${historyKey}::${behaviorKey}`;
}

export async function getTopRecommendations(params: {
  recipes: Recipe[];
  profile: UserProfile;
  inventory: InventoryItem[];
  history: UserRecipeLog[];
  behavior: BehaviorPattern;
  limit?: number;
}) {
  const { recipes, profile, inventory, history, behavior } = params;
  const limit = params.limit ?? 20;
  const cacheKey = buildCacheKey({ profile, inventory, history, behavior });
  const cached = recommendationCache.get(cacheKey);

  if (cached && Date.now() - cached.createdAt < ONE_HOUR_MS) {
    return cached.scores.slice(0, limit);
  }

  const scores = await Promise.all(
    recipes.map((recipe) => scoreRecipe(recipe, profile, inventory, history, behavior)),
  );

  const sortedScores = scores.sort((a, b) => b.score - a.score);
  recommendationCache.set(cacheKey, {
    createdAt: Date.now(),
    scores: sortedScores,
  });

  return sortedScores.slice(0, limit);
}

export function preScoreTopRecipes(params: {
  recipes: Recipe[];
  profile: UserProfile;
  inventory: InventoryItem[];
  history: UserRecipeLog[];
  behavior: BehaviorPattern;
}) {
  // Fire-and-forget pre-scoring to keep recommendation retrieval fast.
  void getTopRecommendations({ ...params, limit: 20 });
}

export function clearRecommendationCache() {
  recommendationCache.clear();
}
