import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { PrescribedRecipeCard } from "@/components/dashboard/prescribed-recipe-card";
import type { Recipe } from "@/types/domain";

// Mock next/link
vi.mock("next/link", () => ({
  default: ({ children, href }: any) => <a href={href}>{children}</a>,
}));

describe("<PrescribedRecipeCard>", () => {
  const mockRecipe: Recipe = {
    id: "recipe-1",
    name: "Grilled Chicken Breast",
    description: "Protein-rich and delicious",
    cuisineType: "american",
    difficulty: "beginner",
    servings: 2,
    cookTimeMinutes: 25,
    macros: { calories: 450, protein: 55, carbs: 20, fat: 15 },
    ingredients: [
      { name: "chicken breast", amount: 2, unit: "piece" },
      { name: "olive oil", amount: 1, unit: "tbsp" },
      { name: "salt", amount: 1, unit: "tsp" },
    ],
    instructions: [
      { step: 1, text: "Preheat grill" },
      { step: 2, text: "Season chicken" },
      { step: 3, text: "Grill for 12 minutes" },
    ],
    mealType: "dinner",
    tags: ["high_protein", "low_carb"],
    equipmentNeeded: ["grill"],
  };

  it("renders recipe name", () => {
    render(
      <PrescribedRecipeCard
        recipe={mockRecipe}
        reasons={["Matches your macros"]}
        availableCount={2}
        totalCount={3}
      />,
    );

    expect(screen.getByText("Grilled Chicken Breast")).toBeInTheDocument();
  });

  it("renders recipe description", () => {
    render(
      <PrescribedRecipeCard
        recipe={mockRecipe}
        reasons={["Matches your macros"]}
        availableCount={2}
        totalCount={3}
      />,
    );

    expect(screen.getByText("Protein-rich and delicious")).toBeInTheDocument();
  });

  it("displays cook time, difficulty, and servings", () => {
    render(
      <PrescribedRecipeCard
        recipe={mockRecipe}
        reasons={["Matches your macros"]}
        availableCount={2}
        totalCount={3}
      />,
    );

    expect(screen.getByText(/25 min/)).toBeInTheDocument();
    expect(screen.getByText(/beginner/)).toBeInTheDocument();
    expect(screen.getByText(/2 servings/)).toBeInTheDocument();
  });

  it("displays macro information", () => {
    render(
      <PrescribedRecipeCard
        recipe={mockRecipe}
        reasons={["Matches your macros"]}
        availableCount={2}
        totalCount={3}
      />,
    );

    expect(screen.getByText(/450 cal|55g protein|20g carb|15g fat/)).toBeInTheDocument();
  });

  it("displays all provided reasons", () => {
    const reasons = [
      "Matches your macros",
      "High in protein",
      "Quick to prepare",
      "Uses available ingredients",
    ];

    render(
      <PrescribedRecipeCard
        recipe={mockRecipe}
        reasons={reasons}
        availableCount={3}
        totalCount={3}
      />,
    );

    reasons.forEach((reason) => {
      expect(screen.getByText(new RegExp(reason))).toBeInTheDocument();
    });
  });

  it("limits displayed reasons to 4 maximum", () => {
    const reasons = [
      "Reason 1",
      "Reason 2",
      "Reason 3",
      "Reason 4",
      "Reason 5",
      "Reason 6",
    ];

    render(
      <PrescribedRecipeCard
        recipe={mockRecipe}
        reasons={reasons}
        availableCount={3}
        totalCount={3}
      />,
    );

    expect(screen.getByText(new RegExp("Reason 1"))).toBeInTheDocument();
    expect(screen.getByText(new RegExp("Reason 4"))).toBeInTheDocument();
    expect(screen.queryByText(new RegExp("Reason 5"))).not.toBeInTheDocument();
    expect(screen.queryByText(new RegExp("Reason 6"))).not.toBeInTheDocument();
  });

  it("displays ingredient availability count", () => {
    render(
      <PrescribedRecipeCard
        recipe={mockRecipe}
        reasons={["Test"]}
        availableCount={2}
        totalCount={3}
      />,
    );

    expect(screen.getByText(/Ingredients: 2\/3/)).toBeInTheDocument();
  });

  it("displays up to 5 ingredient badges", () => {
    const recipeWithManyIngredients: Recipe = {
      ...mockRecipe,
      ingredients: [
        { name: "chicken", amount: 1, unit: "piece" },
        { name: "garlic", amount: 3, unit: "clove" },
        { name: "oil", amount: 2, unit: "tbsp" },
        { name: "salt", amount: 1, unit: "tsp" },
        { name: "pepper", amount: 0.5, unit: "tsp" },
        { name: "lemon", amount: 1, unit: "piece" },
      ],
    };

    render(
      <PrescribedRecipeCard
        recipe={recipeWithManyIngredients}
        reasons={["Test"]}
        availableCount={5}
        totalCount={6}
      />,
    );

    expect(screen.getByText("chicken")).toBeInTheDocument();
    expect(screen.getByText("pepper")).toBeInTheDocument();
  });

  it("renders 'Start Cooking' button with link to recipe detail", () => {
    render(
      <PrescribedRecipeCard
        recipe={mockRecipe}
        reasons={["Test"]}
        availableCount={3}
        totalCount={3}
      />,
    );

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/recipes/recipe-1");
    expect(screen.getByText("Start Cooking")).toBeInTheDocument();
  });

  it("shows prescription header", () => {
    render(
      <PrescribedRecipeCard
        recipe={mockRecipe}
        reasons={["Test"]}
        availableCount={1}
        totalCount={1}
      />,
    );

    expect(screen.getByText("Today's Prescription")).toBeInTheDocument();
  });

  it("displays recommendation header", () => {
    render(
      <PrescribedRecipeCard
        recipe={mockRecipe}
        reasons={["High protein"]}
        availableCount={2}
        totalCount={3}
      />,
    );

    expect(screen.getByText("🎯 Recommended because:")).toBeInTheDocument();
  });

  it("renders with partial ingredient availability", () => {
    render(
      <PrescribedRecipeCard
        recipe={mockRecipe}
        reasons={["Test"]}
        availableCount={1}
        totalCount={3}
      />,
    );

    expect(screen.getByText(/Ingredients: 1\/3/)).toBeInTheDocument();
  });
});
