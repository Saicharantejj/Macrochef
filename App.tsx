import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { ActivityIndicator, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "./src/lib/supabase";
import { initializeDatabase } from "./src/lib/database";

import AuthScreen from "./src/screens/AuthScreen";
import DashboardScreen from "./src/screens/DashboardScreen";
import RecipesScreen from "./src/screens/RecipesScreen";
import RecipeDetailScreen from "./src/screens/RecipeDetailScreen";
import InventoryScreen from "./src/screens/InventoryScreen";
import CheckinScreen from "./src/screens/CheckinScreen";
import ProgressScreen from "./src/screens/ProgressScreen";
import MealPlannerScreen from "./src/screens/MealPlannerScreen";
import ShoppingListScreen from "./src/screens/ShoppingListScreen";
import OnboardingScreen from "./src/screens/OnboardingScreen";
import MealPlannerSelectionScreen from "./src/screens/MealPlannerSelectionScreen";
import GroceryListScreen from "./src/screens/GroceryListScreen";
import TutorialScreen from "./src/screens/TutorialScreen";
import FoodLoggingScreen from "./src/screens/FoodLoggingScreen";
import ProgressTrackingScreen from "./src/screens/ProgressTrackingScreen";
import WorkoutLoggingScreen from "./src/screens/WorkoutLoggingScreen";
import ReportsScreen from "./src/screens/ReportsScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";

function RecipesStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: CHARCOAL,
        },
        headerTintColor: "#FFF",
        headerTitleStyle: {
          fontWeight: "600",
        },
      }}
    >
      <Stack.Screen
        name="RecipesList"
        component={RecipesScreen}
        options={{ title: "Recipes" }}
      />
      <Stack.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
        options={{ title: "Recipe Details" }}
      />
    </Stack.Navigator>
  );
}

function DashboardTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        tabBarActiveTintColor: SAGE_GREEN,
        tabBarInactiveTintColor: "#8B93A0",
        tabBarStyle: {
          backgroundColor: CHARCOAL,
          borderTopColor: "#2A3142",
          borderTopWidth: 1,
        },
        headerStyle: {
          backgroundColor: CHARCOAL,
        },
        headerTintColor: "#FFF",
        headerTitleStyle: {
          fontWeight: "600",
        },
        tabBarIcon: ({ color, size }) => {
          let icon: keyof typeof Ionicons.glyphMap;

          if (route.name === "DashboardScreen") {
            icon = "home";
          } else if (route.name === "RecipesNav") {
            icon = "book";
          } else if (route.name === "FoodLoggingNav") {
            icon = "utensils";
          } else if (route.name === "WorkoutLoggingNav") {
            icon = "fitness";
          } else if (route.name === "ReportsNav") {
            icon = "bar-chart";
          } else {
            icon = "help";
          }

          return <Ionicons name={icon} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="DashboardScreen"
        component={DashboardScreen}
        options={{
          title: "Dashboard",
          tabBarLabel: "Home",
        }}
      />
      <Tab.Screen
        name="RecipesNav"
        component={RecipesStack}
        options={{
          title: "Recipes",
          tabBarLabel: "Recipes",
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="FoodLoggingNav"
        component={FoodLoggingScreen}
        options={{
          title: "Food Logging",
          tabBarLabel: "Food",
        }}
      />
      <Tab.Screen
        name="WorkoutLoggingNav"
        component={WorkoutLoggingScreen}
        options={{
          title: "Workout Tracker",
          tabBarLabel: "Workouts",
        }}
      />
      <Tab.Screen
        name="ReportsNav"
        component={ReportsScreen}
        options={{
          title: "Reports & Analytics",
          tabBarLabel: "Reports",
        }}
      />
    </Tab.Navigator>
  );
}

type SetupStep = "onboarding" | "meal_planning" | "grocery_list" | "tutorial" | "complete";

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [setupStep, setSetupStep] = useState<SetupStep>("onboarding");
  const [selectedRecipes, setSelectedRecipes] = useState<any[]>([]);

  useEffect(() => {
    const init = async () => {
      // Initialize local database with recipes
      await initializeDatabase();

      supabase.auth.getSession().then(async ({ data: { session } }) => {
        setSession(session);
        if (session) {
          // Check user's setup progress
          const { data: profile } = await supabase
            .from("user_profiles")
            .select("onboarding_completed, setup_complete")
            .eq("id", session.user.id)
            .single();

          if (profile?.setup_complete) {
            // User has completed full setup, go to main app
            setSetupStep("complete");
          } else if (profile?.onboarding_completed) {
            // User has done onboarding, go to meal planning
            setSetupStep("meal_planning");
          }
        }
        setLoading(false);
      });

      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
      });

      return () => data.subscription.unsubscribe();
    };

    init();
  }, []);

  const handleOnboardingComplete = () => {
    setSetupStep("meal_planning");
  };

  const handleMealPlanningComplete = (recipes: any[]) => {
    setSelectedRecipes(recipes);
    setSetupStep("grocery_list");
  };

  const handleGroceryListComplete = () => {
    setSetupStep("tutorial");
  };

  const handleTutorialComplete = async () => {
    // Mark setup as complete in database
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) {
      await supabase
        .from("user_profiles")
        .update({ setup_complete: true })
        .eq("id", session.user.id);
    }
    setSetupStep("complete");
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: DEEP_NAVY,
        }}
      >
        <ActivityIndicator size="large" color={SAGE_GREEN} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {session ? (
          setupStep === "complete" ? (
            <Stack.Screen name="Main" component={DashboardTabs} />
          ) : setupStep === "onboarding" ? (
            <Stack.Screen
              name="Onboarding"
              options={{
                animationEnabled: false,
              }}
            >
              {() => (
                <OnboardingScreen onComplete={handleOnboardingComplete} />
              )}
            </Stack.Screen>
          ) : setupStep === "meal_planning" ? (
            <Stack.Screen
              name="MealPlanning"
              options={{
                animationEnabled: false,
              }}
            >
              {() => (
                <MealPlannerSelectionScreen
                  onComplete={handleMealPlanningComplete}
                />
              )}
            </Stack.Screen>
          ) : setupStep === "grocery_list" ? (
            <Stack.Screen
              name="GroceryList"
              options={{
                animationEnabled: false,
              }}
            >
              {() => (
                <GroceryListScreen
                  selectedRecipes={selectedRecipes}
                  onContinue={handleGroceryListComplete}
                />
              )}
            </Stack.Screen>
          ) : (
            <Stack.Screen
              name="Tutorial"
              options={{
                animationEnabled: false,
              }}
            >
              {() => <TutorialScreen onComplete={handleTutorialComplete} />}
            </Stack.Screen>
          )
        ) : (
          <Stack.Screen name="Auth" component={AuthScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
