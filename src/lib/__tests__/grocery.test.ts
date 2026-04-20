import { describe, expect, it } from "vitest";
import { generateGroceryListFromPlan } from "@/lib/grocery";
import type { InventoryItem, Recipe, WeekPlanAssignment } from "@/types/domain";

const recipes: Recipe[] = [
  {
    id: "recipe-1",
    name: "Chicken Rice",
    description: "Simple meal",
    cookTimeMinutes: 20,
    difficulty: "beginner",
    servings: 2,
    macros: { calories: 500, protein: 40, carbs: 45, fat: 15 },
    ingredients: [
      { name: "Chicken breast", amount: 2, unit: "piece" },
      { name: "Rice", amount: 2, unit: "cup" },
    ],
    instructions: [],
    cuisineType: "american",
    mealType: "dinner",
    tags: ["high_protein"],
    equipmentNeeded: ["stove"],
  },
];

describe("grocery generation", () => {
  it("subtracts existing inventory from required ingredients", () => {
    const weekPlan: WeekPlanAssignment[] = [
      { date: "2026-04-20", recipeId: "recipe-1" },
    ];

    const inventory: InventoryItem[] = [
      {
        id: "inv-1",
        ingredientName: "Chicken breast",
        amount: 1,
        unit: "piece",
        isStaple: false,
        addedDate: "2026-04-20",
      },
    ];

    const list = generateGroceryListFromPlan({
      weekPlan,
      inventory,
      recipes,
    });

    const chicken = list.items.find((item) => item.name === "Chicken breast");
    const rice = list.items.find((item) => item.name === "Rice");

    expect(chicken?.amount).toBe(1);
    expect(rice?.amount).toBe(2);
  });

  it("does not add grocery item for pantry staple with enough amount", () => {
    const weekPlan: WeekPlanAssignment[] = [
      { date: "2026-04-20", recipeId: "recipe-1" },
    ];

    const inventory: InventoryItem[] = [
      {
        id: "inv-1",
        ingredientName: "Rice",
        amount: 0.5,
        unit: "cup",
        isStaple: true,
        addedDate: "2026-04-20",
      },
    ];

    const list = generateGroceryListFromPlan({
      weekPlan,
      inventory,
      recipes,
    });

    const rice = list.items.find((item) => item.name === "Rice");
    expect(rice).toBeUndefined();
  });
});
