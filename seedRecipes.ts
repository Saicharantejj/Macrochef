import { supabase } from "./src/lib/supabase";
import recipesData from "./recipes.json";

// Additional recipe templates for expanding the database
const recipeTemplates = {
  Indian: [
    { name: "Samosa (Baked)", macros: { calories: 220, protein: 6, carbs: 32, fat: 8 } },
    { name: "Palak Paneer", macros: { calories: 240, protein: 18, carbs: 12, fat: 10 } },
    { name: "Aloo Gobi", macros: { calories: 180, protein: 6, carbs: 28, fat: 5 } },
    { name: "Rajma Rice", macros: { calories: 340, protein: 12, carbs: 56, fat: 4 } },
    { name: "Chole Bhature", macros: { calories: 420, protein: 14, carbs: 62, fat: 8 } },
    { name: "Biryani (Brown Rice)", macros: { calories: 380, protein: 16, carbs: 52, fat: 8 } },
    { name: "Vegetable Khichdi", macros: { calories: 280, protein: 10, carbs: 42, fat: 4 } },
    { name: "Fish Curry", macros: { calories: 250, protein: 32, carbs: 8, fat: 8 } },
    { name: "Chicken Korma (Light)", macros: { calories: 320, protein: 28, carbs: 14, fat: 12 } },
    { name: "Methi Thepla", macros: { calories: 180, protein: 6, carbs: 28, fat: 4 } },
  ],
  Italian: [
    { name: "Risotto Ai Funghi", macros: { calories: 340, protein: 12, carbs: 46, fat: 10 } },
    { name: "Lasagna (Light)", macros: { calories: 380, protein: 28, carbs: 32, fat: 14 } },
    { name: "Bruschetta", macros: { calories: 160, protein: 6, carbs: 20, fat: 4 } },
    { name: "Penne Al Arrabbiata", macros: { calories: 360, protein: 12, carbs: 56, fat: 6 } },
    { name: "Caprese Salad", macros: { calories: 220, protein: 12, carbs: 6, fat: 16 } },
    { name: "Polenta with Vegetables", macros: { calories: 280, protein: 8, carbs: 42, fat: 6 } },
    { name: "Tiramisu (Light)", macros: { calories: 240, protein: 8, carbs: 28, fat: 10 } },
    { name: "Gnocchi Verdi", macros: { calories: 320, protein: 12, carbs: 42, fat: 8 } },
    { name: "Seafood Pasta", macros: { calories: 380, protein: 32, carbs: 42, fat: 6 } },
    { name: "Focaccia (Whole Wheat)", macros: { calories: 280, protein: 8, carbs: 42, fat: 6 } },
  ],
  Asian: [
    { name: "Miso Soup", macros: { calories: 120, protein: 10, carbs: 12, fat: 2 } },
    { name: "Sushi Roll", macros: { calories: 320, protein: 14, carbs: 48, fat: 6 } },
    { name: "Spring Rolls", macros: { calories: 240, protein: 8, carbs: 28, fat: 8 } },
    { name: "Ramen (Light Broth)", macros: { calories: 360, protein: 18, carbs: 48, fat: 6 } },
    { name: "Tofu Stir-fry", macros: { calories: 280, protein: 20, carbs: 18, fat: 12 } },
    { name: "Seaweed Salad", macros: { calories: 180, protein: 6, carbs: 12, fat: 10 } },
    { name: "Edamame", macros: { calories: 140, protein: 12, carbs: 10, fat: 6 } },
    { name: "Vietnamese Pho", macros: { calories: 280, protein: 24, carbs: 32, fat: 4 } },
    { name: "Korean Bibimbap", macros: { calories: 420, protein: 16, carbs: 52, fat: 12 } },
    { name: "Tempura (Light)", macros: { calories: 320, protein: 16, carbs: 32, fat: 12 } },
  ],
  Mexican: [
    { name: "Guacamole & Chips", macros: { calories: 280, protein: 6, carbs: 24, fat: 16 } },
    { name: "Chiles Rellenos", macros: { calories: 320, protein: 18, carbs: 24, fat: 14 } },
    { name: "Tamales (Chicken)", macros: { calories: 280, protein: 14, carbs: 32, fat: 10 } },
    { name: "Pozole", macros: { calories: 340, protein: 28, carbs: 32, fat: 8 } },
    { name: "Tostadas (Beans)", macros: { calories: 320, protein: 10, carbs: 42, fat: 12 } },
    { name: "Elote (Corn)", macros: { calories: 240, protein: 8, carbs: 28, fat: 10 } },
    { name: "Sopa De Tortilla", macros: { calories: 260, protein: 12, carbs: 32, fat: 8 } },
    { name: "Mole Chicken", macros: { calories: 380, protein: 32, carbs: 28, fat: 14 } },
    { name: "Chiles en Nogada", macros: { calories: 340, protein: 12, carbs: 32, fat: 16 } },
    { name: "Quesadilla (Cheese)", macros: { calories: 380, protein: 16, carbs: 32, fat: 18 } },
  ],
  Mediterranean: [
    { name: "Hummus & Vegetables", macros: { calories: 280, protein: 8, carbs: 24, fat: 16 } },
    { name: "Falafel (Baked)", macros: { calories: 320, protein: 10, carbs: 32, fat: 14 } },
    { name: "Pita Bread with Tzatziki", macros: { calories: 260, protein: 8, carbs: 32, fat: 8 } },
    { name: "Dolmas (Grape Leaves)", macros: { calories: 240, protein: 6, carbs: 28, fat: 10 } },
    { name: "Moussaka", macros: { calories: 360, protein: 22, carbs: 28, fat: 16 } },
    { name: "Greek Salad with Feta", macros: { calories: 280, protein: 12, carbs: 16, fat: 18 } },
    { name: "Spanakopita", macros: { calories: 340, protein: 14, carbs: 28, fat: 16 } },
    { name: "Kebab (Lamb)", macros: { calories: 420, protein: 42, carbs: 12, fat: 18 } },
    { name: "Shakshuka", macros: { calories: 280, protein: 14, carbs: 16, fat: 16 } },
    { name: "Souvlaki", macros: { calories: 380, protein: 40, carbs: 14, fat: 14 } },
  ],
  American: [
    { name: "Burger (Lean Beef)", macros: { calories: 420, protein: 42, carbs: 28, fat: 14 } },
    { name: "Hot Dog (Turkey)", macros: { calories: 280, protein: 24, carbs: 24, fat: 10 } },
    { name: "Chicken Tenders", macros: { calories: 340, protein: 38, carbs: 16, fat: 12 } },
    { name: "BBQ Pulled Pork", macros: { calories: 320, protein: 36, carbs: 14, fat: 12 } },
    { name: "Meatloaf", macros: { calories: 360, protein: 38, carbs: 12, fat: 16 } },
    { name: "Chili (Beef)", macros: { calories: 340, protein: 28, carbs: 24, fat: 14 } },
    { name: "Fish and Chips (Baked)", macros: { calories: 380, protein: 32, carbs: 36, fat: 10 } },
    { name: "Clam Chowder (Light)", macros: { calories: 260, protein: 18, carbs: 24, fat: 6 } },
    { name: "Mac and Cheese (Light)", macros: { calories: 380, protein: 18, carbs: 44, fat: 12 } },
    { name: "Corn on the Cob", macros: { calories: 140, protein: 4, carbs: 28, fat: 2 } },
  ],
};

async function seedRecipes() {
  try {
    // Check if recipes table exists and create if needed
    const { error: tableError } = await supabase
      .from("recipes")
      .select("id")
      .limit(1);

    if (tableError) {
      console.log("Creating recipes table...");
      // Note: You'll need to create this table in Supabase directly or via migration
      console.log("ERROR: recipes table doesn't exist. Create it first in Supabase dashboard");
      return;
    }

    // Insert the main recipes
    let insertCount = 0;
    for (const recipe of recipesData.recipes) {
      const { error } = await supabase.from("recipes").insert({
        id: recipe.id,
        name: recipe.name,
        cuisine: recipe.cuisine,
        calories: recipe.macros.calories,
        protein: recipe.macros.protein,
        carbs: recipe.macros.carbs,
        fat: recipe.macros.fat,
        ingredients: recipe.ingredients,
        instructions: recipe.instructions,
        time: recipe.time,
        difficulty: recipe.difficulty,
        tags: recipe.tags,
      });

      if (!error) insertCount++;
    }

    console.log(`✅ Seeded ${insertCount} recipes from recipes.json`);

    // Optionally seed additional templates (for expanding to 300 per cuisine)
    console.log("\nTo reach 300 recipes per cuisine, run:");
    console.log("- Generate remaining recipes programmatically in CLI");
    console.log("- Or manually add more to recipes.json");

  } catch (error) {
    console.error("Error seeding recipes:", error);
  }
}

// Run the seed function
seedRecipes().then(() => {
  console.log("Seeding complete!");
  process.exit(0);
});
