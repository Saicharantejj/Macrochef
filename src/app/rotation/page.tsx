"use client";

import Link from "next/link";
import { useMemo } from "react";
import { generateUserRotation } from "@/lib/behavior";
import { SEED_RECIPES } from "@/lib/recipes/seed";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppStore } from "@/store/app-store";

export default function RotationPage() {
  const recipeLogs = useAppStore((state) => state.recipeLogs);
  const favorites = useAppStore((state) => state.favorites);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);

  const rotation = useMemo(
    () => generateUserRotation(recipeLogs, SEED_RECIPES),
    [recipeLogs],
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Your Regular Rotation</h1>
        <p className="text-sm text-gray-600">
          Meals you repeatedly make and trust for macro consistency.
        </p>
      </div>

      {!rotation.length ? (
        <Card>
          <p className="text-sm text-gray-600">
            Rotation unlocks after repeating recipes 3+ times. Keep cooking to train your system.
          </p>
          <Link href="/recipes" className="mt-3 inline-block">
            <Button>Browse recipes</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rotation.map((item) => {
            const favorite = favorites.includes(item.recipe.id);
            return (
              <Card key={item.recipe.id}>
                <h3 className="text-lg font-semibold text-gray-900">{item.recipe.name}</h3>
                <p className="mt-1 text-sm text-gray-600">{item.recipe.description}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge variant="secondary">Made {item.timesMade}x</Badge>
                  <Badge variant="default">{item.recipe.macros.protein}g protein</Badge>
                  <Badge variant="default">{item.recipe.cookTimeMinutes} min</Badge>
                </div>
                <div className="mt-3 flex gap-2">
                  <Link href={`/recipes/${item.recipe.id}`}>
                    <Button size="sm">View Recipe</Button>
                  </Link>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleFavorite(item.recipe.id)}
                  >
                    {favorite ? "★ Favorited" : "☆ Favorite"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
