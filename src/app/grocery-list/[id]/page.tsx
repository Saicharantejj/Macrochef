"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useAppStore } from "@/store/app-store";

export default function GroceryListPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const listId = params.id;

  const groceryLists = useAppStore((state) => state.groceryLists);
  const toggleItem = useAppStore((state) => state.toggleGroceryItem);
  const markAllPurchased = useAppStore((state) => state.markAllGroceryAsPurchased);
  const addToInventory = useAppStore((state) => state.addGroceryListToInventory);

  const list = groceryLists.find((item) => item.id === listId);
  const [message, setMessage] = useState<string | null>(null);

  const checkedCount = useMemo(
    () => list?.items.filter((item) => item.checked).length ?? 0,
    [list],
  );

  if (!list) {
    return (
      <Card>
        <p className="text-sm text-gray-600">Grocery list not found.</p>
        <Button className="mt-3" onClick={() => router.push("/meal-plan")}>
          Back to meal plan
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{list.name}</h1>
          <p className="text-sm text-gray-600">Status: {list.status}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={async () => {
              const text = list.items
                .map((item) => `- ${item.name}: ${item.amount} ${item.unit}`)
                .join("\n");
              await navigator.clipboard.writeText(`${list.name}\n${text}`);
              setMessage("List copied to clipboard.");
            }}
          >
            📤 Share
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              const lines = list.items.map((item) => `${item.name},${item.amount},${item.unit}`);
              const csv = `name,amount,unit\n${lines.join("\n")}`;
              const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
              const link = document.createElement("a");
              link.href = url;
              link.download = `${list.name.replace(/\s+/g, "_").toLowerCase()}.csv`;
              link.click();
              URL.revokeObjectURL(url);
              setMessage("CSV exported.");
            }}
          >
            ⬇️ Export
          </Button>
        </div>
      </div>

      <Card className="grid gap-4 sm:grid-cols-3">
        <div>
          <p className="text-sm text-gray-600">Total Items</p>
          <p className="text-2xl font-bold text-gray-900">{list.items.length}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Estimated Cost</p>
          <p className="text-2xl font-bold text-gray-900">${list.estimatedCost.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Checked Off</p>
          <p className="text-2xl font-bold text-gray-900">
            {checkedCount}/{list.items.length}
          </p>
        </div>
      </Card>

      <div className="space-y-2">
        {list.items.map((item) => (
          <Card
            key={item.id}
            className={`flex items-center gap-3 p-3 ${item.checked ? "bg-gray-50 opacity-70" : "bg-white"}`}
          >
            <Checkbox
              label=""
              checked={item.checked}
              onChange={() => toggleItem(list.id, item.id)}
            />
            <div className="flex-1">
              <p className={`font-medium text-gray-900 ${item.checked ? "line-through" : ""}`}>
                {item.name}
              </p>
              <p className="text-sm text-gray-600">
                {item.amount} {item.unit}
              </p>
            </div>
            {item.estimatedPrice ? (
              <p className="text-sm font-semibold text-gray-800">${item.estimatedPrice.toFixed(2)}</p>
            ) : null}
          </Card>
        ))}
      </div>

      <div className="space-y-2">
        <Button size="lg" className="w-full" onClick={() => markAllPurchased(list.id)}>
          ✅ Mark All as Purchased
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="w-full"
          onClick={() => {
            addToInventory(list.id);
            setMessage("Items added to inventory.");
          }}
        >
          📦 Add to My Kitchen
        </Button>
      </div>

      {message ? <p className="text-sm text-success-700">{message}</p> : null}
    </div>
  );
}
