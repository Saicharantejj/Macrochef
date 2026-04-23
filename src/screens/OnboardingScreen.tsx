import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";
const GRADIENT_START = "#2D4A47";
const GRADIENT_END = "#1A2D2A";

type OnboardingScreenProps = {
  onComplete: () => void;
};

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [scaleAnim] = useState(new Animated.Value(0.8));

  const [preferences, setPreferences] = useState({
    goal: "",
    dietType: "",
    cookingTime: "",
    cuisines: [] as string[],
    allergies: "",
  });

  React.useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [step]);

  const goals = [
    { id: "lose_weight", label: "Lose Weight", icon: "trending-down", color: "#FF6B6B" },
    { id: "gain_muscle", label: "Gain Muscle", icon: "fitness", color: "#FFD93D" },
    { id: "maintain", label: "Maintain", icon: "checkmark-circle", color: "#6BCB77" },
    { id: "general_health", label: "General Health", icon: "heart", color: "#FF6B9D" },
  ];

  const dietTypes = [
    { id: "omnivore", label: "Omnivore", emoji: "🍗" },
    { id: "vegetarian", label: "Vegetarian", emoji: "🥬" },
    { id: "vegan", label: "Vegan", emoji: "🥗" },
    { id: "keto", label: "Keto", emoji: "🥑" },
    { id: "low_carb", label: "Low Carb", emoji: "🍖" },
  ];

  const cookingTimes = [
    { id: "quick", label: "Quick (0-15 min)", icon: "flash", time: "⚡" },
    { id: "moderate", label: "Moderate (15-45 min)", icon: "hourglass", time: "⏱️" },
    { id: "plenty", label: "I have time (45+ min)", icon: "time", time: "👨‍🍳" },
  ];

  const cuisineOptions = [
    { name: "Italian", emoji: "🇮🇹" },
    { name: "Asian", emoji: "🥢" },
    { name: "Mexican", emoji: "🌮" },
    { name: "American", emoji: "🍔" },
    { name: "Mediterranean", emoji: "🫒" },
    { name: "Indian", emoji: "🍛" },
  ];

  const savePreferences = async () => {
    try {
      setLoading(true);
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      console.log("💾 Saving preferences:", preferences);

      // Use upsert instead of update to handle both insert and update
      const { error } = await supabase
        .from("user_profiles")
        .upsert({
          id: session.user.id,
          fitness_goal: preferences.goal,
          diet_type: preferences.dietType,
          cooking_time_preference: preferences.cookingTime,
          preferred_cuisines: preferences.cuisines,
          allergies: preferences.allergies,
          onboarding_completed: true,
        });

      if (error) {
        console.error("❌ Error saving preferences:", error);
        throw error;
      }

      console.log("✅ Preferences saved successfully!");
      onComplete();
    } catch (error) {
      Alert.alert("Error", "Failed to save preferences");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCuisine = (cuisine: string) => {
    setPreferences((prev) => ({
      ...prev,
      cuisines: prev.cuisines.includes(cuisine)
        ? prev.cuisines.filter((c) => c !== cuisine)
        : [...prev.cuisines, cuisine],
    }));
  };

  const isStepValid = () => {
    switch (step) {
      case 0:
        return preferences.goal !== "";
      case 1:
        return preferences.dietType !== "";
      case 2:
        return preferences.cookingTime !== "";
      case 3:
        return preferences.cuisines.length > 0;
      default:
        return false;
    }
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <Animated.View style={[styles.stepContainer, { transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.iconCircle}>
              <Ionicons name="bullseye" size={48} color={SAGE_GREEN} />
            </View>
            <Text style={styles.stepTitle}>What's Your Goal?</Text>
            <Text style={styles.stepSubtitle}>
              We'll personalize your meals based on this
            </Text>
            <View style={styles.optionsGrid}>
              {goals.map((goal) => (
                <TouchableOpacity
                  key={goal.id}
                  style={[
                    styles.goalButton,
                    preferences.goal === goal.id && styles.goalButtonSelected,
                  ]}
                  onPress={() =>
                    setPreferences((prev) => ({ ...prev, goal: goal.id }))
                  }
                >
                  <View style={[styles.goalIcon, { backgroundColor: goal.color + "20" }]}>
                    <Ionicons
                      name={goal.icon as any}
                      size={24}
                      color={goal.color}
                    />
                  </View>
                  <Text style={styles.goalLabel}>{goal.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        );

      case 1:
        return (
          <Animated.View style={[styles.stepContainer, { transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.iconCircle}>
              <Ionicons name="leaf" size={48} color={SAGE_GREEN} />
            </View>
            <Text style={styles.stepTitle}>Diet Type?</Text>
            <Text style={styles.stepSubtitle}>Choose what works best for you</Text>
            {dietTypes.map((diet) => (
              <TouchableOpacity
                key={diet.id}
                style={[
                  styles.optionRow,
                  preferences.dietType === diet.id && styles.optionRowSelected,
                ]}
                onPress={() =>
                  setPreferences((prev) => ({ ...prev, dietType: diet.id }))
                }
              >
                <Text style={styles.emoji}>{diet.emoji}</Text>
                <Text style={styles.optionText}>{diet.label}</Text>
                {preferences.dietType === diet.id && (
                  <Ionicons name="checkmark-circle" size={24} color={SAGE_GREEN} />
                )}
              </TouchableOpacity>
            ))}
          </Animated.View>
        );

      case 2:
        return (
          <Animated.View style={[styles.stepContainer, { transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.iconCircle}>
              <Ionicons name="time" size={48} color={SAGE_GREEN} />
            </View>
            <Text style={styles.stepTitle}>Cooking Time?</Text>
            <Text style={styles.stepSubtitle}>How much time do you have?</Text>
            {cookingTimes.map((time) => (
              <TouchableOpacity
                key={time.id}
                style={[
                  styles.optionRow,
                  preferences.cookingTime === time.id && styles.optionRowSelected,
                ]}
                onPress={() =>
                  setPreferences((prev) => ({
                    ...prev,
                    cookingTime: time.id,
                  }))
                }
              >
                <Text style={styles.emoji}>{time.time}</Text>
                <Text style={styles.optionText}>{time.label}</Text>
                {preferences.cookingTime === time.id && (
                  <Ionicons name="checkmark-circle" size={24} color={SAGE_GREEN} />
                )}
              </TouchableOpacity>
            ))}
          </Animated.View>
        );

      case 3:
        return (
          <Animated.View style={[styles.stepContainer, { transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.iconCircle}>
              <Ionicons name="restaurant" size={48} color={SAGE_GREEN} />
            </View>
            <Text style={styles.stepTitle}>Favorite Cuisines</Text>
            <Text style={styles.stepSubtitle}>Pick at least one</Text>
            <View style={styles.cuisineGrid}>
              {cuisineOptions.map((cuisine) => (
                <TouchableOpacity
                  key={cuisine.name}
                  style={[
                    styles.cuisineTag,
                    preferences.cuisines.includes(cuisine.name) &&
                      styles.cuisineTagSelected,
                  ]}
                  onPress={() => toggleCuisine(cuisine.name)}
                >
                  <Text style={styles.cuisineEmoji}>{cuisine.emoji}</Text>
                  <Text style={styles.cuisineText}>{cuisine.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        );

      default:
        return null;
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>MacroChef</Text>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${((step + 1) / 4) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            Step {step + 1} of 4
          </Text>
        </View>
      </View>

      {renderStep()}

      <View style={styles.footer}>
        {step > 0 && (
          <TouchableOpacity
            style={styles.buttonSecondary}
            onPress={() => setStep(step - 1)}
          >
            <Ionicons name="chevron-back" size={20} color={SAGE_GREEN} />
            <Text style={styles.buttonSecondaryText}>Back</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[
            styles.buttonPrimary,
            !isStepValid() && styles.buttonDisabled,
          ]}
          onPress={() => {
            if (step === 3) {
              savePreferences();
            } else {
              setStep(step + 1);
            }
          }}
          disabled={!isStepValid() || loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <>
              <Text style={styles.buttonPrimaryText}>
                {step === 3 ? "Plan Your Week" : "Next"}
              </Text>
              <Ionicons name="chevron-forward" size={20} color="#FFF" />
            </>
          )}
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
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: SAGE_GREEN,
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  progressContainer: {
    gap: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: "#2A3142",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: SAGE_GREEN,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: MUTED_TEXT,
    fontWeight: "600",
  },
  stepContainer: {
    paddingHorizontal: 24,
    paddingVertical: 32,
    alignItems: "center",
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: SAGE_GREEN + "15",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    borderWidth: 2,
    borderColor: SAGE_GREEN + "30",
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: LIGHT_TEXT,
    marginBottom: 8,
    textAlign: "center",
  },
  stepSubtitle: {
    fontSize: 15,
    color: MUTED_TEXT,
    marginBottom: 32,
    textAlign: "center",
    lineHeight: 22,
  },
  optionsGrid: {
    width: "100%",
    gap: 12,
  },
  goalButton: {
    backgroundColor: CHARCOAL,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#2A3142",
  },
  goalButtonSelected: {
    backgroundColor: SAGE_GREEN + "15",
    borderColor: SAGE_GREEN,
  },
  goalIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  goalLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: LIGHT_TEXT,
    textAlign: "center",
  },
  optionRow: {
    backgroundColor: CHARCOAL,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#2A3142",
    gap: 12,
  },
  optionRowSelected: {
    backgroundColor: SAGE_GREEN + "10",
    borderColor: SAGE_GREEN,
  },
  emoji: {
    fontSize: 24,
  },
  optionText: {
    fontSize: 16,
    color: LIGHT_TEXT,
    fontWeight: "600",
    flex: 1,
  },
  cuisineGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "center",
    width: "100%",
  },
  cuisineTag: {
    backgroundColor: CHARCOAL,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#2A3142",
    alignItems: "center",
    gap: 8,
    minWidth: "45%",
  },
  cuisineTagSelected: {
    backgroundColor: SAGE_GREEN + "15",
    borderColor: SAGE_GREEN,
  },
  cuisineEmoji: {
    fontSize: 24,
  },
  cuisineText: {
    fontSize: 13,
    color: LIGHT_TEXT,
    fontWeight: "600",
  },
  summaryBox: {
    backgroundColor: SAGE_GREEN + "15",
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: SAGE_GREEN + "30",
    marginTop: 16,
  },
  summaryText: {
    fontSize: 15,
    color: LIGHT_TEXT,
    lineHeight: 24,
    fontWeight: "500",
  },
  footer: {
    flexDirection: "row",
    paddingHorizontal: 24,
    paddingVertical: 32,
    paddingBottom: 48,
    gap: 12,
  },
  buttonSecondary: {
    flex: 1,
    backgroundColor: CHARCOAL,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: SAGE_GREEN + "30",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonSecondaryText: {
    color: SAGE_GREEN,
    fontSize: 16,
    fontWeight: "700",
  },
  buttonPrimary: {
    flex: 1,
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
  buttonPrimaryText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
