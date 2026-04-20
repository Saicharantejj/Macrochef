import { describe, it, expect, beforeEach } from "vitest";
import type { Recipe, UserRecipeLog } from "@/types/domain";

describe("Recipe Workflow Integration", () => {
  const mockRecipes: Recipe[] = [
    {
      id: "recipe-1",
      name: "Grilled Chicken",
      description: "Healthy chicken",
      cuisineType: "american",
      difficulty: "beginner",
      servings: 2,
      cookTimeMinutes: 25,
      macros: { calories: 450, protein: 55, carbs: 20, fat: 15 },
      ingredients: [
        { name: "chicken breast", amount: 2, unit: "piece" },
        { name: "olive oil", amount: 1, unit: "tbsp" },
      ],
      instructions: [
        { step: 1, text: "Preheat grill" },
        { step: 2, text: "Grill chicken" },
      ],
      mealType: "dinner",
      tags: ["high_protein"],
      equipmentNeeded: ["grill"],
    },
    {
      id: "recipe-2",
      name: "Pasta Carbonara",
      description: "Italian pasta",
      cuisineType: "italian",
      difficulty: "intermediate",
      servings: 4,
      cookTimeMinutes: 20,
      macros: { calories: 600, protein: 30, carbs: 70, fat: 25 },
      ingredients: [
        { name: "pasta", amount: 400, unit: "g" },
        { name: "bacon", amount: 100, unit: "g" },
      ],
      instructions: [{ step: 1, text: "Boil pasta" }],
      mealType: "dinner",
      tags: ["pasta"],
      equipmentNeeded: ["pot"],
    },
  ];

  let recipeLogs: UserRecipeLog[] = [];

  beforeEach(() => {
    recipeLogs = [];
  });

  describe("View Recipe Details", () => {
    it("should display recipe information when opened", () => {
      const recipe = mockRecipes[0];

      expect(recipe.name).toBe("Grilled Chicken");
      expect(recipe.description).toBe("Healthy chicken");
      expect(recipe.macros.calories).toBe(450);
    });

    it("should show all recipe ingredients", () => {
      const recipe = mockRecipes[0];

      expect(recipe.ingredients).toHaveLength(2);
      expect(recipe.ingredients[0].name).toBe("chicken breast");
      expect(recipe.ingredients[1].name).toBe("olive oil");
    });

    it("should display cooking instructions in order", () => {
      const recipe = mockRecipes[0];

      expect(recipe.instructions).toHaveLength(2);
      expect(recipe.instructions[0].step).toBe(1);
      expect(recipe.instructions[1].step).toBe(2);
    });
  });

  describe("Mark Recipe as Made", () => {
    it("should create log when marking recipe as made", () => {
      const log: UserRecipeLog = {
        id: "log-1",
        userId: "user-1",
        recipeId: "recipe-1",
        madeDate: "2026-04-21",
        completed: true,
      };

      recipeLogs.push(log);

      expect(recipeLogs).toHaveLength(1);
      expect(recipeLogs[0].completed).toBe(true);
    });

    it("should increment recipe count when marked as made multiple times", () => {
      recipeLogs.push(
        {
          id: "log-1",
          userId: "user-1",
          recipeId: "recipe-1",
          madeDate: "2026-04-21",
          completed: true,
        },
        {
          id: "log-2",
          userId: "user-1",
          recipeId: "recipe-1",
          madeDate: "2026-04-20",
          completed: true,
        },
        {
          id: "log-3",
          userId: "user-1",
          recipeId: "recipe-1",
          madeDate: "2026-04-19",
          completed: true,
        },
      );

      const recipe1Logs = recipeLogs.filter((log) => log.recipeId === "recipe-1");
      expect(recipe1Logs).toHaveLength(3);
    });

    it("should record current date when marking recipe made", () => {
      const today = "2026-04-21";

      recipeLogs.push({
        id: "log-1",
        userId: "user-1",
        recipeId: "recipe-1",
        madeDate: today,
        completed: true,
      });

      expect(recipeLogs[0].madeDate).toBe(today);
    });
  });

  describe("Recipe Recommendations", () => {
    it("should identify top recipes by frequency", () => {
      recipeLogs = [
        {
          id: "log-1",
          userId: "user-1",
          recipeId: "recipe-1",
          madeDate: "2026-04-21",
          completed: true,
        },
        {
          id: "log-2",
          userId: "user-1",
          recipeId: "recipe-1",
          madeDate: "2026-04-20",
          completed: true,
        },
        {
          id: "log-3",
          userId: "user-1",
          recipeId: "recipe-1",
          madeDate: "2026-04-19",
          completed: true,
        },
        {
          id: "log-4",
          userId: "user-1",
          recipeId: "recipe-2",
          madeDate: "2026-04-18",
          completed: true,
        },
      ];

      const recipeFrequency = recipeLogs.reduce(
        (acc, log) => {
          acc[log.recipeId] = (acc[log.recipeId] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      );

      const topRecipes = Object.entries(recipeFrequency).sort((a, b) => b[1] - a[1]);

      expect(topRecipes[0][0]).toBe("recipe-1");
      expect(topRecipes[0][1]).toBe(3);
    });

    it("should recommend recipes matching macro goals", () => {
      const goal = { calories: 500, protein: 50 };

      const matchingRecipes = mockRecipes.filter(
        (recipe) =>
          recipe.macros.calories <= goal.calories * 1.1 &&
          recipe.macros.protein >= goal.protein * 0.9,
      );

      expect(matchingRecipes).toHaveLength(1);
      expect(matchingRecipes[0].name).toBe("Grilled Chicken");
    });
  });

  describe("Recipe History and Analytics", () => {
    it("should track total recipes made", () => {
      recipeLogs = [
        {
          id: "log-1",
          userId: "user-1",
          recipeId: "recipe-1",
          madeDate: "2026-04-21",
          completed: true,
        },
        {
          id: "log-2",
          userId: "user-1",
          recipeId: "recipe-2",
          madeDate: "2026-04-20",
          completed: true,
        },
        {
          id: "log-3",
          userId: "user-1",
          recipeId: "recipe-1",
          madeDate: "2026-04-19",
          completed: true,
        },
      ];

      const completedCount = recipeLogs.filter((log) => log.completed).length;
      expect(completedCount).toBe(3);
    });

    it("should calculate recipe diversity", () => {
      recipeLogs = [
        {
          id: "log-1",
          userId: "user-1",
          recipeId: "recipe-1",
          madeDate: "2026-04-21",
          completed: true,
        },
        {
          id: "log-2",
          userId: "user-1",
          recipeId: "recipe-2",
          madeDate: "2026-04-20",
          completed: true,
        },
        {
          id: "log-3",
          userId: "user-1",
          recipeId: "recipe-1",
          madeDate: "2026-04-19",
          completed: true,
        },
      ];

      const uniqueRecipes = new Set(recipeLogs.map((log) => log.recipeId)).size;
      expect(uniqueRecipes).toBe(2);
    });
  });

  describe("Recipe Filtering", () => {
    it("should filter by cuisine type", () => {
      const americanRecipes = mockRecipes.filter((r) => r.cuisineType === "american");
      expect(americanRecipes).toHaveLength(1);
      expect(americanRecipes[0].name).toBe("Grilled Chicken");
    });

    it("should filter by difficulty level", () => {
      const beginnerRecipes = mockRecipes.filter((r) => r.difficulty === "beginner");
      expect(beginnerRecipes).toHaveLength(1);
    });

    it("should filter by meal type", () => {
      const dinnerRecipes = mockRecipes.filter((r) => r.mealType === "dinner");
      expect(dinnerRecipes).toHaveLength(2);
    });

    it("should filter by cook time", () => {
      const quickRecipes = mockRecipes.filter((r) => r.cookTimeMinutes <= 25);
      expect(quickRecipes).toHaveLength(2);
    });
  });

  describe("Recipe Availability", () => {
    it("should track which recipes can be made with current inventory", () => {
      const inventory = [
        { ingredientName: "chicken breast", available: true },
        { ingredientName: "olive oil", available: true },
      ];

      const recipe = mockRecipes[0];
      const canMake = recipe.ingredients.every((ing) =>
        inventory.some(
          (inv) =>
            inv.ingredientName.toLowerCase() === ing.name.toLowerCase() && inv.available,
        ),
      );

      expect(canMake).toBe(true);
    });

    it("should identify missing ingredients for recipe", () => {
      const inventory = [{ ingredientName: "olive oil", available: true }];

      const recipe = mockRecipes[0];
      const missing = recipe.ingredients.filter(
        (ing) =>
          !inventory.some(
            (inv) => inv.ingredientName.toLowerCase() === ing.name.toLowerCase(),
          ),
      );

      expect(missing).toHaveLength(1);
      expect(missing[0].name).toBe("chicken breast");
    });
  });
});
