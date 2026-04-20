import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { RecipeCard } from "@/components/recipes/recipe-card";
import type { Recipe } from "@/types/domain";

// Mock next/link
vi.mock("next/link", () => ({
  default: ({ children, href }: any) => <a href={href}>{children}</a>,
}));

describe("<RecipeCard>", () => {
  const mockRecipe: Recipe = {
    id: "recipe-1",
    name: "Pasta Carbonara",
    description: "Classic Italian pasta dish",
    cuisineType: "italian",
    difficulty: "intermediate",
    servings: 4,
    cookTimeMinutes: 20,
    macros: { calories: 600, protein: 30, carbs: 70, fat: 25 },
    ingredients: [
      { name: "pasta", amount: 400, unit: "g" },
      { name: "bacon", amount: 100, unit: "g" },
      { name: "eggs", amount: 3, unit: "piece" },
    ],
    instructions: [
      { step: 1, text: "Boil pasta" },
      { step: 2, text: "Cook bacon" },
      { step: 3, text: "Mix ingredients" },
    ],
    mealType: "dinner",
    tags: ["pasta", "quick", "italian"],
    equipmentNeeded: ["pot", "pan"],
  };

  it("renders recipe name", () => {
    render(<RecipeCard recipe={mockRecipe} />);

    expect(screen.getByText("Pasta Carbonara")).toBeInTheDocument();
  });

  it("renders recipe description", () => {
    render(<RecipeCard recipe={mockRecipe} />);

    expect(screen.getByText("Classic Italian pasta dish")).toBeInTheDocument();
  });

  it("displays meal type in uppercase", () => {
    render(<RecipeCard recipe={mockRecipe} />);

    expect(screen.getByText("DINNER")).toBeInTheDocument();
  });

  it("shows cook time", () => {
    render(<RecipeCard recipe={mockRecipe} />);

    expect(screen.getByText(/20 min/)).toBeInTheDocument();
  });

  it("shows difficulty level", () => {
    render(<RecipeCard recipe={mockRecipe} />);

    expect(screen.getByText(/intermediate/)).toBeInTheDocument();
  });

  it("displays macro information", () => {
    render(<RecipeCard recipe={mockRecipe} />);

    expect(screen.getByText(/600 cal|30g protein|70g carb|25g fat/)).toBeInTheDocument();
  });

  it("shows tags with underscores replaced by spaces", () => {
    const recipeWithTags: Recipe = {
      ...mockRecipe,
      tags: ["high_protein", "low_carb", "quick_meals"],
    };

    render(<RecipeCard recipe={recipeWithTags} />);

    expect(screen.getByText("high protein")).toBeInTheDocument();
    expect(screen.getByText("low carb")).toBeInTheDocument();
    expect(screen.getByText("quick meals")).toBeInTheDocument();
  });

  it("displays maximum 4 tags", () => {
    const recipeWithManyTags: Recipe = {
      ...mockRecipe,
      tags: ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6"],
    };

    render(<RecipeCard recipe={recipeWithManyTags} />);

    expect(screen.getByText("tag1")).toBeInTheDocument();
    expect(screen.getByText("tag4")).toBeInTheDocument();
    expect(screen.queryByText("tag5")).not.toBeInTheDocument();
    expect(screen.queryByText("tag6")).not.toBeInTheDocument();
  });

  it("does not show 'Can make now' badge when canMake is false", () => {
    render(<RecipeCard recipe={mockRecipe} canMake={false} />);

    expect(screen.queryByText("Can make now")).not.toBeInTheDocument();
  });

  it("shows 'Can make now' badge when canMake is true", () => {
    render(<RecipeCard recipe={mockRecipe} canMake={true} />);

    expect(screen.getByText("Can make now")).toBeInTheDocument();
  });

  it("links to recipe detail page", () => {
    render(<RecipeCard recipe={mockRecipe} />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/recipes/recipe-1");
  });

  it("shows 'View Recipe' button", () => {
    render(<RecipeCard recipe={mockRecipe} />);

    expect(screen.getByText("View Recipe")).toBeInTheDocument();
  });

  it("displays recipe with no tags", () => {
    const recipeNoTags: Recipe = {
      ...mockRecipe,
      tags: [],
    };

    render(<RecipeCard recipe={recipeNoTags} />);

    expect(screen.getByText("Pasta Carbonara")).toBeInTheDocument();
  });

  it("renders with different meal types", () => {
    const breakfastRecipe: Recipe = {
      ...mockRecipe,
      mealType: "breakfast",
    };

    render(<RecipeCard recipe={breakfastRecipe} />);

    expect(screen.getByText("BREAKFAST")).toBeInTheDocument();
  });

  it("displays macros with correct formatting", () => {
    render(<RecipeCard recipe={mockRecipe} />);

    // formatMacroLine should display all macros
    expect(screen.getByText(/600 cal/)).toBeInTheDocument();
    expect(screen.getByText(/30g P/)).toBeInTheDocument();
    expect(screen.getByText(/70g C/)).toBeInTheDocument();
    expect(screen.getByText(/25g F/)).toBeInTheDocument();
  });

  it("button has full width styling", () => {
    render(<RecipeCard recipe={mockRecipe} />);

    const button = screen.getByRole("link").querySelector("button");
    expect(button?.className).toContain("w-full");
  });
});
