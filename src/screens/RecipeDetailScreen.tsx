import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";
import type { Recipe, RecipeIngredient } from "../types/domain";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";

type RecipeDetailScreenProps = {
  route: { params: { recipeId: string } };
  navigation: any;
};

export default function RecipeDetailScreen({
  route,
  navigation,
}: RecipeDetailScreenProps) {
  const { recipeId } = route.params;
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecipeDetails();
  }, []);

  const loadRecipeDetails = async () => {
    try {
      // Load recipe
      const { data: recipeData } = await supabase
        .from("recipes")
        .select("*")
        .eq("id", recipeId)
        .single();

      if (recipeData) setRecipe(recipeData);

      // Load ingredients
      const { data: ingredientData } = await supabase
        .from("recipe_ingredients")
        .select("*")
        .eq("recipe_id", recipeId);

      if (ingredientData) setIngredients(ingredientData);
    } catch (error) {
      console.error("Error loading recipe:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToRotation = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session || !recipe) return;

      const { error } = await supabase.from("user_rotation").upsert({
        user_id: session.user.id,
        recipe_id: recipe.id,
      });

      if (error) throw error;
      Alert.alert("Success", "Recipe added to rotation!");
    } catch (error) {
      Alert.alert("Error", "Failed to add recipe");
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={SAGE_GREEN} />
      </View>
    );
  }

  if (!recipe) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Recipe not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={24} color={LIGHT_TEXT} />
        </TouchableOpacity>
        <Text style={styles.title}>{recipe.name}</Text>
      </View>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.description}>{recipe.description}</Text>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Ionicons name="flame" size={24} color={SAGE_GREEN} />
          <Text style={styles.statValue}>{recipe.calories}</Text>
          <Text style={styles.statLabel}>Calories</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="nutrition" size={24} color={SAGE_GREEN} />
          <Text style={styles.statValue}>{recipe.protein}g</Text>
          <Text style={styles.statLabel}>Protein</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="timer" size={24} color={SAGE_GREEN} />
          <Text style={styles.statValue}>{recipe.cook_time_minutes}</Text>
          <Text style={styles.statLabel}>Minutes</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="swap-vertical" size={24} color={SAGE_GREEN} />
          <Text style={styles.statValue}>{recipe.difficulty}</Text>
          <Text style={styles.statLabel}>Level</Text>
        </View>
      </View>

      {/* Macros */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Macros per serving</Text>
        <View style={styles.macroRow}>
          <Text style={styles.macroLabel}>Protein</Text>
          <Text style={styles.macroValue}>{recipe.protein}g</Text>
        </View>
        <View style={styles.macroRow}>
          <Text style={styles.macroLabel}>Carbs</Text>
          <Text style={styles.macroValue}>{recipe.carbs}g</Text>
        </View>
        <View style={styles.macroRow}>
          <Text style={styles.macroLabel}>Fat</Text>
          <Text style={styles.macroValue}>{recipe.fat}g</Text>
        </View>
      </View>

      {/* Ingredients */}
      {ingredients.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ingredients</Text>
          {ingredients.map((ing) => (
            <View key={ing.id} style={styles.ingredientRow}>
              <Text style={styles.ingredientName}>{ing.ingredient_name}</Text>
              <Text style={styles.ingredientAmount}>
                {ing.amount} {ing.unit}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Tags */}
      {recipe.tags && recipe.tags.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tags</Text>
          <View style={styles.tagsContainer}>
            {recipe.tags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag.replace(/_/g, " ")}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Add to Rotation Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={handleAddToRotation}
      >
        <Ionicons name="add-circle" size={20} color="#FFF" />
        <Text style={styles.addButtonText}>Add to Rotation</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DEEP_NAVY,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: DEEP_NAVY,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: CHARCOAL,
    borderBottomWidth: 1,
    borderBottomColor: "#2A3142",
  },
  backButton: {
    marginRight: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: LIGHT_TEXT,
    flex: 1,
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#2A3142",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: LIGHT_TEXT,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: MUTED_TEXT,
    lineHeight: 20,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: CHARCOAL,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "700",
    color: SAGE_GREEN,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 11,
    color: MUTED_TEXT,
    marginTop: 4,
  },
  macroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2A3142",
  },
  macroLabel: {
    fontSize: 14,
    color: MUTED_TEXT,
  },
  macroValue: {
    fontSize: 14,
    fontWeight: "600",
    color: SAGE_GREEN,
  },
  ingredientRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#2A3142",
  },
  ingredientName: {
    fontSize: 14,
    color: LIGHT_TEXT,
  },
  ingredientAmount: {
    fontSize: 14,
    color: MUTED_TEXT,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    backgroundColor: SAGE_GREEN,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    fontSize: 12,
    color: "#FFF",
    fontWeight: "500",
  },
  addButton: {
    backgroundColor: SAGE_GREEN,
    marginHorizontal: 16,
    marginVertical: 16,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  errorText: {
    color: MUTED_TEXT,
    fontSize: 16,
  },
});
