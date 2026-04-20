import type { MacroSet, Recipe } from "@/types/domain";

export const EMPTY_MACROS: MacroSet = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
};

export function addRecipeMacros(current: MacroSet, recipe: Recipe) {
  return {
    calories: current.calories + recipe.macros.calories,
    protein: current.protein + recipe.macros.protein,
    carbs: current.carbs + recipe.macros.carbs,
    fat: current.fat + recipe.macros.fat,
  };
}

export function calculateRemainingMacros(target: MacroSet, consumed: MacroSet) {
  return {
    calories: Math.max(0, target.calories - consumed.calories),
    protein: Math.max(0, target.protein - consumed.protein),
    carbs: Math.max(0, target.carbs - consumed.carbs),
    fat: Math.max(0, target.fat - consumed.fat),
  };
}

export function macroPercentages(macros: MacroSet) {
  const totalCalories = macros.protein * 4 + macros.carbs * 4 + macros.fat * 9;
  if (totalCalories === 0) {
    return { protein: 0, carbs: 0, fat: 0 };
  }

  return {
    protein: Math.round(((macros.protein * 4) / totalCalories) * 100),
    carbs: Math.round(((macros.carbs * 4) / totalCalories) * 100),
    fat: Math.round(((macros.fat * 9) / totalCalories) * 100),
  };
}
