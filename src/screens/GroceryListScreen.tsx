import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";

type GroceryListScreenProps = {
  selectedRecipes: any[];
  onContinue: () => void;
};

export default function GroceryListScreen({
  selectedRecipes,
  onContinue,
}: GroceryListScreenProps) {
  const [groceryItems, setGroceryItems] = useState<any[]>([]);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    generateGroceryList();
  }, [selectedRecipes]);

  const generateGroceryList = () => {
    // Generate grocery list from selected recipes
    const items: { [key: string]: number } = {};

    // Common ingredients by cuisine type
    const ingredientsByKeyword: { [key: string]: string[] } = {
      // Proteins
      chicken: ["Chicken Breast (500g)"],
      fish: ["Fresh Fish Fillet (400g)"],
      beef: ["Ground Beef (500g)"],
      lamb: ["Lamb Chops (600g)"],
      tofu: ["Firm Tofu (400g)"],
      shrimp: ["Shrimp (300g)"],

      // Grains/Carbs
      rice: ["Basmati Rice (2 cups)"],
      wheat: ["Whole Wheat Bread (1 loaf)"],
      noodle: ["Rice Noodles (200g)"],
      pasta: ["Pasta (500g)"],
      bread: ["Whole Grain Bread (1 loaf)"],

      // Vegetables
      tomato: ["Fresh Tomatoes (500g)"],
      onion: ["Yellow Onions (3)"],
      garlic: ["Garlic Cloves (6)"],
      broccoli: ["Broccoli (1 head)"],
      spinach: ["Fresh Spinach (200g)"],
      carrot: ["Carrots (500g)"],
      bell: ["Bell Peppers (3)"],

      // Dairy/Oils
      olive: ["Olive Oil (500ml)"],
      butter: ["Unsalted Butter (200g)"],
      milk: ["Whole Milk (1L)"],
      cheese: ["Cheddar Cheese (200g)"],
      yogurt: ["Greek Yogurt (500g)"],

      // Seasonings
      salt: ["Sea Salt (500g)"],
      pepper: ["Black Pepper (50g)"],
      curry: ["Curry Powder (50g)"],
      chili: ["Red Chili Powder (50g)"],
      ginger: ["Fresh Ginger (100g)"],
      cumin: ["Cumin Seeds (50g)"],
    };

    selectedRecipes.forEach((recipe) => {
      const recipeName = recipe.name.toLowerCase();
      const foundIngredients = new Set<string>();

      // Find ingredients based on recipe name keywords
      Object.entries(ingredientsByKeyword).forEach(([keyword, ingredients]) => {
        if (recipeName.includes(keyword)) {
          ingredients.forEach((ing) => {
            if (!foundIngredients.has(ing)) {
              foundIngredients.add(ing);
              items[ing] = (items[ing] || 0) + 1;
            }
          });
        }
      });

      // If no specific ingredients found, add generic ones based on macros
      if (foundIngredients.size === 0) {
        // Add protein source
        if (recipe.protein > 20) {
          const proteins = ["Chicken Breast (500g)", "Fish Fillet (400g)", "Tofu (400g)"];
          const protein = proteins[Math.floor(Math.random() * proteins.length)];
          items[protein] = (items[protein] || 0) + 1;
        }

        // Add carbs/grains
        if (recipe.carbs > 30) {
          const carbs = ["Brown Rice (2 cups)", "Whole Wheat Pasta (500g)", "Bread (1 loaf)"];
          const carb = carbs[Math.floor(Math.random() * carbs.length)];
          items[carb] = (items[carb] || 0) + 1;
        }

        // Add vegetables
        const veggies = ["Fresh Spinach (200g)", "Broccoli (1 head)", "Carrots (500g)", "Tomatoes (500g)"];
        const veggie = veggies[Math.floor(Math.random() * veggies.length)];
        items[veggie] = (items[veggie] || 0) + 1;

        // Add oil/seasoning
        items["Olive Oil (500ml)"] = (items["Olive Oil (500ml)"] || 0) + 1;
        items["Sea Salt (500g)"] = (items["Sea Salt (500g)"] || 0) + 1;
      }
    });

    const groceryArray = Object.entries(items).map(([name, quantity]) => ({
      id: name,
      name,
      quantity,
    }));

    setGroceryItems(groceryArray);
  };

  const toggleItem = (itemId: string) => {
    const newChecked = new Set(checkedItems);
    if (newChecked.has(itemId)) {
      newChecked.delete(itemId);
    } else {
      newChecked.add(itemId);
    }
    setCheckedItems(newChecked);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <Ionicons name="cart" size={48} color={SAGE_GREEN} />
        </View>
        <Text style={styles.title}>Your Shopping List</Text>
        <Text style={styles.subtitle}>
          {selectedRecipes.length} recipes • {groceryItems.length} items
        </Text>
      </View>

      <View style={styles.itemsContainer}>
        {groceryItems.length > 0 ? (
          groceryItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.groceryItem,
                checkedItems.has(item.id) && styles.groceryItemChecked,
              ]}
              onPress={() => toggleItem(item.id)}
            >
              <View style={styles.checkBox}>
                {checkedItems.has(item.id) && (
                  <Ionicons name="checkmark" size={16} color={SAGE_GREEN} />
                )}
              </View>
              <View style={styles.itemContent}>
                <Text
                  style={[
                    styles.itemName,
                    checkedItems.has(item.id) && styles.itemNameChecked,
                  ]}
                >
                  {item.name}
                </Text>
                <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="alert" size={48} color={MUTED_TEXT} />
            <Text style={styles.emptyText}>No items to shop for</Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.buttonPrimary]}
          onPress={onContinue}
        >
          <Text style={styles.buttonText}>Continue to Tutorial</Text>
          <Ionicons name="chevron-forward" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DEEP_NAVY,
  },
  header: {
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: SAGE_GREEN + "15",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 2,
    borderColor: SAGE_GREEN + "30",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: LIGHT_TEXT,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: MUTED_TEXT,
  },
  itemsContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  groceryItem: {
    backgroundColor: CHARCOAL,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  groceryItemChecked: {
    backgroundColor: SAGE_GREEN + "10",
    borderColor: SAGE_GREEN,
  },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: SAGE_GREEN,
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: "600",
    color: LIGHT_TEXT,
    marginBottom: 2,
  },
  itemNameChecked: {
    color: MUTED_TEXT,
    textDecorationLine: "line-through",
  },
  itemQuantity: {
    fontSize: 12,
    color: MUTED_TEXT,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: MUTED_TEXT,
    marginTop: 12,
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    paddingBottom: 40,
  },
  buttonPrimary: {
    backgroundColor: SAGE_GREEN,
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    shadowColor: SAGE_GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
