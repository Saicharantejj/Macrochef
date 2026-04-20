import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function formatMacroLine(macros: {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}) {
  return `${macros.calories} cal | ${macros.protein}g P | ${macros.carbs}g C | ${macros.fat}g F`;
}

export function todayIsoDate() {
  return new Date().toISOString().split("T")[0];
}

export function yesterdayIsoDate() {
  return new Date(Date.now() - 86_400_000).toISOString().split("T")[0];
}

export function titleCase(text: string) {
  return text
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function normalizeIngredientName(input: string) {
  return input.trim().toLowerCase();
}
