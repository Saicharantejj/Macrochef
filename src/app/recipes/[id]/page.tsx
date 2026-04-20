"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRecipe } from "@/hooks/use-recipes";
import { userHasIngredient } from "@/lib/inventory";
import { formatMacroLine } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export default function RecipeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const recipeId = params.id;
  const { data: recipe, isLoading } = useRecipe(recipeId);
  const [message, setMessage] = useState<string | null>(null);

  const inventory = useAppStore((state) => state.inventory);
  const markRecipeMade = useAppStore((state) => state.markRecipeMade);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const favorites = useAppStore((state) => state.favorites);
  const isFavorite = useMemo(
    () => favorites.includes(recipeId),
    [favorites, recipeId],
  );

  if (isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  if (!recipe) {
    return (
      <Card>
        <p className="text-sm text-gray-600">Recipe not found.</p>
        <Button className="mt-3" onClick={() => router.push("/recipes")}>
          Back to recipes
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="h-56 rounded-2xl bg-gradient-to-br from-brand-100 to-brand-300 p-5">
        <h1 className="text-3xl font-bold text-brand-900">{recipe.name}</h1>
        <p className="mt-1 max-w-2xl text-brand-900">{recipe.description}</p>
      </div>

      <Card>
        <div className="flex flex-wrap gap-2">
          <Badge>⏱️ {recipe.cookTimeMinutes} min</Badge>
          <Badge>👨‍🍳 {recipe.difficulty}</Badge>
          <Badge>🍽️ {recipe.servings} servings</Badge>
        </div>
        <p className="mt-3 text-sm font-medium text-gray-800">{formatMacroLine(recipe.macros)}</p>
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-gray-900">Ingredients</h2>
        <ul className="space-y-2">
          {recipe.ingredients.map((ingredient) => {
            const available = userHasIngredient(inventory, ingredient.name);
            return (
              <li key={ingredient.name} className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3">
                <div className="flex items-center gap-2">
                  <input type="checkbox" aria-label={`ingredient-${ingredient.name}`} />
                  <span className="text-sm text-gray-900">
                    {ingredient.name} - {ingredient.amount} {ingredient.unit}
                  </span>
                </div>
                <Badge variant={available ? "success" : "warning"}>
                  {available ? "✓ In kitchen" : "⚠️ Missing"}
                </Badge>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-gray-900">Instructions</h2>
        <ol className="space-y-3">
          {recipe.instructions.map((instruction) => (
            <li key={instruction.step} className="rounded-lg border border-gray-200 p-3 text-sm text-gray-800">
              <span className="font-semibold">Step {instruction.step}:</span> {instruction.text}
            </li>
          ))}
        </ol>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button
          size="lg"
          onClick={async () => {
            try {
              // Update local store immediately for UX
              markRecipeMade(recipe);
              setMessage(`Great! ${recipe.name} added to today's meals.`);

              // Sync to Supabase in the background
              const { logRecipeMade } = await import("@/app/actions");
              logRecipeMade(recipe).catch((error) => {
                console.error("Failed to sync recipe log:", error);
              });
            } catch (error) {
              console.error("Failed to mark recipe as made:", error);
              setMessage("Failed to save. Try again.");
            }
          }}
        >
          Mark as Made
        </Button>
        <Button size="lg" variant="outline" onClick={() => toggleFavorite(recipe.id)}>
          {isFavorite ? "Remove Favorite" : "Add to Favorites"}
        </Button>
      </div>

      {message ? <p className="text-sm font-medium text-success-700">{message}</p> : null}
    </div>
  );
}
