import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatMacroLine } from "@/lib/utils";
import type { Recipe } from "@/types/domain";

interface RecipeCardProps {
  recipe: Recipe;
  canMake?: boolean;
}

export function RecipeCard({ recipe, canMake }: RecipeCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <div className="mb-3 h-36 w-full rounded-xl bg-gradient-to-br from-brand-100 to-brand-200 p-4">
        <p className="text-sm font-semibold text-brand-900">{recipe.mealType.toUpperCase()}</p>
      </div>
      <h3 className="text-lg font-semibold text-gray-900">{recipe.name}</h3>
      <p className="mt-1 text-sm text-gray-600">{recipe.description}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Badge variant="secondary">⏱ {recipe.cookTimeMinutes} min</Badge>
        <Badge variant="secondary">👨‍🍳 {recipe.difficulty}</Badge>
        {canMake ? <Badge variant="success">Can make now</Badge> : null}
      </div>
      <p className="mt-3 text-sm text-gray-700">{formatMacroLine(recipe.macros)}</p>
      <div className="mt-3 flex flex-wrap gap-1">
        {recipe.tags.slice(0, 4).map((tag) => (
          <Badge key={tag} variant="default">
            {tag.replace(/_/g, " ")}
          </Badge>
        ))}
      </div>
      <div className="mt-auto pt-4">
        <Link href={`/recipes/${recipe.id}`} className="block">
          <Button className="w-full">View Recipe</Button>
        </Link>
      </div>
    </Card>
  );
}
