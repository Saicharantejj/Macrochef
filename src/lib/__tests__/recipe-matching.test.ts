import { describe, expect, it } from "vitest";
import {
  calculateIngredientMatch,
  calculateMacroFit,
  calculateVarietyScore,
} from "@/lib/recipeMatching";
import type { InventoryItem, UserRecipeLog } from "@/types/domain";

describe("recipe matching", () => {
  it("awards high macro score for close macro fit", () => {
    const score = calculateMacroFit(
      { calories: 820, protein: 55, carbs: 62, fat: 23 },
      { calories: 2400, protein: 165, carbs: 180, fat: 72 },
      10,
    );
    expect(score).toBeGreaterThanOrEqual(20);
  });

  it("awards full ingredient match when all required items are present", () => {
    const inventory: InventoryItem[] = [
      {
        id: "inv-1",
        ingredientName: "Chicken breast",
        amount: 2,
        unit: "piece",
        isStaple: false,
        addedDate: "2026-04-20",
      },
      {
        id: "inv-2",
        ingredientName: "Rice",
        amount: 2,
        unit: "cup",
        isStaple: false,
        addedDate: "2026-04-20",
      },
    ];

    const score = calculateIngredientMatch(
      [
        { name: "Chicken breast", amount: 2, unit: "piece" },
        { name: "Rice", amount: 1, unit: "cup" },
      ],
      inventory,
    );

    expect(score).toBe(30);
  });

  it("rewards variety for recipes not made recently", () => {
    const history: UserRecipeLog[] = [
      {
        id: "log-1",
        userId: "user-1",
        recipeId: "recipe-1",
        madeDate: "2026-04-01",
        completed: true,
      },
    ];

    const score = calculateVarietyScore(
      {
        id: "recipe-1",
        name: "Recipe",
        description: "Test",
        cookTimeMinutes: 20,
        difficulty: "beginner",
        servings: 2,
        macros: { calories: 400, protein: 30, carbs: 35, fat: 15 },
        ingredients: [],
        instructions: [],
        cuisineType: "american",
        mealType: "dinner",
        tags: [],
        equipmentNeeded: [],
      },
      history,
    );

    expect(score).toBeGreaterThanOrEqual(7);
  });
});
