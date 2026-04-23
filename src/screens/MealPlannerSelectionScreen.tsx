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
import { filterRecipeByDietType, getRecipeScoreForDietType } from "../utils/dietFiltering";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";

type MealPlannerSelectionScreenProps = {
  onComplete: (selectedRecipes: any[]) => void;
};

export default function MealPlannerSelectionScreen({
  onComplete,
}: MealPlannerSelectionScreenProps) {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [selectedRecipes, setSelectedRecipes] = useState<Set<string>>(
    new Set()
  );
  const [loading, setLoading] = useState(false);
  const [userPreferences, setUserPreferences] = useState<any>(null);
  const [scaleAnim] = useState(new Animated.Value(0.95));

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();

    loadUserPreferences();
  }, []);

  const loadUserPreferences = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const { data: profile } = await supabase
        .from("user_profiles")
        .select("preferred_cuisines, fitness_goal, diet_type")
        .eq("id", session.user.id)
        .single();

      if (profile) {
        setUserPreferences(profile);
        generatePlan(profile);
      }
    } catch (error) {
      console.error("Error loading preferences:", error);
    }
  };

  const generatePlan = async (prefs: any) => {
    setLoading(true);
    try {
      const cuisines = prefs?.preferred_cuisines;
      const recipes = await getRecipesByCuisine(cuisines);

      if (recipes && recipes.length > 0) {
        // Use utility function for consistent diet filtering
        const filtered = recipes.filter((recipe: any) =>
          filterRecipeByDietType(recipe, prefs?.diet_type)
        );

        // Score recipes based on diet and fitness goals
        const scored = filtered.map((recipe: any) => {
          const score = getRecipeScoreForDietType(
            recipe,
            prefs?.diet_type,
            prefs?.fitness_goal
          );
          if (prefs?.diet_type === "low_carb" && recipe.carbs < 25) {
            score += 10;
          }

          const ingredients = recipe.ingredients
            ? typeof recipe.ingredients === "string"
              ? JSON.parse(recipe.ingredients)
              : recipe.ingredients
            : [];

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
            ingredients: ingredients,
          };
        });

        const topRecipes = scored
          .sort((a, b) => b.score - a.score)
          .slice(0, 30);
        setRecommendations(topRecipes);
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

  const toggleRecipe = (recipeId: string) => {
    const newSelected = new Set(selectedRecipes);
    if (newSelected.has(recipeId)) {
      newSelected.delete(recipeId);
    } else {
      newSelected.add(recipeId);
    }
    setSelectedRecipes(newSelected);
  };

  const getSelectedRecipeObjects = () => {
    return recommendations.filter((recipe) => selectedRecipes.has(recipe.id));
  };

  const canContinue = selectedRecipes.size > 0;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.header, { transform: [{ scale: scaleAnim }] }]}>
          <View style={styles.iconCircle}>
            <Ionicons name="calendar" size={48} color={SAGE_GREEN} />
          </View>
          <Text style={styles.headerTitle}>Plan Your Week</Text>
          <Text style={styles.headerSubtitle}>
            Select 7+ recipes for your meal plan
          </Text>
        </Animated.View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={SAGE_GREEN} size="large" />
          </View>
        ) : (
          <>
            {recommendations.length > 0 && (
              <Animated.View
                style={[styles.recipesSection, { transform: [{ scale: scaleAnim }] }]}
              >
                <Text style={styles.sectionTitle}>
                  Selected: {selectedRecipes.size}
                </Text>
                {recommendations.map((recipe) => (
                  <TouchableOpacity
                    key={recipe.id}
                    style={[
                      styles.recipeCard,
                      selectedRecipes.has(recipe.id) &&
                        styles.recipeCardSelected,
                    ]}
                    onPress={() => toggleRecipe(recipe.id)}
                  >
                    <View style={styles.checkBox}>
                      {selectedRecipes.has(recipe.id) && (
                        <Ionicons
                          name="checkmark"
                          size={20}
                          color={SAGE_GREEN}
                        />
                      )}
                    </View>

                    <View style={styles.recipeTitleRow}>
                      <Text style={styles.recipeEmoji}>{recipe.emoji}</Text>
                      <View style={styles.recipeTitleContent}>
                        <Text style={styles.recipeName}>{recipe.name}</Text>
                        <Text style={styles.recipeCalories}>
                          {recipe.calories} kcal • {recipe.time} min
                        </Text>
                      </View>
                    </View>

                    <View style={styles.scoreBox}>
                      <Text style={styles.scoreText}>{recipe.score}%</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </Animated.View>
            )}
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.buttonPrimary,
            !canContinue && styles.buttonDisabled,
          ]}
          onPress={() => onComplete(getSelectedRecipeObjects())}
          disabled={!canContinue}
        >
          <Text style={styles.buttonText}>
            Continue to Shopping List ({selectedRecipes.size})
          </Text>
          <Ionicons name="chevron-forward" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DEEP_NAVY,
    flexDirection: "column",
  },
  scrollContent: {
    flex: 1,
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 80,
  },
  recipesSection: {
    paddingHorizontal: 24,
    marginBottom: 32,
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
    borderWidth: 2,
    borderColor: "#2A3142",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  recipeCardSelected: {
    backgroundColor: SAGE_GREEN + "15",
    borderColor: SAGE_GREEN,
  },
  checkBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: SAGE_GREEN,
    justifyContent: "center",
    alignItems: "center",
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
    fontSize: 12,
    fontWeight: "700",
    color: SAGE_GREEN,
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    paddingBottom: 28,
    backgroundColor: DEEP_NAVY,
    borderTopWidth: 1,
    borderTopColor: "#2A3142",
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
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
