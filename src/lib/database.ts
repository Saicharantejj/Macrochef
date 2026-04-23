import * as SQLite from "expo-sqlite";
import recipesData from "../../recipes.json";

const db = SQLite.openDatabaseSync("macrochef.db");

export const initializeDatabase = async () => {
  try {
    // Create recipes table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS recipes (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        cuisine TEXT NOT NULL,
        calories INTEGER,
        protein REAL,
        carbs REAL,
        fat REAL,
        ingredients TEXT,
        instructions TEXT,
        time INTEGER,
        difficulty TEXT,
        tags TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_recipes_cuisine ON recipes(cuisine);
    `);

    // Check if recipes already exist
    const existingRecipes = await db.getFirstAsync(
      "SELECT COUNT(*) as count FROM recipes"
    );

    if (!existingRecipes || existingRecipes.count === 0) {
      // Seed recipes
      console.log("Seeding recipes...");
      for (const recipe of recipesData.recipes) {
        await db.runAsync(
          `INSERT INTO recipes (id, name, cuisine, calories, protein, carbs, fat, ingredients, instructions, time, difficulty, tags)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            recipe.id,
            recipe.name,
            recipe.cuisine,
            recipe.macros.calories,
            recipe.macros.protein,
            recipe.macros.carbs,
            recipe.macros.fat,
            JSON.stringify(recipe.ingredients),
            recipe.instructions,
            recipe.time,
            recipe.difficulty,
            JSON.stringify(recipe.tags),
          ]
        );
      }
      console.log(`✅ Seeded ${recipesData.recipes.length} recipes`);
    }
  } catch (error) {
    console.error("Error initializing database:", error);
  }
};

export const getRecipesByCuisine = async (cuisines: string | string[] | null) => {
  try {
    // Handle different input formats
    let cuisineArray: string[] = [];

    if (typeof cuisines === "string") {
      // Parse if it's a JSON string
      try {
        cuisineArray = JSON.parse(cuisines);
      } catch {
        // If it's a single cuisine name
        cuisineArray = [cuisines];
      }
    } else if (Array.isArray(cuisines)) {
      cuisineArray = cuisines;
    }

    if (!cuisineArray || cuisineArray.length === 0) {
      return await db.getAllAsync("SELECT * FROM recipes LIMIT 6");
    }

    const placeholders = cuisineArray.map(() => "?").join(",");
    const query = `SELECT * FROM recipes WHERE cuisine IN (${placeholders})`;
    const recipes = await db.getAllAsync(query, cuisineArray);
    return recipes || [];
  } catch (error) {
    console.error("Error fetching recipes:", error);
    return [];
  }
};

export const getRecipeById = async (id: string) => {
  try {
    const recipe = await db.getFirstAsync(
      "SELECT * FROM recipes WHERE id = ?",
      [id]
    );
    return recipe;
  } catch (error) {
    console.error("Error fetching recipe:", error);
    return null;
  }
};

export const getAllRecipes = async () => {
  try {
    const recipes = await db.getAllAsync("SELECT * FROM recipes");
    return recipes || [];
  } catch (error) {
    console.error("Error fetching all recipes:", error);
    return [];
  }
};

export const searchRecipes = async (query: string) => {
  try {
    const recipes = await db.getAllAsync(
      "SELECT * FROM recipes WHERE name LIKE ? OR cuisine LIKE ?",
      [`%${query}%`, `%${query}%`]
    );
    return recipes || [];
  } catch (error) {
    console.error("Error searching recipes:", error);
    return [];
  }
};

export const getRecipesByDifficulty = async (difficulty: string) => {
  try {
    const recipes = await db.getAllAsync(
      "SELECT * FROM recipes WHERE difficulty = ?",
      [difficulty]
    );
    return recipes || [];
  } catch (error) {
    console.error("Error fetching recipes by difficulty:", error);
    return [];
  }
};

export const getRecipesByCalorieRange = async (
  minCalories: number,
  maxCalories: number
) => {
  try {
    const recipes = await db.getAllAsync(
      "SELECT * FROM recipes WHERE calories BETWEEN ? AND ?",
      [minCalories, maxCalories]
    );
    return recipes || [];
  } catch (error) {
    console.error("Error fetching recipes by calorie range:", error);
    return [];
  }
};

export const getRecipesByMacroGoal = async (
  goal: string,
  limit: number = 10
) => {
  try {
    let query = "SELECT * FROM recipes";

    if (goal === "gain_muscle") {
      query += " ORDER BY protein DESC";
    } else if (goal === "lose_weight") {
      query += " ORDER BY calories ASC";
    } else if (goal === "maintain") {
      query += " ORDER BY (calories DESC) LIMIT 500";
    }

    query += ` LIMIT ?`;
    const recipes = await db.getAllAsync(query, [limit]);
    return recipes || [];
  } catch (error) {
    console.error("Error fetching recipes by macro goal:", error);
    return [];
  }
};
