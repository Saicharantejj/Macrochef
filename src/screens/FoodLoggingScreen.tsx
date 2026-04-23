import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";

export default function FoodLoggingScreen() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [foodLogs, setFoodLogs] = useState<any[]>([]);
  const [dailyGoals, setDailyGoals] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Food entry form
  const [foodName, setFoodName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [mealType, setMealType] = useState("lunch");

  // Food search
  const [searchedFoods, setSearchedFoods] = useState<any[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searching, setSearching] = useState(false);

  const mealTypes = ["breakfast", "lunch", "dinner", "snack"];

  // Common foods database (fallback until Supabase table is populated)
  const commonFoods = [
    { id: "1", name: "Chicken Breast", calories: 165, protein: 31, carbs: 0, fat: 3.6 },
    { id: "2", name: "Salmon Fillet", calories: 280, protein: 25, carbs: 0, fat: 17 },
    { id: "3", name: "Brown Rice", calories: 111, protein: 2.6, carbs: 23, fat: 0.9 },
    { id: "4", name: "Broccoli", calories: 34, protein: 2.8, carbs: 7, fat: 0.4 },
    { id: "5", name: "Spinach", calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4 },
    { id: "6", name: "Eggs", calories: 155, protein: 13, carbs: 1.1, fat: 11 },
    { id: "7", name: "Oats", calories: 389, protein: 17, carbs: 66, fat: 6.9 },
    { id: "8", name: "Banana", calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
    { id: "9", name: "Greek Yogurt", calories: 59, protein: 10, carbs: 3.3, fat: 0.4 },
    { id: "10", name: "Sweet Potato", calories: 86, protein: 1.6, carbs: 20, fat: 0.1 },
    { id: "11", name: "Almonds", calories: 579, protein: 21, carbs: 22, fat: 50 },
    { id: "12", name: "Olive Oil", calories: 884, protein: 0, carbs: 0, fat: 100 },
  ];

  // Search food database
  const searchFoods = async (query: string) => {
    if (query.length < 1) {
      setSearchedFoods([]);
      setShowSearchResults(false);
      return;
    }

    setSearching(true);
    try {
      // First try Supabase if table exists
      try {
        const { data, error } = await supabase
          .from("food_database")
          .select("*")
          .ilike("name", `%${query}%`)
          .limit(10);

        if (!error && data && data.length > 0) {
          setSearchedFoods(data);
          setShowSearchResults(true);
          return;
        }
      } catch (e) {
        // Supabase query failed, fall back to local foods
        console.log("Supabase search unavailable, using local database");
      }

      // Fallback to local common foods
      const filtered = commonFoods.filter((food) =>
        food.name.toLowerCase().includes(query.toLowerCase())
      );

      setSearchedFoods(filtered);
      setShowSearchResults(filtered.length > 0);
    } catch (error) {
      console.error("Error searching foods:", error);
      setSearchedFoods([]);
    } finally {
      setSearching(false);
    }
  };

  // Select food from search results
  const selectFood = (food: any) => {
    setFoodName(food.name);
    setCalories(food.calories?.toString() || "");
    setProtein(food.protein?.toString() || "");
    setCarbs(food.carbs?.toString() || "");
    setFat(food.fat?.toString() || "");
    setShowSearchResults(false);
    setSearchedFoods([]);
  };

  useEffect(() => {
    loadDailyData();
  }, [selectedDate]);

  const loadDailyData = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Load daily goals
      const { data: goals } = await supabase
        .from("daily_macro_goals")
        .select("*")
        .eq("user_id", session.user.id)
        .single();

      setDailyGoals(goals || {
        daily_calories: 2000,
        daily_protein: 150,
        daily_carbs: 200,
        daily_fat: 65,
      });

      // Load food logs for this date
      const startOfDay = new Date(selectedDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(selectedDate);
      endOfDay.setHours(23, 59, 59, 999);

      const { data: logs } = await supabase
        .from("food_logs")
        .select("*")
        .eq("user_id", session.user.id)
        .gte("logged_at", startOfDay.toISOString())
        .lte("logged_at", endOfDay.toISOString())
        .order("logged_at", { ascending: false });

      setFoodLogs(logs || []);
    } catch (error) {
      console.error("Error loading daily data:", error);
    } finally {
      setLoading(false);
    }
  };

  const addFood = async () => {
    if (!foodName || !calories) {
      Alert.alert("Error", "Please enter food name and calories");
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      await supabase.from("food_logs").insert({
        user_id: session.user.id,
        food_name: foodName,
        calories: parseInt(calories),
        protein: protein ? parseFloat(protein) : 0,
        carbs: carbs ? parseFloat(carbs) : 0,
        fat: fat ? parseFloat(fat) : 0,
        meal_type: mealType,
        logged_at: selectedDate.toISOString(),
      });

      // Clear form
      setFoodName("");
      setCalories("");
      setProtein("");
      setCarbs("");
      setFat("");
      setMealType("lunch");

      // Reload data
      loadDailyData();
      Alert.alert("Success", "Food logged!");
    } catch (error) {
      Alert.alert("Error", "Failed to log food");
      console.error(error);
    }
  };

  const deleteFood = async (id: string) => {
    try {
      await supabase.from("food_logs").delete().eq("id", id);
      loadDailyData();
    } catch (error) {
      Alert.alert("Error", "Failed to delete food");
    }
  };

  const calculateTotals = () => {
    return {
      calories: foodLogs.reduce((sum, log) => sum + (log.calories || 0), 0),
      protein: foodLogs.reduce((sum, log) => sum + (log.protein || 0), 0),
      carbs: foodLogs.reduce((sum, log) => sum + (log.carbs || 0), 0),
      fat: foodLogs.reduce((sum, log) => sum + (log.fat || 0), 0),
    };
  };

  const totals = calculateTotals();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Date Selector */}
      <View style={styles.dateSection}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => {
            const newDate = new Date(selectedDate);
            newDate.setDate(newDate.getDate() - 1);
            setSelectedDate(newDate);
          }}
        >
          <Ionicons name="chevron-back" size={20} color={SAGE_GREEN} />
        </TouchableOpacity>

        <View style={styles.dateDisplay}>
          <Ionicons name="calendar" size={20} color={SAGE_GREEN} />
          <Text style={styles.dateText}>
            {selectedDate.toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.navButton}
          onPress={() => {
            const newDate = new Date(selectedDate);
            newDate.setDate(newDate.getDate() + 1);
            setSelectedDate(newDate);
          }}
        >
          <Ionicons name="chevron-forward" size={20} color={SAGE_GREEN} />
        </TouchableOpacity>
      </View>

      {/* Daily Macro Summary */}
      <View style={styles.summaryCard}>
        <View style={styles.macroRow}>
          <View style={styles.macroBox}>
            <Text style={styles.macroLabel}>Calories</Text>
            <Text style={styles.macroValue}>{totals.calories}</Text>
            <Text style={styles.macroGoal}>/{dailyGoals?.daily_calories || 2000}</Text>
          </View>
          <View style={styles.macroBox}>
            <Text style={styles.macroLabel}>Protein</Text>
            <Text style={styles.macroValue}>{totals.protein.toFixed(1)}</Text>
            <Text style={styles.macroGoal}>/{dailyGoals?.daily_protein || 150}g</Text>
          </View>
          <View style={styles.macroBox}>
            <Text style={styles.macroLabel}>Carbs</Text>
            <Text style={styles.macroValue}>{totals.carbs.toFixed(1)}</Text>
            <Text style={styles.macroGoal}>/{dailyGoals?.daily_carbs || 200}g</Text>
          </View>
          <View style={styles.macroBox}>
            <Text style={styles.macroLabel}>Fat</Text>
            <Text style={styles.macroValue}>{totals.fat.toFixed(1)}</Text>
            <Text style={styles.macroGoal}>/{dailyGoals?.daily_fat || 65}g</Text>
          </View>
        </View>
      </View>

      {/* Add Food Form */}
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Add Food</Text>

        <View style={styles.searchContainer}>
          <TextInput
            style={styles.input}
            placeholder="Search food database..."
            placeholderTextColor={MUTED_TEXT}
            value={foodName}
            onChangeText={(text) => {
              setFoodName(text);
              searchFoods(text);
            }}
          />
          {searching && <ActivityIndicator color={SAGE_GREEN} size="small" style={styles.searchIndicator} />}
        </View>

        {/* Food Search Results */}
        {showSearchResults && searchedFoods.length > 0 && (
          <View style={styles.searchResults}>
            {searchedFoods.map((food) => (
              <TouchableOpacity
                key={food.id}
                style={styles.foodSearchItem}
                onPress={() => selectFood(food)}
              >
                <View style={styles.foodSearchInfo}>
                  <Text style={styles.foodSearchName}>{food.name}</Text>
                  <Text style={styles.foodSearchMacros}>
                    {food.calories} cal • P:{food.protein}g C:{food.carbs}g F:{food.fat}g
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={SAGE_GREEN} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TextInput
          style={styles.input}
          placeholder="Calories"
          placeholderTextColor={MUTED_TEXT}
          value={calories}
          onChangeText={setCalories}
          keyboardType="decimal-pad"
        />

        <View style={styles.macroInputRow}>
          <TextInput
            style={[styles.input, styles.macroInput]}
            placeholder="Protein (g)"
            placeholderTextColor={MUTED_TEXT}
            value={protein}
            onChangeText={setProtein}
            keyboardType="decimal-pad"
          />
          <TextInput
            style={[styles.input, styles.macroInput]}
            placeholder="Carbs (g)"
            placeholderTextColor={MUTED_TEXT}
            value={carbs}
            onChangeText={setCarbs}
            keyboardType="decimal-pad"
          />
          <TextInput
            style={[styles.input, styles.macroInput]}
            placeholder="Fat (g)"
            placeholderTextColor={MUTED_TEXT}
            value={fat}
            onChangeText={setFat}
            keyboardType="decimal-pad"
          />
        </View>

        {/* Meal Type Selector */}
        <View style={styles.mealTypeRow}>
          {mealTypes.map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.mealTypeButton,
                mealType === type && styles.mealTypeButtonActive,
              ]}
              onPress={() => setMealType(type)}
            >
              <Text
                style={[
                  styles.mealTypeText,
                  mealType === type && styles.mealTypeTextActive,
                ]}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.addButton} onPress={addFood}>
          <Ionicons name="add" size={20} color="#FFF" />
          <Text style={styles.addButtonText}>Log Food</Text>
        </TouchableOpacity>
      </View>

      {/* Food Logs */}
      <View style={styles.logsSection}>
        <Text style={styles.sectionTitle}>Today's Meals</Text>
        {loading ? (
          <ActivityIndicator color={SAGE_GREEN} />
        ) : foodLogs.length === 0 ? (
          <Text style={styles.emptyText}>No foods logged yet</Text>
        ) : (
          foodLogs.map((log) => (
            <View key={log.id} style={styles.foodCard}>
              <View style={styles.foodInfo}>
                <Text style={styles.foodName}>{log.food_name}</Text>
                <Text style={styles.foodMeal}>{log.meal_type}</Text>
                <Text style={styles.foodMacros}>
                  {log.calories} cal • P:{log.protein}g C:{log.carbs}g F:{log.fat}g
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => deleteFood(log.id)}
                style={styles.deleteButton}
              >
                <Ionicons name="trash" size={18} color="#FF6B6B" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DEEP_NAVY,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  dateSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 12,
  },
  navButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: CHARCOAL,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SAGE_GREEN + "30",
  },
  dateDisplay: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: CHARCOAL,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SAGE_GREEN + "30",
    justifyContent: "center",
  },
  dateText: {
    color: LIGHT_TEXT,
    fontSize: 16,
    fontWeight: "600",
  },
  summaryCard: {
    backgroundColor: CHARCOAL,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: SAGE_GREEN + "30",
  },
  macroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  macroBox: {
    flex: 1,
    alignItems: "center",
    backgroundColor: DEEP_NAVY,
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: SAGE_GREEN + "20",
  },
  macroLabel: {
    fontSize: 12,
    color: MUTED_TEXT,
    marginBottom: 4,
  },
  macroValue: {
    fontSize: 18,
    fontWeight: "700",
    color: SAGE_GREEN,
  },
  macroGoal: {
    fontSize: 11,
    color: MUTED_TEXT,
    marginTop: 2,
  },
  formSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: LIGHT_TEXT,
    marginBottom: 12,
  },
  searchContainer: {
    position: "relative",
    marginBottom: 10,
  },
  searchIndicator: {
    position: "absolute",
    right: 14,
    top: 14,
  },
  searchResults: {
    backgroundColor: CHARCOAL,
    borderWidth: 1,
    borderColor: SAGE_GREEN + "30",
    borderRadius: 12,
    marginBottom: 10,
    overflow: "hidden",
    maxHeight: 250,
  },
  foodSearchItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2A3142",
  },
  foodSearchInfo: {
    flex: 1,
  },
  foodSearchName: {
    fontSize: 14,
    fontWeight: "600",
    color: LIGHT_TEXT,
    marginBottom: 4,
  },
  foodSearchMacros: {
    fontSize: 12,
    color: MUTED_TEXT,
  },
  input: {
    backgroundColor: CHARCOAL,
    borderWidth: 1,
    borderColor: "#2A3142",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: LIGHT_TEXT,
    marginBottom: 10,
    fontSize: 14,
  },
  macroInputRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  macroInput: {
    flex: 1,
    marginBottom: 0,
  },
  mealTypeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  mealTypeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#2A3142",
    backgroundColor: CHARCOAL,
  },
  mealTypeButtonActive: {
    backgroundColor: SAGE_GREEN + "20",
    borderColor: SAGE_GREEN,
  },
  mealTypeText: {
    color: MUTED_TEXT,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "600",
  },
  mealTypeTextActive: {
    color: SAGE_GREEN,
  },
  addButton: {
    backgroundColor: SAGE_GREEN,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  addButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
  logsSection: {
    marginBottom: 40,
  },
  emptyText: {
    color: MUTED_TEXT,
    textAlign: "center",
    paddingVertical: 20,
  },
  foodCard: {
    backgroundColor: CHARCOAL,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontSize: 14,
    fontWeight: "700",
    color: LIGHT_TEXT,
  },
  foodMeal: {
    fontSize: 11,
    color: SAGE_GREEN,
    marginTop: 2,
  },
  foodMacros: {
    fontSize: 11,
    color: MUTED_TEXT,
    marginTop: 4,
  },
  deleteButton: {
    padding: 8,
  },
});
