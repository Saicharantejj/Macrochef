import { describe, it, expect, vi } from "vitest";
import { getWeekDates, generateWeeklyPlan } from "@/lib/meal-plan";
import * as recommendationsModule from "@/lib/recommendations";
import type {
  BehaviorPattern,
  InventoryItem,
  Recipe,
  UserProfile,
  UserRecipeLog,
} from "@/types/domain";

describe("Meal Planning", () => {
  const mockProfile: UserProfile = {
    id: "user-1",
    email: "test@example.com",
    name: "Test User",
    goal: "build_muscle",
    dailyMacros: { calories: 2500, protein: 200, carbs: 250, fat: 75 },
    streakDays: 0,
    createdAt: "2026-04-01",
  };

  const mockBehavior: BehaviorPattern = {
    favoriteProteins: [{ name: "chicken", frequency: 5 }],
    favoriteCuisines: [{ name: "american", frequency: 4 }],
    avgCookTimeMinutes: 30,
    repeatRate: 0.6,
  };

  const mockRecipes: Recipe[] = [
    {
      id: "recipe-1",
      name: "Chicken Rice",
      description: "Healthy meal",
      cuisineType: "american",
      difficulty: "beginner",
      servings: 2,
      cookTimeMinutes: 30,
      macros: { calories: 600, protein: 50, carbs: 60, fat: 15 },
      ingredients: [{ name: "chicken", amount: 1, unit: "piece" }],
      instructions: [],
      mealType: "dinner",
      tags: ["high_protein"],
      equipmentNeeded: [],
    },
    {
      id: "recipe-2",
      name: "Pasta Carbonara",
      description: "Italian pasta",
      cuisineType: "italian",
      difficulty: "beginner",
      servings: 2,
      cookTimeMinutes: 25,
      macros: { calories: 700, protein: 30, carbs: 80, fat: 25 },
      ingredients: [{ name: "pasta", amount: 400, unit: "g" }],
      instructions: [],
      mealType: "dinner",
      tags: [],
      equipmentNeeded: [],
    },
    {
      id: "recipe-3",
      name: "Beef Steak",
      description: "Protein-rich",
      cuisineType: "american",
      difficulty: "intermediate",
      servings: 2,
      cookTimeMinutes: 20,
      macros: { calories: 750, protein: 60, carbs: 10, fat: 40 },
      ingredients: [{ name: "beef", amount: 2, unit: "piece" }],
      instructions: [],
      mealType: "dinner",
      tags: ["high_protein"],
      equipmentNeeded: [],
    },
    {
      id: "recipe-4",
      name: "Fish Tacos",
      description: "Light meal",
      cuisineType: "mexican",
      difficulty: "beginner",
      servings: 2,
      cookTimeMinutes: 25,
      macros: { calories: 550, protein: 45, carbs: 50, fat: 20 },
      ingredients: [{ name: "fish", amount: 1, unit: "piece" }],
      instructions: [],
      mealType: "dinner",
      tags: ["high_protein"],
      equipmentNeeded: [],
    },
    {
      id: "recipe-5",
      name: "Veggie Bowl",
      description: "Plant-based",
      cuisineType: "asian",
      difficulty: "beginner",
      servings: 2,
      cookTimeMinutes: 15,
      macros: { calories: 400, protein: 20, carbs: 50, fat: 15 },
      ingredients: [{ name: "vegetables", amount: 2, unit: "cup" }],
      instructions: [],
      mealType: "dinner",
      tags: [],
      equipmentNeeded: [],
    },
    {
      id: "recipe-6",
      name: "Turkey Meatballs",
      description: "Lean protein",
      cuisineType: "american",
      difficulty: "intermediate",
      servings: 2,
      cookTimeMinutes: 35,
      macros: { calories: 520, protein: 55, carbs: 30, fat: 18 },
      ingredients: [{ name: "turkey", amount: 1, unit: "lb" }],
      instructions: [],
      mealType: "dinner",
      tags: ["high_protein"],
      equipmentNeeded: [],
    },
    {
      id: "recipe-7",
      name: "Shrimp Scampi",
      description: "Seafood dish",
      cuisineType: "italian",
      difficulty: "intermediate",
      servings: 2,
      cookTimeMinutes: 20,
      macros: { calories: 480, protein: 48, carbs: 20, fat: 22 },
      ingredients: [{ name: "shrimp", amount: 1, unit: "lb" }],
      instructions: [],
      mealType: "dinner",
      tags: ["high_protein"],
      equipmentNeeded: [],
    },
    {
      id: "recipe-8",
      name: "Quinoa Salad",
      description: "Balanced meal",
      cuisineType: "american",
      difficulty: "beginner",
      servings: 2,
      cookTimeMinutes: 30,
      macros: { calories: 420, protein: 18, carbs: 60, fat: 12 },
      ingredients: [{ name: "quinoa", amount: 1, unit: "cup" }],
      instructions: [],
      mealType: "dinner",
      tags: [],
      equipmentNeeded: [],
    },
  ];

  describe("getWeekDates", () => {
    it("returns 7 dates starting from Monday", () => {
      const dates = getWeekDates(new Date("2026-04-21")); // Tuesday
      expect(dates).toHaveLength(7);
      expect(dates[0].getDay()).toBe(1); // Monday
    });

    it("returns consecutive days", () => {
      const dates = getWeekDates();
      for (let i = 1; i < dates.length; i += 1) {
        const diff = dates[i].getTime() - dates[i - 1].getTime();
        expect(diff).toBe(86400000); // 24 hours in ms
      }
    });
  });

  describe("generateWeeklyPlan", () => {
    it("generates 7-day plan with valid recipe assignments", async () => {
      const mockRecommendations = [
        { recipeId: "recipe-2", score: 85 },
        { recipeId: "recipe-4", score: 80 },
      ];

      vi.spyOn(recommendationsModule, "getTopRecommendations").mockResolvedValue(
        mockRecommendations as any,
      );

      const plan = await generateWeeklyPlan({
        profile: mockProfile,
        behavior: mockBehavior,
        inventory: [],
        history: [],
        recipes: mockRecipes,
        rotationRecipeIds: [],
      });

      expect(plan).toHaveLength(7);
      plan.forEach((assignment) => {
        expect(assignment).toHaveProperty("date");
        expect(assignment).toHaveProperty("recipeId");
        expect(mockRecipes.map((r) => r.id)).toContain(assignment.recipeId);
      });
    });

    it("uses rotation recipes when 5+ are available", async () => {
      const rotationIds = ["recipe-1", "recipe-2", "recipe-3", "recipe-4", "recipe-5"];
      const mockRecommendations = [
        { recipeId: "recipe-6", score: 85 },
        { recipeId: "recipe-7", score: 80 },
      ];

      vi.spyOn(recommendationsModule, "getTopRecommendations").mockResolvedValue(
        mockRecommendations as any,
      );

      const plan = await generateWeeklyPlan({
        profile: mockProfile,
        behavior: mockBehavior,
        inventory: [],
        history: [],
        recipes: mockRecipes,
        rotationRecipeIds: rotationIds,
      });

      // Should contain mix of rotation and new recipes
      const assignedRecipeIds = plan.map((p) => p.recipeId);
      const rotationCount = assignedRecipeIds.filter((id) => rotationIds.includes(id)).length;
      expect(rotationCount).toBeGreaterThan(0);
    });

    it("fills gaps with random recipes if not enough candidates", async () => {
      const mockRecommendations = [{ recipeId: "recipe-1", score: 90 }];

      vi.spyOn(recommendationsModule, "getTopRecommendations").mockResolvedValue(
        mockRecommendations as any,
      );

      const plan = await generateWeeklyPlan({
        profile: mockProfile,
        behavior: mockBehavior,
        inventory: [],
        history: [],
        recipes: mockRecipes,
        rotationRecipeIds: [],
      });

      expect(plan).toHaveLength(7);
      expect(plan.every((p) => mockRecipes.map((r) => r.id).includes(p.recipeId))).toBe(true);
    });

    it("assigns different recipes to different days when possible", async () => {
      const mockRecommendations = [
        { recipeId: "recipe-1", score: 90 },
        { recipeId: "recipe-2", score: 85 },
        { recipeId: "recipe-3", score: 80 },
        { recipeId: "recipe-4", score: 75 },
        { recipeId: "recipe-5", score: 70 },
        { recipeId: "recipe-6", score: 65 },
        { recipeId: "recipe-7", score: 60 },
      ];

      vi.spyOn(recommendationsModule, "getTopRecommendations").mockResolvedValue(
        mockRecommendations as any,
      );

      const plan = await generateWeeklyPlan({
        profile: mockProfile,
        behavior: mockBehavior,
        inventory: [],
        history: [],
        recipes: mockRecipes,
        rotationRecipeIds: [],
      });

      const uniqueRecipes = new Set(plan.map((p) => p.recipeId));
      expect(uniqueRecipes.size).toBeGreaterThanOrEqual(6); // Most days should be different
    });

    it("returns plan with valid date format (yyyy-MM-dd)", async () => {
      const mockRecommendations = [{ recipeId: "recipe-1", score: 90 }];

      vi.spyOn(recommendationsModule, "getTopRecommendations").mockResolvedValue(
        mockRecommendations as any,
      );

      const plan = await generateWeeklyPlan({
        profile: mockProfile,
        behavior: mockBehavior,
        inventory: [],
        history: [],
        recipes: mockRecipes,
        rotationRecipeIds: [],
      });

      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      plan.forEach((assignment) => {
        expect(assignment.date).toMatch(dateRegex);
      });
    });
  });
});
