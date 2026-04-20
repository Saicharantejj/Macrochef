import { describe, it, expect } from "vitest";
import { updateUserBehaviorPatterns, generateUserRotation } from "@/lib/behavior";
import type { UserRecipeLog, Recipe } from "@/types/domain";

describe("Behavior Learning", () => {
  const mockRecipes: Recipe[] = [
    {
      id: "chicken-rice",
      name: "Chicken & Rice",
      description: "Classic meal",
      cuisineType: "american",
      difficulty: "beginner",
      servings: 2,
      cookTimeMinutes: 30,
      macros: { calories: 600, protein: 50, carbs: 60, fat: 15 },
      ingredients: [
        { name: "chicken breast", amount: 2, unit: "piece" },
        { name: "rice", amount: 2, unit: "cup" },
      ],
      instructions: [
        { step: 1, text: "Cook chicken" },
        { step: 2, text: "Cook rice" },
      ],
      mealType: "dinner",
      tags: ["high_protein"],
      equipmentNeeded: ["stove"],
    },
    {
      id: "pasta",
      name: "Pasta Carbonara",
      description: "Italian pasta",
      cuisineType: "italian",
      difficulty: "beginner",
      servings: 2,
      cookTimeMinutes: 25,
      macros: { calories: 700, protein: 30, carbs: 80, fat: 25 },
      ingredients: [
        { name: "pasta", amount: 400, unit: "g" },
        { name: "bacon", amount: 100, unit: "g" },
      ],
      instructions: [{ step: 1, text: "Cook pasta and bacon" }],
      mealType: "dinner",
      tags: [],
      equipmentNeeded: ["stove"],
    },
  ];

  it("tracks favorite proteins from recipe history", () => {
    const logs: UserRecipeLog[] = [
      {
        id: "log-1",
        userId: "user-1",
        recipeId: "chicken-rice",
        madeDate: "2026-04-20",
        completed: true,
      },
      {
        id: "log-2",
        userId: "user-1",
        recipeId: "chicken-rice",
        madeDate: "2026-04-19",
        completed: true,
      },
    ];

    const behavior = updateUserBehaviorPatterns(logs, mockRecipes);

    expect(behavior.favoriteProteins).toHaveLength(1);
    expect(behavior.favoriteProteins[0]).toEqual(
      expect.objectContaining({ name: "chicken" }),
    );
  });

  it("identifies favorite cuisines", () => {
    const logs: UserRecipeLog[] = [
      {
        id: "log-1",
        userId: "user-1",
        recipeId: "chicken-rice",
        madeDate: "2026-04-20",
        completed: true,
      },
    ];

    const behavior = updateUserBehaviorPatterns(logs, mockRecipes);

    expect(behavior.favoriteCuisines).toHaveLength(1);
    expect(behavior.favoriteCuisines[0].name).toBe("american");
  });

  it("calculates average cook time", () => {
    const logs: UserRecipeLog[] = [
      {
        id: "log-1",
        userId: "user-1",
        recipeId: "chicken-rice",
        madeDate: "2026-04-20",
        completed: true,
      },
      {
        id: "log-2",
        userId: "user-1",
        recipeId: "pasta",
        madeDate: "2026-04-19",
        completed: true,
      },
    ];

    const behavior = updateUserBehaviorPatterns(logs, mockRecipes);

    // (30 + 25) / 2 = 27.5 rounded to 28
    expect(behavior.avgCookTimeMinutes).toBe(28);
  });

  it("identifies recipes in rotation (3+ times made)", () => {
    const logs: UserRecipeLog[] = Array.from({ length: 3 }, (_, i) => ({
      id: `log-${i}`,
      userId: "user-1",
      recipeId: "chicken-rice",
      madeDate: new Date(Date.now() - i * 86400000).toISOString().split("T")[0],
      completed: true,
    }));

    const rotation = generateUserRotation(logs, mockRecipes);

    expect(rotation).toHaveLength(1);
    expect(rotation[0].recipe.id).toBe("chicken-rice");
    expect(rotation[0].timesMade).toBe(3);
  });

  it("excludes recipes made less than 3 times from rotation", () => {
    const logs: UserRecipeLog[] = [
      {
        id: "log-1",
        userId: "user-1",
        recipeId: "chicken-rice",
        madeDate: "2026-04-20",
        completed: true,
      },
      {
        id: "log-2",
        userId: "user-1",
        recipeId: "chicken-rice",
        madeDate: "2026-04-19",
        completed: true,
      },
    ];

    const rotation = generateUserRotation(logs, mockRecipes);

    expect(rotation).toHaveLength(0);
  });

  it("only counts completed recipes", () => {
    const logs: UserRecipeLog[] = [
      {
        id: "log-1",
        userId: "user-1",
        recipeId: "chicken-rice",
        madeDate: "2026-04-20",
        completed: true,
      },
      {
        id: "log-2",
        userId: "user-1",
        recipeId: "chicken-rice",
        madeDate: "2026-04-19",
        completed: false,
      },
    ];

    const behavior = updateUserBehaviorPatterns(logs, mockRecipes);

    expect(behavior.repeatRate).toBeLessThan(1);
  });
});
