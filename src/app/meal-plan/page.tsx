"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { getWeekDates } from "@/lib/meal-plan";
import { SEED_RECIPES } from "@/lib/recipes/seed";
import { calculateRemainingMacros } from "@/lib/macro";
import { useAppStore } from "@/store/app-store";

export default function MealPlanPage() {
  const weekPlan = useAppStore((state) => state.weekPlan);
  const generatePlan = useAppStore((state) => state.generateWeeklyPlan);
  const assignRecipeToDay = useAppStore((state) => state.assignRecipeToDay);
  const generateGroceryList = useAppStore((state) => state.generateGroceryListFromWeek);
  const profile = useAppStore((state) => state.profile);
  const [isPending, startTransition] = useTransition();
  const [activeDate, setActiveDate] = useState<string | null>(null);
  const [generatedListId, setGeneratedListId] = useState<string | null>(null);

  useEffect(() => {
    if (!weekPlan.length) {
      startTransition(() => {
        void generatePlan();
      });
    }
  }, [weekPlan.length, generatePlan]);

  const planByDate = useMemo(
    () =>
      new Map(
        weekPlan.map((item) => [
          item.date,
          SEED_RECIPES.find((recipe) => recipe.id === item.recipeId) ?? null,
        ]),
      ),
    [weekPlan],
  );

  const weekDays = getWeekDates().map((date) => {
    const key = format(date, "yyyy-MM-dd");
    return {
      key,
      dayName: format(date, "EEE"),
      displayDate: format(date, "MMM d"),
      recipe: planByDate.get(key) ?? null,
    };
  });

  const plannedRecipes = weekPlan
    .map((item) => SEED_RECIPES.find((recipe) => recipe.id === item.recipeId))
    .filter((recipe): recipe is (typeof SEED_RECIPES)[number] => Boolean(recipe));

  const avgMacros = plannedRecipes.length
    ? plannedRecipes.reduce(
        (acc, recipe) => ({
          calories: acc.calories + recipe.macros.calories,
          protein: acc.protein + recipe.macros.protein,
          carbs: acc.carbs + recipe.macros.carbs,
          fat: acc.fat + recipe.macros.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 },
      )
    : { calories: 0, protein: 0, carbs: 0, fat: 0 };

  const avgDaily = {
    calories: Math.round(avgMacros.calories / Math.max(1, plannedRecipes.length)),
    protein: Math.round(avgMacros.protein / Math.max(1, plannedRecipes.length)),
    carbs: Math.round(avgMacros.carbs / Math.max(1, plannedRecipes.length)),
    fat: Math.round(avgMacros.fat / Math.max(1, plannedRecipes.length)),
  };

  const weeklyRemaining = calculateRemainingMacros(
    {
      calories: profile.dailyMacros.calories,
      protein: profile.dailyMacros.protein,
      carbs: profile.dailyMacros.carbs,
      fat: profile.dailyMacros.fat,
    },
    avgDaily,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Weekly Meal Plan</h1>
          <p className="text-sm text-gray-600">Prescriptive plan for Mon-Sun based on your profile.</p>
        </div>
        <Button
          onClick={() => startTransition(() => void generatePlan())}
          disabled={isPending}
        >
          🔄 {isPending ? "Generating..." : "Generate New Plan"}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
        {weekDays.map((day) => (
          <Card key={day.key} className="p-3">
            <h3 className="font-semibold text-gray-900">{day.dayName}</h3>
            <p className="text-xs text-gray-500">{day.displayDate}</p>
            {day.recipe ? (
              <div className="mt-2">
                <p className="text-sm font-medium text-gray-900">{day.recipe.name}</p>
                <p className="text-xs text-gray-600">{day.recipe.macros.calories} cal • {day.recipe.macros.protein}g P</p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-gray-500">No recipe assigned</p>
            )}
            <Button
              size="sm"
              variant="link"
              className="mt-2 px-0"
              onClick={() => setActiveDate(day.key)}
            >
              {activeDate === day.key ? "Editing..." : "Assign recipe"}
            </Button>
            {activeDate === day.key ? (
              <Select
                className="mt-1"
                value={day.recipe?.id ?? ""}
                onChange={(event) => {
                  assignRecipeToDay(day.key, event.target.value);
                  setActiveDate(null);
                }}
              >
                <option value="" disabled>
                  Pick recipe
                </option>
                {SEED_RECIPES.map((recipe) => (
                  <option key={recipe.id} value={recipe.id}>
                    {recipe.name}
                  </option>
                ))}
              </Select>
            ) : null}
          </Card>
        ))}
      </div>

      <Card>
        <h3 className="font-semibold text-gray-900">Week Summary</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-600">Avg Daily Macros</p>
            <p className="text-lg font-semibold text-gray-900">
              {avgDaily.calories} cal | {avgDaily.protein}g P | {avgDaily.carbs}g C | {avgDaily.fat}g F
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Daily Gap vs Target</p>
            <p className="text-lg font-semibold text-gray-900">
              {weeklyRemaining.calories} cal | {weeklyRemaining.protein}g P | {weeklyRemaining.carbs}g C | {weeklyRemaining.fat}g F
            </p>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button
          size="lg"
          onClick={() => {
            const id = generateGroceryList();
            setGeneratedListId(id);
          }}
        >
          📝 Generate Grocery List
        </Button>
        {generatedListId ? (
          <Link href={`/grocery-list/${generatedListId}`}>
            <Button size="lg" variant="outline">
              View Latest Grocery List
            </Button>
          </Link>
        ) : null}
      </div>

      {weekPlan.length ? (
        <Card>
          <p className="text-sm text-gray-600">
            Plan generated for week starting{" "}
            {format(parseISO(weekPlan[0].date), "MMMM d, yyyy")}.
          </p>
        </Card>
      ) : null}
    </div>
  );
}
