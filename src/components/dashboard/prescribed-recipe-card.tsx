import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatMacroLine } from "@/lib/utils";
import type { Recipe } from "@/types/domain";

export function PrescribedRecipeCard({
  recipe,
  reasons,
  availableCount,
  totalCount,
}: {
  recipe: Recipe;
  reasons: string[];
  availableCount: number;
  totalCount: number;
}) {
  return (
    <Card className="border-2 border-brand-500">
      <div className="mb-4 h-44 rounded-xl bg-gradient-to-br from-brand-100 to-brand-300 p-4">
        <p className="text-sm font-semibold text-brand-900">Today&apos;s Prescription</p>
      </div>
      <h3 className="text-xl font-bold text-gray-900">{recipe.name}</h3>
      <p className="mt-1 text-gray-600">{recipe.description}</p>

      <div className="my-3 flex flex-wrap gap-2">
        <Badge>⏱️ {recipe.cookTimeMinutes} min</Badge>
        <Badge>👨‍🍳 {recipe.difficulty}</Badge>
        <Badge>🍽️ {recipe.servings} servings</Badge>
      </div>

      <p className="text-sm font-medium text-gray-800">{formatMacroLine(recipe.macros)}</p>

      <div className="mt-3 rounded-lg bg-brand-50 p-3">
        <p className="mb-1 text-sm font-semibold text-brand-900">🎯 Recommended because:</p>
        <ul className="space-y-1 text-sm text-brand-900">
          {reasons.slice(0, 4).map((reason) => (
            <li key={reason}>✓ {reason}</li>
          ))}
        </ul>
      </div>

      <div className="mt-3">
        <p className="mb-1 text-sm font-semibold text-gray-800">
          Ingredients: {availableCount}/{totalCount}
        </p>
        <div className="flex flex-wrap gap-1">
          {recipe.ingredients.slice(0, 5).map((ingredient) => (
            <Badge
              key={ingredient.name}
              variant={
                availableCount >= totalCount || ingredient.optional ? "success" : "warning"
              }
            >
              {ingredient.name}
            </Badge>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <Link href={`/recipes/${recipe.id}`} className="block">
          <Button className="w-full">Start Cooking</Button>
        </Link>
      </div>
    </Card>
  );
}
