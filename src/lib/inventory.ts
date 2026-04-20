import { normalizeIngredientName } from "@/lib/utils";
import type { InventoryItem, Recipe } from "@/types/domain";

export function userHasIngredient(inventory: InventoryItem[], ingredientName: string) {
  const target = normalizeIngredientName(ingredientName);
  return inventory.some((item) => normalizeIngredientName(item.ingredientName) === target && item.amount > 0);
}

export function deductIngredientsFromRecipe(recipe: Recipe, inventory: InventoryItem[]) {
  const nextInventory = [...inventory];

  recipe.ingredients.forEach((ingredient) => {
    const index = nextInventory.findIndex(
      (item) => normalizeIngredientName(item.ingredientName) === normalizeIngredientName(ingredient.name),
    );
    if (index === -1) return;

    const entry = nextInventory[index];
    if (entry.isStaple) return;

    const updatedAmount = Number((entry.amount - ingredient.amount).toFixed(2));
    if (updatedAmount <= 0) {
      nextInventory.splice(index, 1);
    } else {
      nextInventory[index] = { ...entry, amount: updatedAmount };
    }
  });

  return nextInventory;
}
