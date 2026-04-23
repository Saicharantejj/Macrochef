/**
 * Safely parse recipe tags which might be JSON string or array
 */
const parseTags = (tagsData: any): string[] => {
  if (!tagsData) return [];
  if (Array.isArray(tagsData)) return tagsData;
  if (typeof tagsData === "string") {
    try {
      const parsed = JSON.parse(tagsData);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      // If JSON parsing fails, treat as plain string
      return [tagsData];
    }
  }
  return [];
};

/**
 * Consistent diet type filtering logic across the app
 * Ensures that vegan users never see non-vegan recipes, etc.
 */

export const filterRecipeByDietType = (
  recipe: any,
  dietType: string | null | undefined
): boolean => {
  if (!dietType || dietType === "omnivore") {
    return true; // No restrictions for omnivore
  }

  const tags = parseTags(recipe.tags);
  const recipeName = recipe.name.toLowerCase();

  // VEGAN: Strictest - must have vegan tag AND zero animal products
  if (dietType === "vegan") {
    const hasVeganTag = tags.includes("vegan");
    const hasAnimalProducts =
      recipeName.includes("chicken") ||
      recipeName.includes("meat") ||
      recipeName.includes("fish") ||
      recipeName.includes("beef") ||
      recipeName.includes("pork") ||
      recipeName.includes("lamb") ||
      recipeName.includes("shrimp") ||
      recipeName.includes("seafood") ||
      recipeName.includes("cheese") ||
      recipeName.includes("butter") ||
      recipeName.includes("cream") ||
      recipeName.includes("paneer") ||
      recipeName.includes("milk") ||
      recipeName.includes("yogurt") ||
      recipeName.includes("egg") ||
      recipeName.includes("dairy");

    // MUST have vegan tag AND must not contain any animal products
    return hasVeganTag && !hasAnimalProducts;
  }

  // VEGETARIAN: No meat/fish/seafood allowed (dairy is OK)
  if (dietType === "vegetarian") {
    const hasVegetarianTag = tags.includes("vegetarian") || tags.includes("vegan");
    const hasMeat =
      recipeName.includes("meat") ||
      recipeName.includes("chicken") ||
      recipeName.includes("fish") ||
      recipeName.includes("beef") ||
      recipeName.includes("pork") ||
      recipeName.includes("lamb") ||
      recipeName.includes("shrimp") ||
      recipeName.includes("seafood");

    return !hasMeat;
  }

  // KETO: Carbs must be 20g or less
  if (dietType === "keto") {
    return recipe.carbs <= 20;
  }

  // LOW_CARB: Carbs must be 30g or less
  if (dietType === "low_carb") {
    return recipe.carbs <= 30;
  }

  return true;
};

/**
 * Get recipe score based on diet type
 * Used for sorting/recommending recipes
 */
export const getRecipeScoreForDietType = (
  recipe: any,
  dietType: string | null | undefined,
  fitnessGoal?: string | null
): number => {
  let score = 70; // Base score

  if (!dietType) return score;

  const tags = parseTags(recipe.tags);

  // Diet type match bonuses
  if (dietType === "vegan" && tags.includes("vegan")) {
    score += 15;
  }
  if (dietType === "vegetarian" && (tags.includes("vegetarian") || tags.includes("vegan"))) {
    score += 15;
  }
  if (dietType === "keto" && recipe.carbs < 15) {
    score += 15;
  }
  if (dietType === "low_carb" && recipe.carbs < 25) {
    score += 10;
  }

  // Fitness goal bonuses
  if (fitnessGoal === "gain_muscle" && recipe.protein > 25) {
    score += 15;
  }
  if (fitnessGoal === "lose_weight" && recipe.calories < 350) {
    score += 15;
  }
  if (
    fitnessGoal === "maintain" &&
    recipe.calories > 300 &&
    recipe.calories < 450
  ) {
    score += 10;
  }

  return score;
};
