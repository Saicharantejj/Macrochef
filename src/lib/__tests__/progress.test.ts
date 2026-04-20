import { describe, it, expect } from "vitest";
import { buildDailyMacroSnapshots, calculateProgressStats } from "@/lib/progress";
import type {
  DailyCheckin,
  DailyMacroSnapshot,
  Recipe,
  UserProfile,
  UserRecipeLog,
} from "@/types/domain";

describe("Progress Analytics", () => {
  const mockProfile: UserProfile = {
    id: "user-1",
    email: "test@example.com",
    name: "Test User",
    goal: "build_muscle",
    dailyMacros: { calories: 2500, protein: 200, carbs: 250, fat: 75 },
    streakDays: 5,
    createdAt: "2026-04-01",
  };

  const mockRecipes: Recipe[] = [
    {
      id: "recipe-1",
      name: "Chicken Rice",
      description: "Test recipe",
      cuisineType: "american",
      difficulty: "beginner",
      servings: 2,
      cookTimeMinutes: 30,
      macros: { calories: 600, protein: 50, carbs: 60, fat: 15 },
      ingredients: [],
      instructions: [],
      mealType: "dinner",
      tags: [],
      equipmentNeeded: [],
    },
    {
      id: "recipe-2",
      name: "Pasta",
      description: "Test recipe",
      cuisineType: "italian",
      difficulty: "beginner",
      servings: 2,
      cookTimeMinutes: 25,
      macros: { calories: 700, protein: 30, carbs: 80, fat: 25 },
      ingredients: [],
      instructions: [],
      mealType: "dinner",
      tags: [],
      equipmentNeeded: [],
    },
  ];

  describe("buildDailyMacroSnapshots", () => {
    it("builds daily macro snapshots for 30 days", () => {
      const logs: UserRecipeLog[] = [];
      const checkins: DailyCheckin[] = [];

      const snapshots = buildDailyMacroSnapshots(logs, mockRecipes, checkins, 7);

      expect(snapshots).toHaveLength(7);
      expect(snapshots[0]).toHaveProperty("date");
      expect(snapshots[0]).toHaveProperty("calories");
      expect(snapshots[0]).toHaveProperty("macrosHit");
    });

    it("aggregates macros from multiple recipes on same day", () => {
      const today = "2026-04-21";
      const logs: UserRecipeLog[] = [
        {
          id: "log-1",
          userId: "user-1",
          recipeId: "recipe-1",
          madeDate: today,
          completed: true,
        },
        {
          id: "log-2",
          userId: "user-1",
          recipeId: "recipe-2",
          madeDate: today,
          completed: true,
        },
      ];
      const checkins: DailyCheckin[] = [
        {
          id: "checkin-1",
          userId: "user-1",
          checkinDate: today,
          completed: true,
          macrosHit: true,
        },
      ];

      const snapshots = buildDailyMacroSnapshots(logs, mockRecipes, checkins, 30);
      const todaySnapshot = snapshots.find((s) => s.date === today);

      expect(todaySnapshot?.calories).toBe(1300); // 600 + 700
      expect(todaySnapshot?.protein).toBe(80); // 50 + 30
      expect(todaySnapshot?.carbs).toBe(140); // 60 + 80
      expect(todaySnapshot?.fat).toBe(40); // 15 + 25
      expect(todaySnapshot?.macrosHit).toBe(true);
    });

    it("only counts completed recipe logs", () => {
      const today = "2026-04-21";
      const logs: UserRecipeLog[] = [
        {
          id: "log-1",
          userId: "user-1",
          recipeId: "recipe-1",
          madeDate: today,
          completed: true,
        },
        {
          id: "log-2",
          userId: "user-1",
          recipeId: "recipe-2",
          madeDate: today,
          completed: false,
        },
      ];
      const checkins: DailyCheckin[] = [];

      const snapshots = buildDailyMacroSnapshots(logs, mockRecipes, checkins, 30);
      const todaySnapshot = snapshots.find((s) => s.date === today);

      expect(todaySnapshot?.calories).toBe(600); // only recipe-1
    });

    it("defaults macrosHit to false when no checkin exists", () => {
      const today = "2026-04-21";
      const logs: UserRecipeLog[] = [];
      const checkins: DailyCheckin[] = [];

      const snapshots = buildDailyMacroSnapshots(logs, mockRecipes, checkins, 30);
      const todaySnapshot = snapshots.find((s) => s.date === today);

      expect(todaySnapshot?.macrosHit).toBe(false);
    });
  });

  describe("calculateProgressStats", () => {
    it("calculates stats from profile and logs", () => {
      const logs: UserRecipeLog[] = [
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
          completed: false,
        },
      ];
      const checkins: DailyCheckin[] = [
        {
          id: "checkin-1",
          userId: "user-1",
          checkinDate: "2026-04-21",
          completed: true,
          macrosHit: true,
        },
        {
          id: "checkin-2",
          userId: "user-1",
          checkinDate: "2026-04-20",
          completed: true,
          macrosHit: false,
        },
      ];
      const snapshots = buildDailyMacroSnapshots(logs, mockRecipes, checkins, 30);

      const stats = calculateProgressStats({
        profile: mockProfile,
        logs,
        checkins,
        snapshots,
      });

      expect(stats.totalRecipes).toBe(2); // only completed logs
      expect(stats.streakDays).toBe(5);
      expect(stats.macroHitRate).toBe(50); // 1 out of 2 checkins
      expect(stats.hoursSaved).toBe(1); // 2 * 0.35 = 0.7 rounded
      expect(stats.moneySaved).toBe(16); // 2 * 8
      expect(stats.activeDays).toBeGreaterThanOrEqual(1);
    });

    it("returns zero stats when no logs exist", () => {
      const logs: UserRecipeLog[] = [];
      const checkins: DailyCheckin[] = [];
      const snapshots = buildDailyMacroSnapshots(logs, mockRecipes, checkins, 30);

      const stats = calculateProgressStats({
        profile: mockProfile,
        logs,
        checkins,
        snapshots,
      });

      expect(stats.totalRecipes).toBe(0);
      expect(stats.macroHitRate).toBe(0);
      expect(stats.hoursSaved).toBe(0);
      expect(stats.moneySaved).toBe(0);
    });

    it("calculates macro hit rate correctly", () => {
      const logs: UserRecipeLog[] = [];
      const checkins: DailyCheckin[] = [
        {
          id: "checkin-1",
          userId: "user-1",
          checkinDate: "2026-04-21",
          completed: true,
          macrosHit: true,
        },
        {
          id: "checkin-2",
          userId: "user-1",
          checkinDate: "2026-04-20",
          completed: true,
          macrosHit: true,
        },
        {
          id: "checkin-3",
          userId: "user-1",
          checkinDate: "2026-04-19",
          completed: true,
          macrosHit: false,
        },
      ];
      const snapshots = buildDailyMacroSnapshots(logs, mockRecipes, checkins, 30);

      const stats = calculateProgressStats({
        profile: mockProfile,
        logs,
        checkins,
        snapshots,
      });

      expect(stats.macroHitRate).toBe(67); // 2 out of 3
    });

    it("tracks waste reduction capped at 60%", () => {
      const logs: UserRecipeLog[] = Array.from({ length: 100 }, (_, i) => ({
        id: `log-${i}`,
        userId: "user-1",
        recipeId: "recipe-1",
        madeDate: "2026-04-21",
        completed: true,
      }));
      const checkins: DailyCheckin[] = [];
      const snapshots = buildDailyMacroSnapshots(logs, mockRecipes, checkins, 30);

      const stats = calculateProgressStats({
        profile: mockProfile,
        logs,
        checkins,
        snapshots,
      });

      expect(stats.wasteReduction).toBeLessThanOrEqual(60);
      expect(stats.wasteReduction).toBeGreaterThan(0);
    });
  });
});
