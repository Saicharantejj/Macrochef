import { SEED_RECIPES } from "@/lib/recipes/seed";
import { normalizeIngredientName } from "@/lib/utils";
import type { InventoryItem, Recipe } from "@/types/domain";

export interface RecipeFilters {
  query?: string;
  tag?: string;
  maxCookTime?: number;
  canMakeOnly?: boolean;
  difficulties?: string[];
  cuisines?: string[];
  minProtein?: number;
  maxProtein?: number;
}

export async function getAllRecipes() {
  return SEED_RECIPES;
}

export async function getRecipeById(recipeId: string) {
  return SEED_RECIPES.find((recipe) => recipe.id === recipeId) ?? null;
}

export async function searchRecipes(filters: RecipeFilters, inventory: InventoryItem[]) {
  const query = filters.query?.trim().toLowerCase();

  return SEED_RECIPES.filter((recipe) => {
    if (query && !recipe.name.toLowerCase().includes(query) && !recipe.tags.some((tag) => tag.includes(query))) {
      return false;
    }

    if (filters.tag && filters.tag !== "all" && !recipe.tags.includes(filters.tag)) {
      return false;
    }

    if (filters.maxCookTime && recipe.cookTimeMinutes > filters.maxCookTime) {
      return false;
    }

    if (filters.canMakeOnly && getIngredientAvailability(recipe, inventory).missingCount > 0) {
      return false;
    }

    if (filters.difficulties?.length && !filters.difficulties.includes(recipe.difficulty)) {
      return false;
    }

    if (filters.cuisines?.length && !filters.cuisines.includes(recipe.cuisineType)) {
      return false;
    }

    if (typeof filters.minProtein === "number" && recipe.macros.protein < filters.minProtein) {
      return false;
    }

    if (typeof filters.maxProtein === "number" && recipe.macros.protein > filters.maxProtein) {
      return false;
    }

    return true;
  });
}

export function getIngredientAvailability(recipe: Recipe, inventory: InventoryItem[]) {
  const inventoryNames = new Set(inventory.map((item) => normalizeIngredientName(item.ingredientName)));
  const availableCount = recipe.ingredients.filter((item) => inventoryNames.has(normalizeIngredientName(item.name))).length;
  const totalCount = recipe.ingredients.length;

  return {
    availableCount,
    totalCount,
    missingCount: totalCount - availableCount,
    completionRatio: totalCount === 0 ? 0 : availableCount / totalCount,
  };
}

export function getRecipeIngredientSuggestions() {
  const ingredientSet = new Set<string>();
  SEED_RECIPES.forEach((recipe) => {
    recipe.ingredients.forEach((ingredient) => {
      ingredientSet.add(ingredient.name);
    });
  });
  return Array.from(ingredientSet).sort((a, b) => a.localeCompare(b));
}
