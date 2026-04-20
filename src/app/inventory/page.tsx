"use client";

import { differenceInCalendarDays, parseISO } from "date-fns";
import { useMemo, useState } from "react";
import { IngredientListItem } from "@/components/inventory/ingredient-list-item";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { COMMON_INGREDIENTS } from "@/lib/constants";
import { getRecipeIngredientSuggestions } from "@/lib/recipes/repository";
import { todayIsoDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

const UNIT_OPTIONS = ["piece", "lb", "oz", "g", "cup", "tbsp", "tsp", "ml"];

export default function InventoryPage() {
  const inventory = useAppStore((state) => state.inventory);
  const addInventory = useAppStore((state) => state.addInventory);
  const updateInventory = useAppStore((state) => state.updateInventory);
  const removeInventory = useAppStore((state) => state.removeInventory);
  const lastInventoryCheckDate = useAppStore((state) => state.lastInventoryCheckDate);
  const setLastInventoryCheckDate = useAppStore((state) => state.setLastInventoryCheckDate);

  const [open, setOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [ingredientName, setIngredientName] = useState("");
  const [amount, setAmount] = useState(1);
  const [unit, setUnit] = useState("piece");
  const [isStaple, setIsStaple] = useState(false);
  const suggestions = useMemo(() => getRecipeIngredientSuggestions(), []);

  const shouldPromptReview =
    inventory.length > 0 &&
    (!lastInventoryCheckDate ||
      differenceInCalendarDays(
        new Date(),
        parseISO(lastInventoryCheckDate),
      ) >= 7);

  const activeReviewItem = inventory[reviewIndex] ?? null;

  const addItem = async () => {
    if (!ingredientName.trim()) return;

    try {
      // Add to local store immediately for better UX
      addInventory({
        ingredientName: ingredientName.trim(),
        amount,
        unit,
        isStaple,
      });

      // Sync to Supabase in the background
      const { addInventoryItem } = await import("@/app/actions");
      addInventoryItem({
        ingredientName: ingredientName.trim(),
        amount,
        unit,
        isStaple,
      }).catch((error) => {
        console.error("Failed to sync inventory:", error);
      });

      setIngredientName("");
      setAmount(1);
      setUnit("piece");
      setIsStaple(false);
      setOpen(false);
    } catch (error) {
      console.error("Failed to add ingredient:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">My Kitchen</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => {
            setReviewIndex(0);
            setReviewOpen(true);
          }}>
            Quick check
          </Button>
          <Button onClick={() => setOpen(true)}>+ Add Ingredient</Button>
        </div>
      </div>

      {shouldPromptReview ? (
        <Card className="border-warning-500 bg-warning-100">
          <p className="text-sm font-medium text-warning-600">
            Weekly inventory check due. Keep your kitchen data accurate in 15 seconds.
          </p>
          <Button
            className="mt-2"
            size="sm"
            variant="warning"
            onClick={() => {
              setReviewIndex(0);
              setReviewOpen(true);
            }}
          >
            Start quick check
          </Button>
        </Card>
      ) : null}

      <Card>
        <h3 className="mb-2 text-sm font-semibold text-gray-800">Quick Add</h3>
        <div className="flex flex-wrap gap-2">
          {COMMON_INGREDIENTS.map((item) => (
            <Button
              key={item.name}
              size="sm"
              variant="outline"
              onClick={() =>
                addInventory({
                  ingredientName: item.name,
                  amount: item.defaultAmount,
                  unit: item.unit,
                  isStaple: false,
                })
              }
            >
              + {item.name}
            </Button>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 font-semibold text-gray-900">
          What you have ({inventory.length} items)
        </h3>
        {!inventory.length ? (
          <p className="text-sm text-gray-600">No ingredients yet. Add what you have.</p>
        ) : (
          <div className="space-y-2">
            {inventory.map((item) => (
              <IngredientListItem
                key={item.id}
                ingredient={item}
                onDelete={() => removeInventory(item.id)}
                onIncrease={() => updateInventory(item.id, Number((item.amount + 1).toFixed(2)))}
                onDecrease={() => updateInventory(item.id, Number((item.amount - 1).toFixed(2)))}
              />
            ))}
          </div>
        )}
      </Card>

      <Modal title={`Add ${ingredientName || "ingredient"}`} open={open} onClose={() => setOpen(false)}>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Ingredient</label>
            <Input
              list="ingredient-suggestions"
              value={ingredientName}
              onChange={(event) => setIngredientName(event.target.value)}
              placeholder="Type to search ingredients..."
            />
            <datalist id="ingredient-suggestions">
              {suggestions.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Amount</label>
              <Input
                type="number"
                min={0}
                step={0.1}
                value={amount}
                onChange={(event) => setAmount(Number(event.target.value))}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Unit</label>
              <Select value={unit} onChange={(event) => setUnit(event.target.value)}>
                {UNIT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <Checkbox label="This is a pantry staple (never runs out)" checked={isStaple} onChange={(e) => setIsStaple(e.target.checked)} />

          <div className="flex gap-2">
            <Button onClick={addItem}>Add to Kitchen</Button>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      <Card>
        <h3 className="font-semibold text-gray-900">Weekly inventory check</h3>
        <p className="mt-1 text-sm text-gray-600">Review ingredients every 7 days to keep recommendations accurate.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {inventory.slice(0, 6).map((item) => (
            <Badge key={item.id} variant="secondary">
              {item.ingredientName}
            </Badge>
          ))}
        </div>
      </Card>

      <Modal
        title="Quick inventory check (15 seconds)"
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
      >
        {activeReviewItem ? (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Swipe-like flow: keep if you still have it, remove if it&apos;s gone.
            </p>
            <Card className="p-6 text-center">
              <h3 className="text-xl font-bold text-gray-900">{activeReviewItem.ingredientName}</h3>
              <p className="text-gray-600">
                {activeReviewItem.amount} {activeReviewItem.unit}
              </p>
            </Card>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="success"
                onClick={() => {
                  const nextIndex = reviewIndex + 1;
                  if (nextIndex >= inventory.length) {
                    setLastInventoryCheckDate(todayIsoDate());
                    setReviewOpen(false);
                    setReviewIndex(0);
                    return;
                  }
                  setReviewIndex(nextIndex);
                }}
              >
                Keep
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  removeInventory(activeReviewItem.id);
                  const nextLength = Math.max(0, inventory.length - 1);
                  if (nextLength === 0 || reviewIndex >= nextLength) {
                    setLastInventoryCheckDate(todayIsoDate());
                    setReviewOpen(false);
                    setReviewIndex(0);
                    return;
                  }
                  setReviewIndex((current) => Math.min(current, nextLength - 1));
                }}
              >
                Remove
              </Button>
            </div>
            <p className="text-xs text-gray-500">
              Item {Math.min(reviewIndex + 1, inventory.length)} of {inventory.length}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">No items to review.</p>
            <Button
              onClick={() => {
                setLastInventoryCheckDate(todayIsoDate());
                setReviewOpen(false);
              }}
            >
              Done
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
