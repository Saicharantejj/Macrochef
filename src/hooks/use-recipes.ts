"use client";

import { useQuery } from "@tanstack/react-query";
import { getAllRecipes, getRecipeById, searchRecipes, type RecipeFilters } from "@/lib/recipes/repository";
import { useAppStore } from "@/store/app-store";

export function useRecipes(filters: RecipeFilters = {}) {
  const inventory = useAppStore((state) => state.inventory);

  return useQuery({
    queryKey: ["recipes", filters, inventory],
    queryFn: () => searchRecipes(filters, inventory),
  });
}

export function useAllRecipes() {
  return useQuery({
    queryKey: ["recipes", "all"],
    queryFn: getAllRecipes,
  });
}

export function useRecipe(recipeId: string) {
  return useQuery({
    queryKey: ["recipe", recipeId],
    queryFn: () => getRecipeById(recipeId),
  });
}
