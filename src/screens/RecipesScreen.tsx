import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";
import type { Recipe } from "../types/domain";
import { filterRecipeByDietType } from "../utils/dietFiltering";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";

type RecipesScreenProps = {
  navigation: any;
};

export default function RecipesScreen({ navigation }: RecipesScreenProps) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMealType, setSelectedMealType] = useState("all");
  const [userDietType, setUserDietType] = useState<string | null>(null);

  useEffect(() => {
    loadUserPreferences();
  }, []);

  const loadUserPreferences = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: profile } = await supabase
          .from("user_profiles")
          .select("diet_type")
          .eq("id", session.user.id)
          .single();

        if (profile) {
          setUserDietType(profile.diet_type);
        }
      }
    } catch (error) {
      console.error("Error loading user preferences:", error);
    }

    loadRecipes();
  };

  const loadRecipes = async () => {
    try {
      const { data, error } = await supabase
        .from("recipes")
        .select("*")
        .limit(50);

      if (!error && data) {
        setRecipes(data);
      }
    } catch (error) {
      console.error("Error loading recipes:", error);
    } finally {
      setLoading(false);
    }
  };

  // Filter by meal type AND diet type using utility function
  const filteredRecipes = recipes.filter((recipe: any) => {
    // First filter by meal type
    const mealTypeMatch =
      selectedMealType === "all" || recipe.meal_type === selectedMealType;

    if (!mealTypeMatch) return false;

    // Then apply diet type filtering using utility function
    return filterRecipeByDietType(recipe, userDietType);
  });

  const mealTypes = ["all", "breakfast", "lunch", "dinner", "snack"];

  const renderRecipeCard = ({ item }: { item: Recipe }) => (
    <TouchableOpacity
      style={styles.recipeCard}
      activeOpacity={0.7}
      onPress={() =>
        navigation.navigate("RecipeDetail", { recipeId: item.id })
      }
    >
      <View style={styles.cardTop}>
        <View style={styles.mealTypeTag}>
          <Text style={styles.mealTypeText}>
            {item.meal_type?.toUpperCase() || "RECIPE"}
          </Text>
        </View>
        <Text style={styles.cookTime}>⏱ {item.cook_time_minutes} min</Text>
      </View>
      <Text style={styles.recipeName}>{item.name}</Text>
      <Text style={styles.description} numberOfLines={2}>
        {item.description || "No description"}
      </Text>
      <View style={styles.macroRow}>
        <Text style={styles.macroText}>
          {item.calories || 0} cal • {item.protein || 0}g P
        </Text>
      </View>
      <View style={styles.difficulty}>
        <Text style={styles.difficultyText}>
          👨‍🍳 {item.difficulty || "Medium"}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={SAGE_GREEN} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {mealTypes.map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.filterPill,
              selectedMealType === type && styles.filterPillActive,
            ]}
            onPress={() => setSelectedMealType(type)}
          >
            <Text
              style={[
                styles.filterPillText,
                selectedMealType === type && styles.filterPillTextActive,
              ]}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Recipes List */}
      {filteredRecipes.length > 0 ? (
        <FlatList
          data={filteredRecipes}
          renderItem={renderRecipeCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="restaurant" size={48} color={MUTED_TEXT} />
          <Text style={styles.emptyText}>No recipes found</Text>
        </View>
      )}
    </View>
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
  filterScroll: {
    backgroundColor: DEEP_NAVY,
  },
  filterContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: CHARCOAL,
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  filterPillActive: {
    backgroundColor: SAGE_GREEN,
    borderColor: SAGE_GREEN,
  },
  filterPillText: {
    fontSize: 14,
    fontWeight: "500",
    color: MUTED_TEXT,
  },
  filterPillTextActive: {
    color: "#FFF",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  recipeCard: {
    backgroundColor: CHARCOAL,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  mealTypeTag: {
    backgroundColor: SAGE_GREEN,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  mealTypeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFF",
  },
  cookTime: {
    fontSize: 12,
    color: MUTED_TEXT,
  },
  recipeName: {
    fontSize: 16,
    fontWeight: "700",
    color: LIGHT_TEXT,
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    color: MUTED_TEXT,
    marginBottom: 12,
    lineHeight: 18,
  },
  macroRow: {
    marginBottom: 8,
  },
  macroText: {
    fontSize: 12,
    color: SAGE_GREEN,
    fontWeight: "500",
  },
  difficulty: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#2A3142",
  },
  difficultyText: {
    fontSize: 12,
    color: MUTED_TEXT,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: MUTED_TEXT,
    marginTop: 8,
  },
});
