// ULTIMATE RECIPE GENERATOR - 32,000+ recipes with perfect distribution
const fs = require("fs");

const cuisines = ["Indian", "Italian", "Asian", "Mexican", "Mediterranean", "American"];
const dietTypes = ["vegan", "vegetarian", "keto", "low_carb", "omnivore"];

// Massive recipe name templates
const templates = {
  Indian: [
    "Tandoori", "Curry", "Dal", "Biryani", "Sabzi", "Samosa", "Dosa", "Idli",
    "Roti", "Naan", "Paratha", "Chapati", "Upma", "Khichdi", "Chaat", "Pakora",
    "Sambar", "Rasam", "Pulao", "Kebab", "Raita", "Chutney", "Dahl Makhani",
    "Paneer Tikka", "Aloo Gobi", "Bhindi Fry", "Chole", "Rajma", "Methi"
  ],
  Italian: [
    "Pasta", "Risotto", "Pizza", "Polenta", "Bruschetta", "Tiramisu", "Gnocchi",
    "Lasagna", "Ravioli", "Penne", "Spaghetti", "Fettuccine", "Carbonara",
    "Bolognese", "Arrabbiata", "Cacio e Pepe", "Osso Buco", "Minestrone",
    "Ribollita", "Pappardelle", "Linguine", "Fusilli", "Cannelloni"
  ],
  Asian: [
    "Pad Thai", "Stir Fry", "Ramen", "Sushi", "Curry", "Pho", "Spring Rolls",
    "Baozi", "Dumpling", "Noodle", "Rice Bowl", "Tempura", "Teriyaki", "Sambal",
    "Satay", "Laksa", "Biryani", "Fried Rice", "Pad See Ew", "Tom Yum", "Som Tam",
    "Miso Soup", "Udon", "Gyoza", "Tonkatsu"
  ],
  Mexican: [
    "Burrito", "Taco", "Enchilada", "Quesadilla", "Ceviche", "Salsa", "Guacamole",
    "Tamale", "Chiles Rellenos", "Pozole", "Mole", "Churro", "Fajita",
    "Chimichanga", "Tostada", "Nachos", "Arroz", "Beans", "Torta", "Sopes",
    "Chilaquiles", "Cochinita Pibil", "Al Pastor"
  ],
  Mediterranean: [
    "Salad", "Kebab", "Falafel", "Moussaka", "Mezze", "Souvlaki", "Tzatziki",
    "Hummus", "Baba Ghanoush", "Dolma", "Tarama", "Saganaki", "Shakshuka",
    "Tabbouleh", "Fattoush", "Spanakopita", "Gyro", "Pita", "Baklava", "Halva",
    "Skewers", "Seafood Salade", "Tomato Orzo"
  ],
  American: [
    "Burger", "Steak", "BBQ", "Chili", "Wings", "Ribs", "Sandwich", "Hot Dog",
    "Meatloaf", "Fried Chicken", "Pulled Pork", "Brisket", "Grilled Fish",
    "Corn Bread", "Coleslaw", "Mac and Cheese", "Grilled Cheese", "Pot Roast",
    "Meatballs", "Bacon", "Grilled Vegetables", "Seafood Pasta"
  ]
};

const proteins = {
  vegan: [
    "Tofu", "Chickpea", "Lentil", "Bean", "Vegetable", "Mushroom", "Seitan",
    "Tempeh", "Nuts", "Seeds", "Quinoa", "Black Bean", "Pinto Bean", "Kidney Bean"
  ],
  vegetarian: [
    "Paneer", "Cheese", "Egg", "Yogurt", "Milk", "Cream", "Ricotta", "Mozzarella",
    "Cheddar", "Feta", "Halloumi", "Cottage Cheese"
  ],
  keto: [
    "Steak", "Salmon", "Chicken Thigh", "Pork Belly", "Beef", "Duck", "Lamb",
    "Cod", "Halibut", "Mackerel", "Sardines", "Anchovies", "Shrimp", "Crab"
  ],
  low_carb: [
    "Grilled Chicken", "Salmon", "Steak", "Turkey", "Shrimp", "Broccoli",
    "Cauliflower", "Zucchini", "Asparagus", "Green Beans", "Spinach", "Kale"
  ],
  omnivore: [
    "Chicken", "Beef", "Fish", "Pork", "Shrimp", "Lamb", "Turkey", "Crab",
    "Lobster", "Scallops", "Mussels", "Clams", "Bacon", "Sausage"
  ]
};

const sides = [
  "with Rice", "with Bread", "with Vegetables", "with Sauce", "with Salad",
  "with Noodles", "with Potatoes", "with Grains", "with Roasted Veggies",
  "with Fresh Herbs", "with Lemon", "with Garlic"
];

function generateRecipeName(cuisine, diet) {
  const template = templates[cuisine][Math.floor(Math.random() * templates[cuisine].length)];
  const protein = proteins[diet][Math.floor(Math.random() * proteins[diet].length)];
  const side = sides[Math.floor(Math.random() * sides.length)];
  return `${template} ${protein} ${side}`;
}

function generateMacrosForDiet(diet) {
  let macros = {};

  if (diet === "vegan") {
    macros = {
      calories: 200 + Math.random() * 250,
      protein: 12 + Math.random() * 25,
      carbs: 30 + Math.random() * 40,
      fat: 5 + Math.random() * 15
    };
  } else if (diet === "vegetarian") {
    macros = {
      calories: 220 + Math.random() * 280,
      protein: 14 + Math.random() * 28,
      carbs: 25 + Math.random() * 45,
      fat: 7 + Math.random() * 18
    };
  } else if (diet === "keto") {
    macros = {
      calories: 300 + Math.random() * 250,
      protein: 25 + Math.random() * 28,
      carbs: 2 + Math.random() * 18, // 2-20g carbs for STRICT keto
      fat: 15 + Math.random() * 18
    };
  } else if (diet === "low_carb") {
    macros = {
      calories: 250 + Math.random() * 250,
      protein: 20 + Math.random() * 25,
      carbs: 12 + Math.random() * 18, // 12-30g carbs
      fat: 10 + Math.random() * 18
    };
  } else { // omnivore
    macros = {
      calories: 280 + Math.random() * 280,
      protein: 18 + Math.random() * 28,
      carbs: 30 + Math.random() * 50,
      fat: 8 + Math.random() * 20
    };
  }

  return {
    calories: Math.round(macros.calories),
    protein: Math.round(macros.protein * 10) / 10,
    carbs: Math.round(macros.carbs * 10) / 10,
    fat: Math.round(macros.fat * 10) / 10
  };
}

function generateRecipes() {
  const recipes = [];
  let id = 1;

  for (const cuisine of cuisines) {
    console.log(`\n🔥 Generating ${cuisine} recipes...`);

    // Generate 2000 recipes per diet type per cuisine (6 cuisines × 5 diets × 2000 = 60,000 variants)
    // But we'll do 1000 per combo = 30,000 total
    for (const diet of dietTypes) {
      const perDietPerCuisine = 1000; // 1000 recipes per cuisine-diet combo

      for (let i = 0; i < perDietPerCuisine; i++) {
        const name = generateRecipeName(cuisine, diet);
        const macros = generateMacrosForDiet(diet);

        const recipe = {
          id: `${cuisine.toLowerCase().slice(0, 3)}_${diet.slice(0, 3)}_${String(id).padStart(6, "0")}`,
          name: name.trim(),
          cuisine,
          macros,
          ingredients: [
            {
              name: "Main Ingredient",
              quantity: 200 + Math.floor(Math.random() * 100),
              unit: "g",
              alternates: [
                {
                  name: "Alternative",
                  quantity: 200 + Math.floor(Math.random() * 100),
                  unit: "g"
                }
              ]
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
          tags: [
            cuisine.toLowerCase(),
            diet,
            diet === "vegan" ? "plant-based" : diet === "vegetarian" ? "no-meat" : "protein-rich"
          ]
        };

        recipes.push(recipe);
        id++;
      }

      console.log(`  ✅ ${diet}: 1000 recipes`);
    }
  }

  return recipes;
}

console.log("🚀🚀🚀 ULTIMATE RECIPE GENERATOR 🚀🚀🚀");
console.log("=" + "=".repeat(78));
console.log(`Generating ${6 * 5 * 1000} recipes...`);
console.log(`${6} cuisines × ${5} diet types × 1000 recipes per combo`);
console.log("=" + "=".repeat(78));

const recipes = generateRecipes();

const output = {
  recipes,
  metadata: {
    total: recipes.length,
    cuisines: cuisines.length,
    dietTypes: dietTypes.length,
    recipesPerCombo: recipes.length / (cuisines.length * dietTypes.length),
    distribution: {
      byDiet: dietTypes.reduce((acc, diet) => {
        acc[diet] = recipes.filter(r => r.tags.includes(diet)).length;
        return acc;
      }, {}),
      byCuisine: cuisines.reduce((acc, cuisine) => {
        acc[cuisine] = recipes.filter(r => r.cuisine === cuisine).length;
        return acc;
      }, {})
    },
    generated: new Date().toISOString()
  }
};

fs.writeFileSync("recipes-ultimate.json", JSON.stringify(output, null, 2));
console.log(`\n✅✅✅ DONE! Generated ${recipes.length} recipes to recipes-ultimate.json`);
console.log(`📊 ${recipes.length / cuisines.length} recipes per cuisine`);
console.log(`📊 ${recipes.length / dietTypes.length} recipes per diet type`);
console.log(`📊 ${recipes.length / (cuisines.length * dietTypes.length)} recipes per cuisine-diet combo`);
