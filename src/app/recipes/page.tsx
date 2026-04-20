"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { RecipeCard } from "@/components/recipes/recipe-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useRecipes } from "@/hooks/use-recipes";
import { getIngredientAvailability } from "@/lib/recipes/repository";
import { useAppStore } from "@/store/app-store";

const quickFilters = [
  { key: "all", label: "All Recipes" },
  { key: "can_make", label: "Can Make Now" },
  { key: "quick", label: "Quick (<20 min)" },
  { key: "high_protein", label: "High Protein" },
  { key: "keto", label: "Keto" },
  { key: "vegan", label: "Vegan" },
];

export default function RecipesPage() {
  const PAGE_SIZE = 20;
  const inventory = useAppStore((state) => state.inventory);
  const favorites = useAppStore((state) => state.favorites);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 300);
  const deferredQuery = useDeferredValue(debouncedQuery);
  const [filter, setFilter] = useState("all");
  const [maxCookTime, setMaxCookTime] = useState(120);
  const [modalOpen, setModalOpen] = useState(false);
  const [advancedTag, setAdvancedTag] = useState("all");
  const [selectedDifficulties, setSelectedDifficulties] = useState<string[]>([]);
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [proteinMin, setProteinMin] = useState<number>(0);
  const [proteinMax, setProteinMax] = useState<number>(100);
  const [page, setPage] = useState(1);

  const { data: recipes, isLoading } = useRecipes({
    query: deferredQuery,
    tag: filter === "all" || filter === "can_make" || filter === "quick" ? undefined : filter,
    maxCookTime: filter === "quick" ? 20 : maxCookTime,
    canMakeOnly: filter === "can_make",
    difficulties: selectedDifficulties.length ? selectedDifficulties : undefined,
    cuisines: selectedCuisines.length ? selectedCuisines : undefined,
    minProtein: proteinMin || undefined,
    maxProtein: proteinMax === 100 ? undefined : proteinMax,
  });

  const filteredRecipes = useMemo(() => {
    if (!recipes) return [];
    const advancedFiltered =
      advancedTag === "all"
        ? recipes
        : recipes.filter((recipe) => recipe.tags.includes(advancedTag));
    return advancedFiltered.filter((recipe) =>
      filter === "favorites" ? favorites.includes(recipe.id) : true,
    );
  }, [recipes, advancedTag, filter, favorites]);

  const totalPages = Math.max(1, Math.ceil(filteredRecipes.length / PAGE_SIZE));
  const pageSafe = Math.min(page, totalPages);
  const paginatedRecipes = filteredRecipes.slice(
    (pageSafe - 1) * PAGE_SIZE,
    pageSafe * PAGE_SIZE,
  );

  const toggleInList = (
    current: string[],
    value: string,
    set: (next: string[]) => void,
  ) => {
    if (current.includes(value)) {
      set(current.filter((item) => item !== value));
      return;
    }
    set([...current, value]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">All Recipes</h1>
        <Button variant="outline" onClick={() => setModalOpen(true)}>
          🔍 Filters
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {quickFilters.map((item) => (
          <Button
            key={item.key}
            variant={filter === item.key ? "primary" : "outline"}
            onClick={() => setFilter(item.key)}
          >
            {item.label}
          </Button>
        ))}
        <Button variant={filter === "favorites" ? "primary" : "outline"} onClick={() => setFilter("favorites")}>
          ⭐ Favorites
        </Button>
      </div>

      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search recipes..."
      />

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-80" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {paginatedRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              canMake={getIngredientAvailability(recipe, inventory).missingCount === 0}
            />
          ))}
        </div>
      )}

      {!isLoading && filteredRecipes.length === 0 ? (
        <Card>
          <p className="text-sm text-gray-600">No recipes match your filters.</p>
        </Card>
      ) : null}

      {!isLoading && filteredRecipes.length > 0 ? (
        <Card className="flex flex-wrap items-center justify-between gap-2 p-3">
          <p className="text-sm text-gray-600">
            Showing {(pageSafe - 1) * PAGE_SIZE + 1}-
            {Math.min(pageSafe * PAGE_SIZE, filteredRecipes.length)} of {filteredRecipes.length}
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={pageSafe <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={pageSafe >= totalPages}
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
            >
              Next
            </Button>
          </div>
        </Card>
      ) : null}

      <Modal title="Filter Recipes" open={modalOpen} onClose={() => setModalOpen(false)}>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-800">Max cook time</label>
            <Input
              type="number"
              min={5}
              max={180}
              value={maxCookTime}
              onChange={(event) => setMaxCookTime(Number(event.target.value))}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-800">Tag</label>
            <Select value={advancedTag} onChange={(event) => setAdvancedTag(event.target.value)}>
              <option value="all">All</option>
              <option value="high_protein">High protein</option>
              <option value="keto">Keto</option>
              <option value="vegan">Vegan</option>
              <option value="meal_prep_friendly">Meal prep friendly</option>
            </Select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-800">Difficulty</label>
            <div className="flex flex-wrap gap-3">
              <Checkbox
                label="Beginner"
                checked={selectedDifficulties.includes("beginner")}
                onChange={() =>
                  toggleInList(
                    selectedDifficulties,
                    "beginner",
                    setSelectedDifficulties,
                  )
                }
              />
              <Checkbox
                label="Comfortable"
                checked={selectedDifficulties.includes("comfortable")}
                onChange={() =>
                  toggleInList(
                    selectedDifficulties,
                    "comfortable",
                    setSelectedDifficulties,
                  )
                }
              />
              <Checkbox
                label="Advanced"
                checked={selectedDifficulties.includes("advanced")}
                onChange={() =>
                  toggleInList(
                    selectedDifficulties,
                    "advanced",
                    setSelectedDifficulties,
                  )
                }
              />
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-800">Cuisine</label>
            <div className="grid grid-cols-2 gap-2">
              {["asian", "mexican", "mediterranean", "american", "italian"].map((cuisine) => (
                <Checkbox
                  key={cuisine}
                  label={cuisine[0].toUpperCase() + cuisine.slice(1)}
                  checked={selectedCuisines.includes(cuisine)}
                  onChange={() => toggleInList(selectedCuisines, cuisine, setSelectedCuisines)}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-800">Protein (g per serving)</label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                min={0}
                max={100}
                value={proteinMin}
                onChange={(event) => setProteinMin(Number(event.target.value))}
                placeholder="Min"
              />
              <Input
                type="number"
                min={0}
                max={100}
                value={proteinMax}
                onChange={(event) => setProteinMax(Number(event.target.value))}
                placeholder="Max"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setModalOpen(false)}>Apply</Button>
            <Button
              variant="outline"
              onClick={() => {
                setAdvancedTag("all");
                setMaxCookTime(120);
                setSelectedDifficulties([]);
                setSelectedCuisines([]);
                setProteinMin(0);
                setProteinMax(100);
              }}
            >
              Clear
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
