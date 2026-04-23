import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";

export default function CheckinScreen() {
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [followedPlan, setFollowedPlan] = useState(true);
  const [macrosHit, setMacrosHit] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmitCheckin = async () => {
    if (!calories.trim()) {
      Alert.alert("Error", "Please enter calories");
      return;
    }

    setLoading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const today = new Date().toISOString().split("T")[0];

      const { error } = await supabase.from("daily_checkins").upsert({
        user_id: session.user.id,
        checkin_date: today,
        calories_consumed: parseInt(calories),
        protein_consumed: protein ? parseInt(protein) : 0,
        carbs_consumed: carbs ? parseInt(carbs) : 0,
        fat_consumed: fat ? parseInt(fat) : 0,
        followed_plan: followedPlan,
        macros_hit: macrosHit,
      });

      if (error) throw error;

      Alert.alert("Success", "Check-in saved\!");
      setCalories("");
      setProtein("");
      setCarbs("");
      setFat("");
      setFollowedPlan(true);
      setMacrosHit(false);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to save check-in"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.title}>Today's Check-in</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Calories</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., 2000"
          placeholderTextColor={MUTED_TEXT}
          value={calories}
          onChangeText={setCalories}
          keyboardType="number-pad"
        />

        <Text style={styles.label}>Protein (g)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., 150"
          placeholderTextColor={MUTED_TEXT}
          value={protein}
          onChangeText={setProtein}
          keyboardType="number-pad"
        />

        <Text style={styles.label}>Carbs (g)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., 200"
          placeholderTextColor={MUTED_TEXT}
          value={carbs}
          onChangeText={setCarbs}
          keyboardType="number-pad"
        />

        <Text style={styles.label}>Fat (g)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., 65"
          placeholderTextColor={MUTED_TEXT}
          value={fat}
          onChangeText={setFat}
          keyboardType="number-pad"
        />
      </View>

      <View style={styles.card}>
        <View style={styles.switchRow}>
          <Text style={styles.label}>Followed meal plan?</Text>
          <Switch
            value={followedPlan}
            onValueChange={setFollowedPlan}
            trackColor={{ false: "#2A3142", true: SAGE_GREEN }}
            thumbColor={followedPlan ? SAGE_GREEN : "#8B93A0"}
          />
        </View>

        <View style={styles.switchRow}>
          <Text style={styles.label}>Hit macro targets?</Text>
          <Switch
            value={macrosHit}
            onValueChange={setMacrosHit}
            trackColor={{ false: "#2A3142", true: SAGE_GREEN }}
            thumbColor={macrosHit ? SAGE_GREEN : "#8B93A0"}
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={handleSubmitCheckin}
        disabled={loading}
      >
        <Ionicons name="checkmark-circle" size={20} color="#FFF" />
        <Text style={styles.submitButtonText}>
          {loading ? "Saving..." : "Save Check-in"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DEEP_NAVY,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: LIGHT_TEXT,
    marginBottom: 16,
  },
  card: {
    backgroundColor: CHARCOAL,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: LIGHT_TEXT,
    marginBottom: 8,
  },
  input: {
    backgroundColor: DEEP_NAVY,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: LIGHT_TEXT,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#2A3142",
    marginBottom: 12,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2A3142",
  },
  submitButton: {
    backgroundColor: SAGE_GREEN,
    paddingVertical: 14,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
