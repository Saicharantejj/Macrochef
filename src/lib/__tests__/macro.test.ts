import { describe, it, expect } from "vitest";
import {
  addRecipeMacros,
  calculateRemainingMacros,
  macroPercentages,
  EMPTY_MACROS,
} from "@/lib/macro";
import type { MacroSet } from "@/types/domain";

describe("Macro Calculations", () => {
  const mockMacros: MacroSet = {
    calories: 500,
    protein: 40,
    carbs: 60,
    fat: 15,
  };

  const mockAdditionalMacros: MacroSet = {
    calories: 300,
    protein: 20,
    carbs: 40,
    fat: 10,
  };

  it("adds recipe macros correctly", () => {
    const result = addRecipeMacros(mockMacros, {
      macros: mockAdditionalMacros,
    } as any);

    expect(result.calories).toBe(800);
    expect(result.protein).toBe(60);
    expect(result.carbs).toBe(100);
    expect(result.fat).toBe(25);
  });

  it("calculates remaining macros without going negative", () => {
    const target: MacroSet = { calories: 2000, protein: 150, carbs: 250, fat: 60 };
    const consumed: MacroSet = { calories: 1500, protein: 100, carbs: 180, fat: 40 };

    const result = calculateRemainingMacros(target, consumed);

    expect(result.calories).toBe(500);
    expect(result.protein).toBe(50);
    expect(result.carbs).toBe(70);
    expect(result.fat).toBe(20);
  });

  it("returns zero remaining macros when exceeded", () => {
    const target: MacroSet = { calories: 2000, protein: 150, carbs: 250, fat: 60 };
    const consumed: MacroSet = { calories: 2500, protein: 200, carbs: 300, fat: 80 };

    const result = calculateRemainingMacros(target, consumed);

    expect(result.calories).toBe(0);
    expect(result.protein).toBe(0);
    expect(result.carbs).toBe(0);
    expect(result.fat).toBe(0);
  });

  it("calculates macro percentages from caloric contribution", () => {
    // protein: 40g * 4 = 160 cal
    // carbs: 60g * 4 = 240 cal
    // fat: 15g * 9 = 135 cal
    // total: 535 cal
    // protein: 160/535 = 29.9% ≈ 30%
    // carbs: 240/535 = 44.8% ≈ 45%
    // fat: 135/535 = 25.2% ≈ 25%

    const result = macroPercentages(mockMacros);

    expect(result.protein).toBeGreaterThanOrEqual(29);
    expect(result.protein).toBeLessThanOrEqual(31);
    expect(result.carbs).toBeGreaterThanOrEqual(44);
    expect(result.carbs).toBeLessThanOrEqual(46);
    expect(result.fat).toBeGreaterThanOrEqual(24);
    expect(result.fat).toBeLessThanOrEqual(26);
  });

  it("returns zero percentages for empty macros", () => {
    const result = macroPercentages(EMPTY_MACROS);

    expect(result.protein).toBe(0);
    expect(result.carbs).toBe(0);
    expect(result.fat).toBe(0);
  });

  it("handles EMPTY_MACROS constant correctly", () => {
    expect(EMPTY_MACROS).toEqual({
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    });
  });
});
