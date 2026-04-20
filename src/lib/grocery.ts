import { format } from "date-fns";
import { normalizeIngredientName } from "@/lib/utils";
import type {
  GroceryList,
  GroceryListItem,
  InventoryItem,
  Recipe,
  WeekPlanAssignment,
} from "@/types/domain";

interface AggregatedIngredient {
  name: string;
  amount: number;
  unit: string;
}

export function generateGroceryListFromPlan(params: {
  weekPlan: WeekPlanAssignment[];
  inventory: InventoryItem[];
  recipes: Recipe[];
}): GroceryList {
  const recipeMap = new Map(params.recipes.map((recipe) => [recipe.id, recipe]));
  const inventoryMap = new Map(
    params.inventory.map((item) => [normalizeIngredientName(item.ingredientName), item]),
  );

  const aggregated: Record<string, AggregatedIngredient> = {};

  params.weekPlan.forEach((assignment) => {
    const recipe = recipeMap.get(assignment.recipeId);
    if (!recipe) return;

    recipe.ingredients.forEach((ingredient) => {
      const key = normalizeIngredientName(ingredient.name);
      if (!aggregated[key]) {
        aggregated[key] = {
          name: ingredient.name,
          amount: 0,
          unit: ingredient.unit,
        };
      }
      aggregated[key].amount += ingredient.amount;
    });
  });

  const items: GroceryListItem[] = Object.entries(aggregated).reduce<GroceryListItem[]>(
    (acc, [key, entry]) => {
      const inv = inventoryMap.get(key);
      const available = inv?.isStaple ? entry.amount : (inv?.amount ?? 0);
      const needed = Number((entry.amount - available).toFixed(2));

      if (needed <= 0) return acc;

      acc.push({
        id: crypto.randomUUID(),
        name: entry.name,
        amount: needed,
        unit: entry.unit,
        checked: false,
        estimatedPrice: estimatePrice(entry.name, needed, entry.unit),
      });

      return acc;
    },
    [],
  );

  const estimatedCost = Number(
    items.reduce((sum, item) => sum + (item.estimatedPrice ?? 0), 0).toFixed(2),
  );

  return {
    id: crypto.randomUUID(),
    name: `Week of ${format(new Date(), "MMM dd")}`,
    createdDate: format(new Date(), "yyyy-MM-dd"),
    status: "pending",
    items,
    estimatedCost,
  };
}

function estimatePrice(name: string, amount: number, unit: string) {
  const lower = name.toLowerCase();
  const unitPrice =
    lower.includes("chicken") || lower.includes("beef") || lower.includes("salmon")
      ? 4.5
      : lower.includes("rice") || lower.includes("pasta")
        ? 1.5
        : lower.includes("avocado")
          ? 2.5
          : 1.2;

  const normalizedMultiplier = unit === "piece" ? amount : amount / 2;
  return Number((unitPrice * Math.max(1, normalizedMultiplier)).toFixed(2));
}
