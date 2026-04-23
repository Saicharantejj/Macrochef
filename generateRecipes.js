// Recipe generator - run with: node generateRecipes.js
const fs = require("fs");

const cuisines = ["Indian", "Italian", "Asian", "Mexican", "Mediterranean", "American"];

const recipeTemplates = {
  Indian: [
    { base: "Tandoori", protein: ["Chicken", "Fish", "Tofu", "Paneer"], veggie: ["Vegetables", "Peppers"] },
    { base: "Curry", protein: ["Chicken", "Lamb", "Chickpeas", "Fish"], veggie: ["with Rice", "with Bread", "with Vegetables"] },
    { base: "Dal", type: ["Moong", "Masoor", "Toor"], veggie: ["with Roti", "with Rice"] },
    { base: "Biryani", protein: ["Chicken", "Mutton", "Vegetable"], rice: "Brown Rice" },
    { base: "Sabzi", veggie: ["Aloo Gobi", "Palak Paneer", "Bhindi Fry"] },
  ],
  Italian: [
    { base: "Pasta", sauce: ["Marinara", "Alfredo", "Pesto", "Carbonara"], protein: ["", "with Chicken", "with Seafood"] },
    { base: "Risotto", flavor: ["Mushroom", "Saffron", "Asparagus", "Seafood"] },
    { base: "Pizza", topping: ["Margherita", "Quattro Formaggi", "Prosciutto", "Vegetarian"] },
    { base: "Polenta", topping: ["with Mushrooms", "with Vegetables", "Creamy"] },
    { base: "Bruschetta", topping: ["Tomato", "Mushroom", "Seafood"] },
  ],
  Asian: [
    { base: "Pad", dish: ["Thai", "See Ew", "Krapow", "Basil"] },
    { base: "Stir Fry", protein: ["Chicken", "Shrimp", "Beef", "Tofu"], veggie: "with Vegetables" },
    { base: "Ramen", broth: ["Tonkotsu", "Miso", "Shoyu", "Vegetable"] },
    { base: "Sushi", type: ["Roll", "Bowl", "Nigiri"] },
    { base: "Curry", style: ["Thai Green", "Thai Red", "Japanese", "Vietnamese"] },
  ],
  Mexican: [
    { base: "Burrito", filling: ["Chicken", "Beef", "Beans", "Veggie"], style: "Bowl" },
    { base: "Tacos", protein: ["Fish", "Chicken", "Carnitas", "Veggie"] },
    { base: "Enchiladas", sauce: ["Red", "Green", "Mole"], protein: ["Chicken", "Cheese"] },
    { base: "Quesadilla", filling: ["Chicken", "Cheese", "Mushroom", "Spinach"] },
    { base: "Ceviche", protein: ["Fish", "Shrimp"] },
  ],
  Mediterranean: [
    { base: "Salad", type: ["Greek", "Tabbouleh", "Caprese", "Fattoush"] },
    { base: "Kebab", protein: ["Lamb", "Chicken", "Seafood"] },
    { base: "Falafel", serving: ["with Hummus", "in Pita", "Salad"] },
    { base: "Moussaka", protein: ["Lamb", "Beef", "Vegetarian"] },
    { base: "Mezze", items: ["Hummus", "Baba Ghanoush", "Dolmas", "Pickles"] },
  ],
  American: [
    { base: "Burger", protein: ["Beef", "Turkey", "Chicken", "Veggie"], style: ["Classic", "Gourmet"] },
    { base: "Steak", cut: ["Ribeye", "NY Strip", "Filet Mignon"], prep: ["Grilled", "Pan Seared"] },
    { base: "BBQ", protein: ["Pulled Pork", "Ribs", "Brisket", "Chicken"] },
    { base: "Chili", meat: ["Beef", "Turkey", "Vegetarian"] },
    { base: "Wings", sauce: ["Buffalo", "BBQ", "Teriyaki", "Spicy"] },
  ],
};

const macroTemplates = {
  Indian: { calories: [200, 280, 350, 420], protein: [18, 28, 32, 35], carbs: [15, 32, 42, 52], fat: [6, 8, 12, 16] },
  Italian: { calories: [250, 320, 380, 450], protein: [14, 22, 28, 32], carbs: [20, 42, 52, 62], fat: [6, 8, 12, 16] },
  Asian: { calories: [250, 300, 380, 420], protein: [20, 28, 32, 36], carbs: [15, 38, 48, 58], fat: [6, 6, 10, 14] },
  Mexican: { calories: [280, 340, 420, 480], protein: [24, 28, 32, 40], carbs: [16, 36, 46, 56], fat: [6, 8, 12, 16] },
  Mediterranean: { calories: [220, 280, 340, 400], protein: [16, 20, 24, 32], carbs: [15, 28, 38, 48], fat: [8, 10, 14, 18] },
  American: { calories: [320, 380, 450, 520], protein: [32, 36, 40, 48], carbs: [18, 28, 38, 48], fat: [10, 12, 16, 20] },
};

const tags = {
  Indian: ["indian", "high-protein", "spicy", "vegetarian", "vegan-option"],
  Italian: ["italian", "pasta", "comfort-food", "vegetarian"],
  Asian: ["asian", "stir-fry", "quick", "high-protein"],
  Mexican: ["mexican", "balanced-macros", "spicy", "vegetarian"],
  Mediterranean: ["mediterranean", "healthy", "light", "vegetarian"],
  American: ["american", "comfort-food", "grilled", "high-protein"],
};

function generateRecipeName(cuisine) {
  const template = recipeTemplates[cuisine][Math.floor(Math.random() * recipeTemplates[cuisine].length)];
  let name = template.base;

  for (const key in template) {
    if (key !== "base" && Array.isArray(template[key])) {
      const option = template[key][Math.floor(Math.random() * template[key].length)];
      name += ` ${option}`;
    } else if (key !== "base" && typeof template[key] === "string") {
      name += ` ${template[key]}`;
    }
  }

  return name;
}

function generateMacros(cuisine) {
  const template = macroTemplates[cuisine];
  return {
    calories: template.calories[Math.floor(Math.random() * template.calories.length)],
    protein: template.protein[Math.floor(Math.random() * template.protein.length)],
    carbs: template.carbs[Math.floor(Math.random() * template.carbs.length)],
    fat: template.fat[Math.floor(Math.random() * template.fat.length)],
  };
}

function determineDietaryTags(recipeName) {
  const lowerName = recipeName.toLowerCase();
  const dietaryTags = [];

  // Define meat/animal product keywords
  const meatKeywords = ["chicken", "beef", "pork", "lamb", "mutton", "fish", "seafood", "shrimp", "prawn", "salmon", "tuna", "crab"];
  const dairyKeywords = ["cheese", "paneer", "butter", "cream", "milk", "yogurt", "ghee", "ricotta", "mozzarella"];
  const eggKeywords = ["egg"];

  // Vegan indicator keywords
  const veganKeywords = ["tofu", "chickpea", "lentil", "dal", "bean", "vegetable", "salad", "falafel", "hummus"];

  // Check for meat - if found, recipe is neither vegan nor vegetarian
  const hasMeat = meatKeywords.some(keyword => lowerName.includes(keyword));

  // Check for dairy
  const hasDairy = dairyKeywords.some(keyword => lowerName.includes(keyword));

  // Check for eggs
  const hasEggs = eggKeywords.some(keyword => lowerName.includes(keyword));

  // Check for vegan indicators
  const hasVeganIndicators = veganKeywords.some(keyword => lowerName.includes(keyword));

  if (!hasMeat && !hasDairy && !hasEggs) {
    dietaryTags.push("vegan");
    dietaryTags.push("vegetarian");
  } else if (!hasMeat && !hasEggs) {
    // Has dairy but no meat/eggs
    dietaryTags.push("vegetarian");
  }

  // Add vegan-option if it has vegan indicators even if not fully vegan
  if (hasVeganIndicators && !hasMeat) {
    if (!dietaryTags.includes("vegan") && !dietaryTags.includes("vegetarian")) {
      dietaryTags.push("vegan-option");
    }
  }

  return dietaryTags;
}

function generateRecipes() {
  const recipes = [];
  let id = 1;

  const dietVariations = ["vegan", "vegetarian", "low_carb", "keto", "omnivore"];
  const recipeVariations = {
    vegan: ["Tofu", "Chickpea", "Lentil", "Bean", "Vegetable", "Mushroom"],
    vegetarian: ["Paneer", "Cheese", "Egg", "Dairy"],
    keto: ["Steak", "Salmon", "Broccoli", "Cauliflower", "Cheese", "Avocado"],
    omnivore: ["Chicken", "Beef", "Fish", "Pork", "Lamb"],
  };

  for (const cuisine of cuisines) {
    console.log(`Generating ${cuisine} recipes (1000 total)...`);

    // Generate 200 recipes per diet type (5 types × 200 = 1000)
    for (const diet of dietVariations) {
      for (let i = 0; i < 200; i++) {
        let name = generateRecipeName(cuisine);

        // Modify name to include diet-specific ingredient
        if (diet === "vegan" || diet === "vegetarian" || diet === "keto" || diet === "omnivore") {
          const variation = recipeVariations[diet][Math.floor(Math.random() * recipeVariations[diet].length)];
          // Replace main protein/ingredient with diet-specific one
          name = name.replace(/Chicken|Beef|Fish|Pork|Lamb|Paneer|Cheese|Tofu|Chickpea|Lentil|Vegetable/, variation);
        }

        const macros = generateMacros(cuisine);

        // Adjust macros based on diet type
        let adjustedMacros = { ...macros };
        if (diet === "keto" || diet === "low_carb") {
          adjustedMacros.carbs = Math.min(20, macros.carbs); // Keto: max 20g carbs
        }
        if (diet === "vegan") {
          adjustedMacros.protein = Math.max(18, macros.protein); // Vegan: ensure decent protein
        }

        const dietaryTags = determineDietaryTags(name);

        // Ensure the diet tag is always present
        if (diet === "vegan" && !dietaryTags.includes("vegan")) {
          dietaryTags.push("vegan");
        }
        if (diet === "vegetarian" && !dietaryTags.includes("vegetarian") && !dietaryTags.includes("vegan")) {
          dietaryTags.push("vegetarian");
        }

        const recipe = {
          id: `${cuisine.toLowerCase().slice(0, 3)}_${String(id).padStart(4, "0")}`,
          name: name.trim(),
          cuisine,
          macros: adjustedMacros,
          ingredients: [
            { name: "Main Ingredient", quantity: 200, unit: "g", alternates: [{ name: "Alternative", quantity: 200, unit: "g" }] },
            { name: "Seasoning", quantity: 1, unit: "tbsp", alternates: [{ name: "Alt Seasoning", quantity: 0.5, unit: "tsp" }] },
          ],
          instructions: `Cook ${name} and serve hot. Total time: ${20 + Math.floor(Math.random() * 40)} minutes`,
          time: 20 + Math.floor(Math.random() * 40),
          difficulty: ["Easy", "Medium", "Hard"][Math.floor(Math.random() * 3)],
          tags: [cuisine.toLowerCase(), ...tags[cuisine].slice(0, 2), ...dietaryTags],
        };

        recipes.push(recipe);
        id++;
      }
    }
  }

  return recipes;
}

console.log("Generating 6000 recipes (1000 per cuisine)...");
const recipes = generateRecipes();

const output = {
  recipes,
  metadata: {
    total: recipes.length,
    byCuisine: cuisines.map((c) => ({
      cuisine: c,
      count: recipes.filter((r) => r.cuisine === c).length,
    })),
    generated: new Date().toISOString(),
  },
};

fs.writeFileSync("recipes-expanded.json", JSON.stringify(output, null, 2));
console.log(`✅ Generated ${recipes.length} recipes to recipes-expanded.json`);
