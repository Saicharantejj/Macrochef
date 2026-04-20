import { createClient } from "@supabase/supabase-js";
import { SEED_RECIPES } from "@/lib/recipes/seed";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing env vars. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function seedRecipes() {
  try {
    const recipeRows = SEED_RECIPES.map((recipe) => ({
      id: recipe.id,
      name: recipe.name,
      description: recipe.description,
      cook_time_minutes: recipe.cookTimeMinutes,
      difficulty: recipe.difficulty,
      servings: recipe.servings,
      calories: recipe.macros.calories,
      protein: recipe.macros.protein,
      carbs: recipe.macros.carbs,
      fat: recipe.macros.fat,
      instructions: recipe.instructions,
      cuisine_type: recipe.cuisineType,
      meal_type: recipe.mealType,
      tags: recipe.tags,
      equipment_needed: recipe.equipmentNeeded,
      image_url: recipe.imageUrl ?? null,
    }));

    const { error: recipeError } = await supabase
      .from("recipes")
      .upsert(recipeRows, { onConflict: "id" });
    if (recipeError) throw recipeError;

    const ingredientRows = SEED_RECIPES.flatMap((recipe) =>
      recipe.ingredients.map((ingredient) => ({
        recipe_id: recipe.id,
        ingredient_name: ingredient.name,
        amount: ingredient.amount,
        unit: ingredient.unit,
        optional: Boolean(ingredient.optional),
      })),
    );

    const recipeIds = SEED_RECIPES.map((recipe) => recipe.id);
    const { error: deleteIngredientsError } = await supabase
      .from("recipe_ingredients")
      .delete()
      .in("recipe_id", recipeIds);
    if (deleteIngredientsError) throw deleteIngredientsError;

    const chunkSize = 500;
    for (let i = 0; i < ingredientRows.length; i += chunkSize) {
      const chunk = ingredientRows.slice(i, i + chunkSize);
      const { error: ingredientError } = await supabase
        .from("recipe_ingredients")
        .insert(chunk);
      if (ingredientError) throw ingredientError;
    }

    console.log(
      `Seeded ${SEED_RECIPES.length} recipes and ${ingredientRows.length} ingredients.`,
    );
  } catch (error) {
    console.error("Failed to seed recipes:", error);
    process.exit(1);
  }
}

void seedRecipes();
