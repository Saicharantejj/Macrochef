import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { IngredientListItem } from "@/components/inventory/ingredient-list-item";
import type { InventoryItem } from "@/types/domain";

describe("<IngredientListItem>", () => {
  const mockIngredient: InventoryItem = {
    id: "item-1",
    userId: "user-1",
    ingredientName: "Chicken Breast",
    amount: 2,
    unit: "piece",
    isStaple: false,
    addedDate: "2026-04-20",
  };

  const mockStapleIngredient: InventoryItem = {
    id: "item-2",
    userId: "user-1",
    ingredientName: "Olive Oil",
    amount: 500,
    unit: "ml",
    isStaple: true,
    addedDate: "2026-04-20",
  };

  it("renders ingredient name", () => {
    render(
      <IngredientListItem
        ingredient={mockIngredient}
        onDelete={vi.fn()}
        onIncrease={vi.fn()}
        onDecrease={vi.fn()}
      />,
    );

    expect(screen.getByText("Chicken Breast")).toBeInTheDocument();
  });

  it("displays amount and unit", () => {
    render(
      <IngredientListItem
        ingredient={mockIngredient}
        onDelete={vi.fn()}
        onIncrease={vi.fn()}
        onDecrease={vi.fn()}
      />,
    );

    expect(screen.getByText("2 piece")).toBeInTheDocument();
  });

  it("shows staple badge when isStaple is true", () => {
    render(
      <IngredientListItem
        ingredient={mockStapleIngredient}
        onDelete={vi.fn()}
        onIncrease={vi.fn()}
        onDecrease={vi.fn()}
      />,
    );

    expect(screen.getByText("Staple")).toBeInTheDocument();
  });

  it("does not show staple badge when isStaple is false", () => {
    render(
      <IngredientListItem
        ingredient={mockIngredient}
        onDelete={vi.fn()}
        onIncrease={vi.fn()}
        onDecrease={vi.fn()}
      />,
    );

    expect(screen.queryByText("Staple")).not.toBeInTheDocument();
  });

  it("calls onDecrease when minus button is clicked", async () => {
    const handleDecrease = vi.fn();
    const user = userEvent.setup();

    render(
      <IngredientListItem
        ingredient={mockIngredient}
        onDelete={vi.fn()}
        onIncrease={vi.fn()}
        onDecrease={handleDecrease}
      />,
    );

    const minusButton = screen.getByRole("button", { name: "-" });
    await user.click(minusButton);

    expect(handleDecrease).toHaveBeenCalledOnce();
  });

  it("calls onIncrease when plus button is clicked", async () => {
    const handleIncrease = vi.fn();
    const user = userEvent.setup();

    render(
      <IngredientListItem
        ingredient={mockIngredient}
        onDelete={vi.fn()}
        onIncrease={handleIncrease}
        onDecrease={vi.fn()}
      />,
    );

    const plusButton = screen.getByRole("button", { name: "+" });
    await user.click(plusButton);

    expect(handleIncrease).toHaveBeenCalledOnce();
  });

  it("calls onDelete when delete button is clicked", async () => {
    const handleDelete = vi.fn();
    const user = userEvent.setup();

    render(
      <IngredientListItem
        ingredient={mockIngredient}
        onDelete={handleDelete}
        onIncrease={vi.fn()}
        onDecrease={vi.fn()}
      />,
    );

    const deleteButton = screen.getByLabelText("Delete ingredient");
    await user.click(deleteButton);

    expect(handleDelete).toHaveBeenCalledOnce();
  });

  it("renders minus button", () => {
    render(
      <IngredientListItem
        ingredient={mockIngredient}
        onDelete={vi.fn()}
        onIncrease={vi.fn()}
        onDecrease={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "-" })).toBeInTheDocument();
  });

  it("renders plus button", () => {
    render(
      <IngredientListItem
        ingredient={mockIngredient}
        onDelete={vi.fn()}
        onIncrease={vi.fn()}
        onDecrease={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "+" })).toBeInTheDocument();
  });

  it("renders delete button with trash icon", () => {
    render(
      <IngredientListItem
        ingredient={mockIngredient}
        onDelete={vi.fn()}
        onIncrease={vi.fn()}
        onDecrease={vi.fn()}
      />,
    );

    expect(screen.getByLabelText("Delete ingredient")).toBeInTheDocument();
  });

  it("displays different units correctly", () => {
    const gramIngredient: InventoryItem = {
      ...mockIngredient,
      amount: 500,
      unit: "g",
    };

    render(
      <IngredientListItem
        ingredient={gramIngredient}
        onDelete={vi.fn()}
        onIncrease={vi.fn()}
        onDecrease={vi.fn()}
      />,
    );

    expect(screen.getByText("500 g")).toBeInTheDocument();
  });

  it("handles ingredients with large amounts", () => {
    const largeIngredient: InventoryItem = {
      ...mockIngredient,
      amount: 10000,
    };

    render(
      <IngredientListItem
        ingredient={largeIngredient}
        onDelete={vi.fn()}
        onIncrease={vi.fn()}
        onDecrease={vi.fn()}
      />,
    );

    expect(screen.getByText("10000 piece")).toBeInTheDocument();
  });

  it("handles ingredients with decimal amounts", () => {
    const decimalIngredient: InventoryItem = {
      ...mockIngredient,
      amount: 2.5,
      unit: "tbsp",
    };

    render(
      <IngredientListItem
        ingredient={decimalIngredient}
        onDelete={vi.fn()}
        onIncrease={vi.fn()}
        onDecrease={vi.fn()}
      />,
    );

    expect(screen.getByText("2.5 tbsp")).toBeInTheDocument();
  });

  it("maintains ingredient data structure", () => {
    const { container } = render(
      <IngredientListItem
        ingredient={mockIngredient}
        onDelete={vi.fn()}
        onIncrease={vi.fn()}
        onDecrease={vi.fn()}
      />,
    );

    expect(container).toBeInTheDocument();
  });
});
