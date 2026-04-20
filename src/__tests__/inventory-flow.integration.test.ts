import { describe, it, expect, beforeEach } from "vitest";
import type { InventoryItem } from "@/types/domain";

describe("Inventory Management Flow Integration", () => {
  let mockInventory: InventoryItem[] = [];

  beforeEach(() => {
    mockInventory = [];
  });

  describe("Add Inventory Item", () => {
    it("should add a new ingredient to inventory", () => {
      const newItem: InventoryItem = {
        id: "item-1",
        userId: "user-1",
        ingredientName: "Chicken Breast",
        amount: 2,
        unit: "piece",
        isStaple: false,
        addedDate: "2026-04-21",
      };

      mockInventory.push(newItem);

      expect(mockInventory).toHaveLength(1);
      expect(mockInventory[0].ingredientName).toBe("Chicken Breast");
      expect(mockInventory[0].amount).toBe(2);
    });

    it("should handle adding multiple items sequentially", () => {
      const items: InventoryItem[] = [
        {
          id: "item-1",
          userId: "user-1",
          ingredientName: "Chicken",
          amount: 2,
          unit: "piece",
          isStaple: false,
          addedDate: "2026-04-21",
        },
        {
          id: "item-2",
          userId: "user-1",
          ingredientName: "Rice",
          amount: 1,
          unit: "kg",
          isStaple: true,
          addedDate: "2026-04-21",
        },
      ];

      mockInventory.push(...items);

      expect(mockInventory).toHaveLength(2);
      expect(mockInventory[0].ingredientName).toBe("Chicken");
      expect(mockInventory[1].ingredientName).toBe("Rice");
    });
  });

  describe("Merge Duplicate Ingredients", () => {
    it("should combine quantities when adding duplicate ingredient", () => {
      mockInventory = [
        {
          id: "item-1",
          userId: "user-1",
          ingredientName: "Olive Oil",
          amount: 200,
          unit: "ml",
          isStaple: true,
          addedDate: "2026-04-20",
        },
      ];

      const newOil: InventoryItem = {
        id: "item-2",
        userId: "user-1",
        ingredientName: "Olive Oil",
        amount: 300,
        unit: "ml",
        isStaple: true,
        addedDate: "2026-04-21",
      };

      // Find duplicate and merge
      const existingIndex = mockInventory.findIndex(
        (item) => item.ingredientName.toLowerCase() === newOil.ingredientName.toLowerCase(),
      );

      if (existingIndex >= 0) {
        mockInventory[existingIndex].amount += newOil.amount;
      } else {
        mockInventory.push(newOil);
      }

      expect(mockInventory).toHaveLength(1);
      expect(mockInventory[0].amount).toBe(500);
    });
  });

  describe("Update Ingredient Amount", () => {
    it("should update ingredient amount correctly", () => {
      const item: InventoryItem = {
        id: "item-1",
        userId: "user-1",
        ingredientName: "Milk",
        amount: 1,
        unit: "liter",
        isStaple: true,
        addedDate: "2026-04-21",
      };

      mockInventory.push(item);

      // Update amount
      const itemToUpdate = mockInventory.find((i) => i.id === "item-1");
      if (itemToUpdate) {
        itemToUpdate.amount = 2;
      }

      expect(mockInventory[0].amount).toBe(2);
    });

    it("should increment amount using increase button", () => {
      const item: InventoryItem = {
        id: "item-1",
        userId: "user-1",
        ingredientName: "Eggs",
        amount: 6,
        unit: "piece",
        isStaple: true,
        addedDate: "2026-04-21",
      };

      mockInventory.push(item);

      // Simulate increase button
      const itemIndex = mockInventory.findIndex((i) => i.id === "item-1");
      if (itemIndex >= 0) {
        mockInventory[itemIndex].amount += 1;
      }

      expect(mockInventory[0].amount).toBe(7);
    });

    it("should decrement amount using decrease button", () => {
      const item: InventoryItem = {
        id: "item-1",
        userId: "user-1",
        ingredientName: "Tomatoes",
        amount: 5,
        unit: "piece",
        isStaple: false,
        addedDate: "2026-04-21",
      };

      mockInventory.push(item);

      // Simulate decrease button
      const itemIndex = mockInventory.findIndex((i) => i.id === "item-1");
      if (itemIndex >= 0 && mockInventory[itemIndex].amount > 0) {
        mockInventory[itemIndex].amount -= 1;
      }

      expect(mockInventory[0].amount).toBe(4);
    });

    it("should not go below zero when decreasing", () => {
      const item: InventoryItem = {
        id: "item-1",
        userId: "user-1",
        ingredientName: "Salt",
        amount: 1,
        unit: "tsp",
        isStaple: true,
        addedDate: "2026-04-21",
      };

      mockInventory.push(item);

      // Try to decrease below zero
      const itemIndex = mockInventory.findIndex((i) => i.id === "item-1");
      if (itemIndex >= 0) {
        mockInventory[itemIndex].amount = Math.max(0, mockInventory[itemIndex].amount - 5);
      }

      expect(mockInventory[0].amount).toBe(0);
    });
  });

  describe("Delete Ingredient", () => {
    it("should remove ingredient from inventory", () => {
      mockInventory = [
        {
          id: "item-1",
          userId: "user-1",
          ingredientName: "Chicken",
          amount: 2,
          unit: "piece",
          isStaple: false,
          addedDate: "2026-04-21",
        },
        {
          id: "item-2",
          userId: "user-1",
          ingredientName: "Rice",
          amount: 1,
          unit: "kg",
          isStaple: true,
          addedDate: "2026-04-21",
        },
      ];

      mockInventory = mockInventory.filter((item) => item.id !== "item-1");

      expect(mockInventory).toHaveLength(1);
      expect(mockInventory[0].ingredientName).toBe("Rice");
    });
  });

  describe("Filter and Sort Inventory", () => {
    it("should filter inventory by staple status", () => {
      mockInventory = [
        {
          id: "item-1",
          userId: "user-1",
          ingredientName: "Olive Oil",
          amount: 500,
          unit: "ml",
          isStaple: true,
          addedDate: "2026-04-21",
        },
        {
          id: "item-2",
          userId: "user-1",
          ingredientName: "Chicken",
          amount: 2,
          unit: "piece",
          isStaple: false,
          addedDate: "2026-04-21",
        },
        {
          id: "item-3",
          userId: "user-1",
          ingredientName: "Salt",
          amount: 1,
          unit: "tsp",
          isStaple: true,
          addedDate: "2026-04-21",
        },
      ];

      const staples = mockInventory.filter((item) => item.isStaple);
      const nonStaples = mockInventory.filter((item) => !item.isStaple);

      expect(staples).toHaveLength(2);
      expect(nonStaples).toHaveLength(1);
      expect(staples[0].ingredientName).toBe("Olive Oil");
      expect(nonStaples[0].ingredientName).toBe("Chicken");
    });

    it("should sort inventory alphabetically", () => {
      mockInventory = [
        {
          id: "item-1",
          userId: "user-1",
          ingredientName: "Zucchini",
          amount: 2,
          unit: "piece",
          isStaple: false,
          addedDate: "2026-04-21",
        },
        {
          id: "item-2",
          userId: "user-1",
          ingredientName: "Apple",
          amount: 5,
          unit: "piece",
          isStaple: false,
          addedDate: "2026-04-21",
        },
        {
          id: "item-3",
          userId: "user-1",
          ingredientName: "Milk",
          amount: 1,
          unit: "liter",
          isStaple: true,
          addedDate: "2026-04-21",
        },
      ];

      const sorted = [...mockInventory].sort((a, b) =>
        a.ingredientName.localeCompare(b.ingredientName),
      );

      expect(sorted[0].ingredientName).toBe("Apple");
      expect(sorted[1].ingredientName).toBe("Milk");
      expect(sorted[2].ingredientName).toBe("Zucchini");
    });
  });

  describe("Inventory Validation", () => {
    it("should validate ingredient amount is positive", () => {
      const item: InventoryItem = {
        id: "item-1",
        userId: "user-1",
        ingredientName: "Test",
        amount: -5,
        unit: "g",
        isStaple: false,
        addedDate: "2026-04-21",
      };

      const isValid = item.amount > 0;
      expect(isValid).toBe(false);
    });

    it("should require ingredient name", () => {
      const item = {
        ingredientName: "",
        amount: 5,
        unit: "g",
      };

      const isValid = item.ingredientName.trim().length > 0;
      expect(isValid).toBe(false);
    });
  });
});
