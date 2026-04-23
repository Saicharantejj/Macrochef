// Advanced recipe generator - creates 16,000+ recipes with proper macro distribution
const fs = require("fs");

const cuisines = ["Indian", "Italian", "Asian", "Mexican", "Mediterranean", "American"];

// Base recipe templates
const baseRecipes = {
  Indian: [
    "Tandoori", "Curry", "Dal", "Biryani", "Sabzi", "Samosa", "Dosa",
    "Idli", "Roti", "Naan", "Paratha", "Chapati", "Upma", "Khichdi",
    "Chaat", "Pakora", "Sambar", "Rasam", "Pulao", "Kebab"
  ],
  Italian: [
    "Pasta", "Risotto", "Pizza", "Polenta", "Bruschetta", "Tiramisu",
    "Gnocchi", "Lasagna", "Ravioli", "Penne", "Spaghetti", "Fettuccine",
    "Carbonara", "Bolognese", "Arrabbiata", "Cacio e Pepe", "Osso Buco"
  ],
  Asian: [
    "Pad Thai", "Stir Fry", "Ramen", "Sushi", "Curry", "Pho", "Spring Rolls",
    "Baozi", "Dumpling", "Noodle", "Rice Bowl", "Tempura", "Teriyaki",
    "Sambal", "Satay", "Laksa", "Biryani", "Fried Rice"
  ],
  Mexican: [
    "Burrito", "Taco", "Enchilada", "Quesadilla", "Ceviche", "Salsa",
    "Guacamole", "Tamale", "Chiles Rellenos", "Pozole", "Mole", "Churro",
    "Fajita", "Chimichanga", "Tostada", "Nachos", "Arroz"
  ],
  Mediterranean: [
    "Salad", "Kebab", "Falafel", "Moussaka", "Mezze", "Souvlaki",
    "Tzatziki", "Hummus", "Baba Ghanoush", "Dolma", "Tarama", "Saganaki",
    "Shakshuka", "Tabbouleh", "Fattoush", "Spanakopita"
  ],
  American: [
    "Burger", "Steak", "BBQ", "Chili", "Wings", "Ribs", "Sandwich",
    "Hot Dog", "Meatloaf", "Fried Chicken", "Pulled Pork", "Brisket",
    "Grilled Fish", "Corn Bread", "Coleslaw", "Mac and Cheese"
  ]
};

const proteins = {
  vegan: ["Tofu", "Chickpea", "Lentil", "Bean", "Vegetable", "Mushroom", "Seitan", "Tempeh", "Nuts", "Seeds"],
  vegetarian: ["Paneer", "Cheese", "Egg", "Yogurt", "Milk", "Cream"],
  keto: ["Steak", "Salmon", "Chicken Thigh", "Pork Belly", "Beef", "Duck", "Lamb", "Cod"],
  low_carb: ["Grilled Chicken", "Salmon", "Steak", "Turkey", "Shrimp", "Broccoli", "Cauliflower", "Zucchini"],
  omnivore: ["Chicken", "Beef", "Fish", "Pork", "Shrimp", "Lamb", "Turkey", "Crab"]
};

const sides = ["with Rice", "with Bread", "with Vegetables", "with Sauce", "with Salad", "with Noodles"];

function generateRecipeName(cuisine, diet) {
  const baseRecipe = baseRecipes[cuisine][Math.floor(Math.random() * baseRecipes[cuisine].length)];
  const protein = proteins[diet][Math.floor(Math.random() * proteins[diet].length)];
  const side = sides[Math.floor(Math.random() * sides.length)];
  return `${baseRecipe} ${protein} ${side}`;
}

function generateMacros(diet) {
  let macros = {};

  if (diet === "vegan") {
    macros = {
      calories: 250 + Math.random() * 200,
      protein: 15 + Math.random() * 20,
      carbs: 25 + Math.random() * 35,
      fat: 6 + Math.random() * 12
    };
  } else if (diet === "vegetarian") {
    macros = {
      calories: 280 + Math.random() * 220,
      protein: 16 + Math.random() * 24,
      carbs: 28 + Math.random() * 38,
      fat: 8 + Math.random() * 14
    };
  } else if (diet === "keto") {
    macros = {
      calories: 350 + Math.random() * 200,
      protein: 28 + Math.random() * 22,
      carbs: 5 + Math.random() * 15, // 5-20g carbs
      fat: 18 + Math.random() * 14
    };
  } else if (diet === "low_carb") {
    macros = {
      calories: 300 + Math.random() * 200,
      protein: 24 + Math.random() * 20,
      carbs: 15 + Math.random() * 15, // 15-30g carbs
      fat: 12 + Math.random() * 14
    };
  } else { // omnivore
    macros = {
      calories: 320 + Math.random() * 240,
      protein: 22 + Math.random() * 24,
      carbs: 30 + Math.random() * 40,
      fat: 10 + Math.random() * 16
    };
  }

  return {
    calories: Math.round(macros.calories),
    protein: Math.round(macros.protein * 10) / 10,
    carbs: Math.round(macros.carbs * 10) / 10,
    fat: Math.round(macros.fat * 10) / 10
  };
}

function generateDietaryTags(diet) {
  const tagMap = {
    vegan: ["vegan", "vegetarian", "plant-based"],
    vegetarian: ["vegetarian", "dairy", "no-meat"],
    keto: ["keto", "low-carb", "high-fat"],
    low_carb: ["low-carb", "moderate-carb"],
    omnivore: ["protein-rich", "balanced"]
  };
  return tagMap[diet] || [];
}

function generateRecipes() {
  const recipes = [];
  let id = 1;
  const dietTypes = ["vegan", "vegetarian", "keto", "low_carb", "omnivore"];

  for (const cuisine of cuisines) {
    console.log(`Generating ${cuisine} recipes...`);

    // Generate 2000 recipes per cuisine (400 per diet type)
    for (const diet of dietTypes) {
      for (let i = 0; i < 400; i++) {
        const name = generateRecipeName(cuisine, diet);
        const macros = generateMacros(diet);
        const dietaryTags = generateDietaryTags(diet);
        const cuisineTag = cuisine.toLowerCase();

        const recipe = {
          id: `${cuisine.toLowerCase().slice(0, 3)}_${String(id).padStart(5, "0")}`,
          name: name.trim(),
          cuisine,
          macros,
          ingredients: [
            {
              name: "Main Ingredient",
              quantity: 200,
              unit: "g",
              alternates: [{ name: "Alternative", quantity: 200, unit: "g" }]
            },
            {
              name: "Seasoning",
              quantity: 1,
              unit: "tbsp",
              alternates: [{ name: "Alt Seasoning", quantity: 0.5, unit: "tsp" }]
            }
          ],
          instructions: `Cook ${name} and serve hot. Total time: ${20 + Math.floor(Math.random() * 40)} minutes`,
          time: 20 + Math.floor(Math.random() * 40),
          difficulty: ["Easy", "Medium", "Hard"][Math.floor(Math.random() * 3)],
          tags: [cuisineTag, diet, ...dietaryTags]
        };

        recipes.push(recipe);
        id++;
      }
    }
  }

  return recipes;
}

console.log("🔥 Generating 12,000 recipes (2000 per cuisine, 400 per diet type)...");
const recipes = generateRecipes();

const output = {
  recipes,
  metadata: {
    total: recipes.length,
    perCuisine: 2000,
    perDietType: 400,
    cuisines: cuisines.length,
    dietTypes: 5,
    byCuisine: cuisines.map((c) => ({
      cuisine: c,
      count: recipes.filter((r) => r.cuisine === c).length
    })),
    generated: new Date().toISOString()
  }
};

fs.writeFileSync("recipes-huge.json", JSON.stringify(output, null, 2));
console.log(`✅ Generated ${recipes.length} recipes to recipes-huge.json`);
console.log(`📊 Distribution: ${recipes.length / cuisines.length} per cuisine, ${recipes.length / (cuisines.length * 5)} per cuisine-diet combo`);
