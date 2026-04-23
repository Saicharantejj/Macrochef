import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";

type TutorialScreenProps = {
  onComplete: () => void;
};

const tutorials = [
  {
    icon: "sparkles",
    title: "AI-Powered Recommendations",
    description:
      "Get personalized meal plans based on your fitness goals, diet type, and cuisine preferences. Our algorithm learns what you like.",
  },
  {
    icon: "restaurant",
    title: "Recipe Details",
    description:
      "Each recipe shows complete nutrition info - calories, protein, carbs, and fat. Track your macros effortlessly.",
  },
  {
    icon: "cart",
    title: "Smart Shopping Lists",
    description:
      "Auto-generated grocery lists from your selected recipes. Check off items as you shop to stay organized.",
  },
  {
    icon: "book",
    title: "Recipe Variations",
    description:
      "Every recipe includes ingredient alternatives. Swap ingredients based on what's available or your preferences.",
  },
  {
    icon: "trending-up",
    title: "Track Progress",
    description:
      "Monitor your fitness journey with detailed progress tracking. See how your meals align with your goals.",
  },
  {
    icon: "star",
    title: "Save Favorites",
    description:
      "Mark recipes as favorites to quickly access them later. Build your personal recipe collection.",
  },
];

export default function TutorialScreen({ onComplete }: TutorialScreenProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [scaleAnim] = useState(new Animated.Value(0.8));

  React.useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [currentStep]);

  const nextStep = () => {
    if (currentStep < tutorials.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const tutorial = tutorials[currentStep];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>How to Use MacroChef</Text>
        <Text style={styles.progressText}>
          Step {currentStep + 1} of {tutorials.length}
        </Text>
      </View>

      <Animated.View
        style={[styles.tutorialCard, { transform: [{ scale: scaleAnim }] }]}
      >
        <View style={styles.iconContainer}>
          <Ionicons name={tutorial.icon as any} size={64} color={SAGE_GREEN} />
        </View>
        <Text style={styles.tutorialTitle}>{tutorial.title}</Text>
        <Text style={styles.tutorialDescription}>
          {tutorial.description}
        </Text>
      </Animated.View>

      <View style={styles.dotsContainer}>
        {tutorials.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index === currentStep && styles.dotActive,
            ]}
          />
        ))}
      </View>

      <View style={styles.footer}>
        {currentStep > 0 && (
          <TouchableOpacity
            style={styles.buttonSecondary}
            onPress={() => setCurrentStep(currentStep - 1)}
          >
            <Ionicons name="chevron-back" size={20} color={SAGE_GREEN} />
            <Text style={styles.buttonSecondaryText}>Back</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.buttonPrimary}
          onPress={nextStep}
        >
          <Text style={styles.buttonPrimaryText}>
            {currentStep === tutorials.length - 1
              ? "Start Cooking! 🍳"
              : "Next"}
          </Text>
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
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 24,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: LIGHT_TEXT,
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
    color: MUTED_TEXT,
    fontWeight: "600",
  },
  tutorialCard: {
    marginHorizontal: 24,
    backgroundColor: CHARCOAL,
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    borderWidth: 1,
    borderColor: SAGE_GREEN + "30",
    marginBottom: 32,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: SAGE_GREEN + "15",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    borderWidth: 2,
    borderColor: SAGE_GREEN + "30",
  },
  tutorialTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: LIGHT_TEXT,
    marginBottom: 12,
    textAlign: "center",
  },
  tutorialDescription: {
    fontSize: 15,
    color: MUTED_TEXT,
    textAlign: "center",
    lineHeight: 24,
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 40,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#2A3142",
  },
  dotActive: {
    backgroundColor: SAGE_GREEN,
    width: 24,
  },
  footer: {
    flexDirection: "row",
    paddingHorizontal: 24,
    paddingVertical: 20,
    paddingBottom: 40,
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
});
