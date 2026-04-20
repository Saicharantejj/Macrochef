import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { InventoryItem } from "@/types/domain";

interface IngredientListItemProps {
  ingredient: InventoryItem;
  onDelete: () => void;
  onIncrease: () => void;
  onDecrease: () => void;
}

export function IngredientListItem({
  ingredient,
  onDelete,
  onIncrease,
  onDecrease,
}: IngredientListItemProps) {
  return (
    <Card className="flex items-center justify-between gap-3 p-3">
      <div className="flex-1">
        <p className="font-medium text-gray-900">{ingredient.ingredientName}</p>
        <p className="text-sm text-gray-600">
          {ingredient.amount} {ingredient.unit}
        </p>
        {ingredient.isStaple ? (
          <Badge className="mt-1" variant="secondary">
            Staple
          </Badge>
        ) : null}
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={onDecrease} aria-label="Decrease amount">
          -
        </Button>
        <Button size="sm" variant="outline" onClick={onIncrease} aria-label="Increase amount">
          +
        </Button>
        <Button size="sm" variant="ghost" onClick={onDelete} aria-label="Delete ingredient">
          🗑️
        </Button>
      </div>
    </Card>
  );
}
