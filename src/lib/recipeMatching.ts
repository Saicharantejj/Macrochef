import { DIFFICULTY_ORDER, TIME_BUDGET_MINUTES } from "@/lib/constants";
import { normalizeIngredientName } from "@/lib/utils";
import type {
  BehaviorPattern,
  InventoryItem,
  MacroSet,
  Recipe,
  RecipeScore,
  UserProfile,
  UserRecipeLog,
} from "@/types/domain";

export async function scoreRecipe(
  recipe: Recipe,
  userProfile: UserProfile,
  userInventory: InventoryItem[],
  userHistory: UserRecipeLog[],
  userBehavior: BehaviorPattern,
): Promise<RecipeScore> {
  let score = 0;
  const reasons: string[] = [];

  const macroScore = calculateMacroFit(recipe.macros, userProfile.dailyMacros, userProfile.macroTolerance);
  score += macroScore;
  if (macroScore > 25) reasons.push("Perfect macro match");

  const ingredientScore = calculateIngredientMatch(recipe.ingredients, userInventory);
  score += ingredientScore;
  if (ingredientScore > 25) reasons.push("You have most ingredients");
  if (ingredientScore === 30) reasons.push("You have everything!");

  const preferenceScore = calculatePreferenceMatch(recipe, userBehavior);
  score += preferenceScore;
  if (userBehavior.favoriteCuisines[0]?.name === recipe.cuisineType) {
    reasons.push(`${recipe.cuisineType} flavor (you love these)`);
  }

  const varietyScore = calculateVarietyScore(recipe, userHistory);
  score += varietyScore;
  if (varietyScore > 8) reasons.push("Haven't made this recently");

  const practicalScore = calculatePracticalScore(recipe, userProfile);
  score += practicalScore;
  if (recipe.cookTimeMinutes <= TIME_BUDGET_MINUTES[userProfile.timeAvailable]) {
    reasons.push(`Quick (${recipe.cookTimeMinutes} min)`);
  }

  if (!hasRequiredEquipment(recipe.equipmentNeeded, userProfile.equipment)) {
    score -= 20;
  }

  if (violatesRestrictions(recipe, userProfile.restrictions)) {
    score = 0;
  }

  if (
    DIFFICULTY_ORDER[recipe.difficulty] >
    DIFFICULTY_ORDER[userProfile.skillLevel]
  ) {
    score -= 10;
  }

  return { recipeId: recipe.id, score: Math.max(0, Math.round(score)), reasons };
}

export function calculateMacroFit(recipeMacros: MacroSet, targetMacros: MacroSet, tolerance: number): number {
  const components: Array<keyof MacroSet> = ["protein", "carbs", "fat", "calories"];

  const averageDeviation =
    components.reduce((total, key) => {
      const target = targetMacros[key];
      if (target === 0) return total;
      const deviation = Math.abs(recipeMacros[key] - target / 3) / (target / 3);
      return total + deviation;
    }, 0) / components.length;

  const deviationPercent = averageDeviation * 100;

  if (deviationPercent <= tolerance / 2) return 30;
  if (deviationPercent <= tolerance) return 20;
  if (deviationPercent <= tolerance + 5) return 10;
  return 0;
}

export function calculateIngredientMatch(recipeIngredients: Recipe["ingredients"], userInventory: InventoryItem[]): number {
  if (recipeIngredients.length === 0) return 0;

  const inventoryNames = new Set(userInventory.map((item) => normalizeIngredientName(item.ingredientName)));
  const required = recipeIngredients.filter((ingredient) => !ingredient.optional);
  const matched = required.filter((ingredient) => inventoryNames.has(normalizeIngredientName(ingredient.name))).length;
  const ratio = matched / Math.max(1, required.length);

  return Math.round(30 * ratio);
}

export function calculatePreferenceMatch(recipe: Recipe, behavior: BehaviorPattern): number {
  let score = 0;

  const topCuisine = behavior.favoriteCuisines[0];
  if (topCuisine && topCuisine.name === recipe.cuisineType) {
    score += 8;
  }

  const secondaryCuisines = behavior.favoriteCuisines.slice(1, 3).map((item) => item.name);
  if (secondaryCuisines.includes(recipe.cuisineType)) {
    score += 4;
  }

  if (Math.abs(recipe.cookTimeMinutes - behavior.avgCookTimeMinutes) <= 10) {
    score += 5;
  }

  const proteinTokens = behavior.favoriteProteins.map((item) => item.name.toLowerCase());
  const matchesFavoriteProtein = recipe.ingredients.some((ingredient) =>
    proteinTokens.some((token) => ingredient.name.toLowerCase().includes(token)),
  );
  if (matchesFavoriteProtein) score += 7;

  return Math.min(20, score);
}

export function calculateVarietyScore(recipe: Recipe, history: UserRecipeLog[]): number {
  const entries = history.filter((item) => item.recipeId === recipe.id).sort((a, b) => b.madeDate.localeCompare(a.madeDate));

  if (!entries.length) return 10;

  const lastMade = new Date(entries[0].madeDate).getTime();
  const daysAgo = Math.floor((Date.now() - lastMade) / 86_400_000);

  if (daysAgo >= 14) return 10;
  if (daysAgo >= 7) return 7;
  if (daysAgo >= 2) return 4;
  return 0;
}

export function calculatePracticalScore(recipe: Recipe, profile: UserProfile): number {
  let score = 0;
  const timeBudget = TIME_BUDGET_MINUTES[profile.timeAvailable];

  if (recipe.cookTimeMinutes <= timeBudget) score += 5;
  else if (recipe.cookTimeMinutes <= timeBudget + 15) score += 2;

  if (recipe.servings >= profile.householdSize) score += 3;

  if (
    DIFFICULTY_ORDER[recipe.difficulty] <=
    DIFFICULTY_ORDER[profile.skillLevel]
  ) {
    score += 2;
  }

  return Math.min(10, score);
}

export function hasRequiredEquipment(required: Recipe["equipmentNeeded"], owned: UserProfile["equipment"]) {
  if (!required.length) return true;
  const ownedSet = new Set(owned);
  return required.every((equipment) => ownedSet.has(equipment));
}

export function violatesRestrictions(recipe: Recipe, restrictions: UserProfile["restrictions"]) {
  const textBlob = `${recipe.name} ${recipe.description} ${recipe.tags.join(" ")} ${recipe.ingredients.map((item) => item.name).join(" ")}`.toLowerCase();
  return restrictions.some((restriction) => textBlob.includes(restriction.restrictionValue.toLowerCase()));
}

