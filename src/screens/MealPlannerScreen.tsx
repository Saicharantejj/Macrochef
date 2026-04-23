import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";
import { getRecipesByCuisine } from "../lib/database";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";

export default function MealPlannerScreen() {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [userPreferences, setUserPreferences] = useState<any>(null);
  const [scaleAnim] = useState(new Animated.Value(0.95));

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();

    // Load user preferences on mount
    loadUserPreferences();
  }, []);

  const loadUserPreferences = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        console.log("No session found");
        return;
      }

      const { data: profile, error } = await supabase
        .from("user_profiles")
        .select("preferred_cuisines, fitness_goal, diet_type")
        .eq("id", session.user.id)
        .single();

      if (error) {
        console.error("Error fetching profile:", error);
        return;
      }

      if (profile) {
        console.log("✅ Loaded preferences:", profile);
        setUserPreferences(profile);
      }
    } catch (error) {
      console.error("Error loading preferences:", error);
    }
  };

  const generatePlan = async () => {
    setLoading(true);
    try {
      const cuisines = userPreferences?.preferred_cuisines;
      console.log("🍽️ Generating plan with cuisines:", cuisines);
      console.log("🎯 Fitness goal:", userPreferences?.fitness_goal);
      console.log("🥗 Diet type:", userPreferences?.diet_type);

      // Fetch recipes from local database
      const recipes = await getRecipesByCuisine(cuisines);
      console.log(`📚 Found ${recipes.length} recipes for cuisines:`, cuisines);

      if (recipes && recipes.length > 0) {
        // Filter and score recipes based on user's preferences
        const filtered = recipes.filter((recipe: any) => {
          const tags = recipe.tags ? JSON.parse(recipe.tags) : [];
          const recipeName = recipe.name.toLowerCase();

          // Strict dietary filtering
          if (userPreferences?.diet_type === "vegan") {
            // Only show vegan recipes - check tags first, then name for exclusions
            const hasVeganTag = tags.includes("vegan");
            const hasNonVeganKeywords = recipeName.includes("chicken") || recipeName.includes("meat") ||
                            recipeName.includes("fish") || recipeName.includes("beef") ||
                            recipeName.includes("pork") || recipeName.includes("lamb") ||
                            recipeName.includes("shrimp") || recipeName.includes("seafood") ||
                            recipeName.includes("cheese") || recipeName.includes("butter") ||
                            recipeName.includes("cream") || recipeName.includes("paneer") ||
                            recipeName.includes("milk") || recipeName.includes("yogurt") ||
                            recipeName.includes("egg") || recipeName.includes("salmon") ||
                            recipeName.includes("tuna") || recipeName.includes("crab");
            const isVegan = hasVeganTag || (!hasNonVeganKeywords);
            if (!isVegan) return false;
          }

          if (userPreferences?.diet_type === "vegetarian") {
            // Only show vegetarian recipes (no meat/fish but dairy ok)
            const isVegetarian = tags.includes("vegetarian") || !recipeName.includes("meat") &&
                                !recipeName.includes("chicken") && !recipeName.includes("fish") &&
                                !recipeName.includes("beef") && !recipeName.includes("pork") &&
                                !recipeName.includes("lamb") && !recipeName.includes("shrimp") &&
                                !recipeName.includes("seafood");
            if (!isVegetarian) return false;
          }

          if (userPreferences?.diet_type === "keto") {
            // Only show low-carb recipes
            if (recipe.carbs > 20) return false;
          }

          if (userPreferences?.diet_type === "low_carb") {
            // Only show low-carb recipes (up to 30g carbs)
            if (recipe.carbs > 30) return false;
          }

          return true;
        });

        const scored = filtered.map((recipe: any) => {
          let score = 70;
          const tags = recipe.tags ? JSON.parse(recipe.tags) : [];

          // Boost score based on fitness goal
          if (userPreferences?.fitness_goal === "gain_muscle" && recipe.protein > 25) {
            score += 15;
          }
          if (userPreferences?.fitness_goal === "lose_weight" && recipe.calories < 350) {
            score += 15;
          }
          if (userPreferences?.fitness_goal === "maintain" && recipe.calories > 300 && recipe.calories < 450) {
            score += 10;
          }

          // Dietary bonus points
          if (userPreferences?.diet_type === "vegan" && tags.includes("vegan")) {
            score += 10;
          }
          if (userPreferences?.diet_type === "vegetarian" && tags.includes("vegetarian")) {
            score += 10;
          }
          if (userPreferences?.diet_type === "keto" && recipe.carbs < 15) {
            score += 10;
          }
          if (userPreferences?.diet_type === "low_carb" && recipe.carbs < 25) {
            score += 10;
          }

          return {
            id: recipe.id,
            name: recipe.name,
            emoji: getEmojiForCuisine(recipe.cuisine),
            calories: recipe.calories,
            protein: recipe.protein,
            carbs: recipe.carbs,
            fat: recipe.fat,
            score: Math.min(100, score),
            difficulty: recipe.difficulty,
            time: recipe.time,
          };
        });

        // Sort by score and take top 30
        const topRecipes = scored.sort((a, b) => b.score - a.score).slice(0, 30);
        setRecommendations(topRecipes);
        console.log(`✅ Filtered to ${filtered.length} recipes, showing top ${topRecipes.length}`);
      }
    } catch (error) {
      console.error("Error generating meal plan:", error);
    } finally {
      setLoading(false);
    }
  };

  const getEmojiForCuisine = (cuisine: string) => {
    const emojiMap: Record<string, string> = {
      Indian: "🇮🇳",
      Italian: "🇮🇹",
      Asian: "🥢",
      Mexican: "🌮",
      Mediterranean: "🫒",
      American: "🍔",
    };
    return emojiMap[cuisine] || "🍽️";
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Animated.View style={[styles.header, { transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.iconCircle}>
          <Ionicons name="sparkles" size={48} color={SAGE_GREEN} />
        </View>
        <Text style={styles.headerTitle}>Meal Planner</Text>
        <Text style={styles.headerSubtitle}>AI-powered recommendations</Text>
      </Animated.View>

      <Animated.View style={[styles.generateSection, { transform: [{ scale: scaleAnim }] }]}>
        <TouchableOpacity
          style={[styles.generateButton, loading && styles.generateButtonLoading]}
          onPress={generatePlan}
          disabled={loading}
        >
          {loading ? (
            <>
              <ActivityIndicator color="#FFF" size="small" />
              <Text style={styles.generateButtonText}>Generating...</Text>
            </>
          ) : (
            <>
              <Ionicons name="sparkles" size={20} color="#FFF" />
              <Text style={styles.generateButtonText}>Generate Today's Plan</Text>
            </>
          )}
        </TouchableOpacity>
        <Text style={styles.generateSubtext}>
          {userPreferences?.preferred_cuisines?.length > 0
            ? `Based on your preference for ${userPreferences.preferred_cuisines.join(", ")}`
            : "Based on your fitness goal and diet preferences"}
        </Text>
      </Animated.View>

      {recommendations.length > 0 && (
        <Animated.View style={[styles.recommendationsSection, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.sectionTitle}>Recommended for You</Text>
          {recommendations.map((recipe) => (
            <View key={recipe.id} style={styles.recipeCard}>
              <View style={styles.recipeHeader}>
                <View style={styles.recipeTitleRow}>
                  <Text style={styles.recipeEmoji}>{recipe.emoji}</Text>
                  <View style={styles.recipeTitleContent}>
                    <Text style={styles.recipeName}>{recipe.name}</Text>
                    <Text style={styles.recipeCalories}>{recipe.calories} kcal • {recipe.time} min</Text>
                  </View>
                </View>
                <View style={styles.scoreBox}>
                  <Text style={styles.scoreText}>{recipe.score}%</Text>
                  <Text style={styles.scoreLabel}>Match</Text>
                </View>
              </View>

              <View style={styles.macroRow}>
                <View style={styles.macroItem}>
                  <Text style={styles.macroLabel}>Protein</Text>
                  <Text style={styles.macroValue}>{recipe.protein}g</Text>
                </View>
                <View style={styles.macroDivider} />
                <View style={styles.macroItem}>
                  <Text style={styles.macroLabel}>Carbs</Text>
                  <Text style={styles.macroValue}>{recipe.carbs}g</Text>
                </View>
                <View style={styles.macroDivider} />
                <View style={styles.macroItem}>
                  <Text style={styles.macroLabel}>Fat</Text>
                  <Text style={styles.macroValue}>{recipe.fat}g</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.addButton}>
                <Ionicons name="add-circle" size={18} color={SAGE_GREEN} />
                <Text style={styles.addButtonText}>Add to Plan</Text>
              </TouchableOpacity>
            </View>
          ))}
        </Animated.View>
      )}

      {recommendations.length === 0 && !loading && (
        <Animated.View style={[styles.emptyState, { transform: [{ scale: scaleAnim }] }]}>
          <Ionicons name="restaurant" size={64} color={MUTED_TEXT} />
          <Text style={styles.emptyTitle}>No Plan Generated Yet</Text>
          <Text style={styles.emptyText}>
            Tap "Generate Today's Plan" to get personalized meal recommendations
          </Text>
        </Animated.View>
      )}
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
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: LIGHT_TEXT,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: MUTED_TEXT,
  },
  generateSection: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  generateButton: {
    backgroundColor: SAGE_GREEN,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    shadowColor: SAGE_GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  generateButtonLoading: {
    opacity: 0.8,
  },
  generateButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
  generateSubtext: {
    fontSize: 12,
    color: MUTED_TEXT,
    marginTop: 12,
    textAlign: "center",
  },
  recommendationsSection: {
    paddingHorizontal: 24,
    marginBottom: 48,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: LIGHT_TEXT,
    marginBottom: 16,
  },
  recipeCard: {
    backgroundColor: CHARCOAL,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  recipeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  recipeTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  recipeEmoji: {
    fontSize: 32,
  },
  recipeTitleContent: {
    flex: 1,
  },
  recipeName: {
    fontSize: 15,
    fontWeight: "700",
    color: LIGHT_TEXT,
  },
  recipeCalories: {
    fontSize: 12,
    color: MUTED_TEXT,
    marginTop: 2,
  },
  scoreBox: {
    backgroundColor: SAGE_GREEN + "15",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: SAGE_GREEN + "30",
  },
  scoreText: {
    fontSize: 14,
    fontWeight: "700",
    color: SAGE_GREEN,
  },
  scoreLabel: {
    fontSize: 9,
    color: SAGE_GREEN,
    marginTop: 2,
  },
  macroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    marginVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#2A3142",
  },
  macroItem: {
    flex: 1,
    alignItems: "center",
  },
  macroDivider: {
    width: 1,
    height: 24,
    backgroundColor: "#2A3142",
    marginHorizontal: 8,
  },
  macroLabel: {
    fontSize: 11,
    color: MUTED_TEXT,
    marginBottom: 2,
  },
  macroValue: {
    fontSize: 14,
    fontWeight: "700",
    color: LIGHT_TEXT,
  },
  addButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: SAGE_GREEN + "10",
  },
  addButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: SAGE_GREEN,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: LIGHT_TEXT,
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: MUTED_TEXT,
    marginTop: 8,
    textAlign: "center",
    lineHeight: 20,
  },
});
