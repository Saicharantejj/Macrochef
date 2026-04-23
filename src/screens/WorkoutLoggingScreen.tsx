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

const COMMON_EXERCISES = [
  { name: "Running", icon: "fitness", caloriePerMin: 10 },
  { name: "Cycling", icon: "bicycle", caloriePerMin: 8 },
  { name: "Swimming", icon: "water", caloriePerMin: 11 },
  { name: "Weight Training", icon: "barbell", caloriePerMin: 6 },
  { name: "Yoga", icon: "pulse", caloriePerMin: 3 },
  { name: "HIIT", icon: "flash", caloriePerMin: 12 },
  { name: "Walking", icon: "walk", caloriePerMin: 4 },
  { name: "Stretching", icon: "hand-left", caloriePerMin: 2 },
];

export default function WorkoutLoggingScreen() {
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Form state
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
  const [duration, setDuration] = useState("");
  const [sets, setSets] = useState("");
  const [reps, setReps] = useState("");
  const [weight, setWeight] = useState("");
  const [customExercise, setCustomExercise] = useState("");

  useEffect(() => {
    loadWorkouts();
  }, []);

  const loadWorkouts = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: logs } = await supabase
        .from("workouts")
        .select("*")
        .eq("user_id", session.user.id)
        .order("logged_at", { ascending: false });

      setWorkouts(logs || []);
    } catch (error) {
      console.error("Error loading workouts:", error);
    } finally {
      setLoading(false);
    }
  };

  const logWorkout = async () => {
    const exercise = customExercise || selectedExercise;
    if (!exercise || !duration) {
      Alert.alert("Error", "Please select exercise and duration");
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Calculate calories burned
      const exerciseData = COMMON_EXERCISES.find((e) => e.name === exercise);
      const caloriesBurned = exerciseData
        ? Math.round(exerciseData.caloriePerMin * parseInt(duration))
        : Math.round(parseInt(duration) * 7); // Default estimate

      await supabase.from("workouts").insert({
        user_id: session.user.id,
        exercise_name: exercise,
        duration_minutes: parseInt(duration),
        calories_burned: caloriesBurned,
        sets: sets ? parseInt(sets) : null,
        reps: reps ? parseInt(reps) : null,
        weight_used: weight ? parseFloat(weight) : null,
        logged_at: new Date().toISOString(),
      });

      // Clear form
      setSelectedExercise(null);
      setCustomExercise("");
      setDuration("");
      setSets("");
      setReps("");
      setWeight("");

      loadWorkouts();
      Alert.alert("Success", `${exercise} logged!`);
    } catch (error) {
      Alert.alert("Error", "Failed to log workout");
      console.error(error);
    }
  };

  const deleteWorkout = async (id: string) => {
    try {
      await supabase.from("workouts").delete().eq("id", id);
      loadWorkouts();
    } catch (error) {
      Alert.alert("Error", "Failed to delete workout");
    }
  };

  const totalCaloriesBurned = workouts.reduce(
    (sum, w) => sum + (w.calories_burned || 0),
    0
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <Ionicons name="fitness" size={48} color={SAGE_GREEN} />
        </View>
        <Text style={styles.title}>Workout Tracker</Text>
        <Text style={styles.subtitle}>Log your exercises</Text>
      </View>

      {/* Calories Summary */}
      {workouts.length > 0 && (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Calories Burned (Today)</Text>
          <Text style={styles.calorieValue}>{totalCaloriesBurned}</Text>
          <Text style={styles.summarySubtext}>from {workouts.length} workouts</Text>
        </View>
      )}

      {/* Exercise Selection */}
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Select Exercise</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.exerciseScroll}
        >
          {COMMON_EXERCISES.map((exercise) => (
            <TouchableOpacity
              key={exercise.name}
              style={[
                styles.exerciseButton,
                selectedExercise === exercise.name &&
                  styles.exerciseButtonActive,
              ]}
              onPress={() => {
                setSelectedExercise(exercise.name);
                setCustomExercise("");
              }}
            >
              <Ionicons
                name={exercise.icon as any}
                size={24}
                color={
                  selectedExercise === exercise.name ? SAGE_GREEN : MUTED_TEXT
                }
              />
              <Text
                style={[
                  styles.exerciseText,
                  selectedExercise === exercise.name &&
                    styles.exerciseTextActive,
                ]}
              >
                {exercise.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Custom Exercise */}
        <TextInput
          style={styles.input}
          placeholder="Or enter custom exercise"
          placeholderTextColor={MUTED_TEXT}
          value={customExercise}
          onChangeText={(text) => {
            setCustomExercise(text);
            if (text) setSelectedExercise(null);
          }}
        />
      </View>

      {/* Workout Details */}
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Workout Details</Text>

        <TextInput
          style={styles.input}
          placeholder="Duration (minutes)"
          placeholderTextColor={MUTED_TEXT}
          value={duration}
          onChangeText={setDuration}
          keyboardType="number-pad"
        />

        <View style={styles.detailsRow}>
          <TextInput
            style={[styles.input, styles.detailInput]}
            placeholder="Sets"
            placeholderTextColor={MUTED_TEXT}
            value={sets}
            onChangeText={setSets}
            keyboardType="number-pad"
          />
          <TextInput
            style={[styles.input, styles.detailInput]}
            placeholder="Reps"
            placeholderTextColor={MUTED_TEXT}
            value={reps}
            onChangeText={setReps}
            keyboardType="number-pad"
          />
          <TextInput
            style={[styles.input, styles.detailInput]}
            placeholder="Weight (kg)"
            placeholderTextColor={MUTED_TEXT}
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
          />
        </View>

        <TouchableOpacity style={styles.logButton} onPress={logWorkout}>
          <Ionicons name="add" size={20} color="#FFF" />
          <Text style={styles.logButtonText}>Log Workout</Text>
        </TouchableOpacity>
      </View>

      {/* Workout History */}
      <View style={styles.historySection}>
        <Text style={styles.sectionTitle}>Today's Workouts</Text>
        {loading ? (
          <ActivityIndicator color={SAGE_GREEN} />
        ) : workouts.length === 0 ? (
          <Text style={styles.emptyText}>No workouts logged yet</Text>
        ) : (
          workouts.map((workout) => (
            <View key={workout.id} style={styles.workoutCard}>
              <View style={styles.workoutInfo}>
                <View style={styles.workoutHeader}>
                  <Text style={styles.workoutName}>{workout.exercise_name}</Text>
                  <Text style={styles.workoutTime}>
                    {new Date(workout.logged_at).toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>

                <View style={styles.workoutStats}>
                  <View style={styles.stat}>
                    <Ionicons
                      name="timer"
                      size={14}
                      color={SAGE_GREEN}
                    />
                    <Text style={styles.statText}>
                      {workout.duration_minutes} min
                    </Text>
                  </View>

                  <View style={styles.stat}>
                    <Ionicons
                      name="flame"
                      size={14}
                      color="#FF6B6B"
                    />
                    <Text style={styles.statText}>
                      {workout.calories_burned} cal
                    </Text>
                  </View>

                  {workout.sets && (
                    <View style={styles.stat}>
                      <Text style={styles.statText}>
                        {workout.sets}x{workout.reps}
                      </Text>
                    </View>
                  )}

                  {workout.weight_used && (
                    <View style={styles.stat}>
                      <Text style={styles.statText}>
                        {workout.weight_used}kg
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              <TouchableOpacity
                onPress={() => deleteWorkout(workout.id)}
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
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: SAGE_GREEN + "15",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 2,
    borderColor: SAGE_GREEN + "30",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: LIGHT_TEXT,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: MUTED_TEXT,
  },
  summaryCard: {
    backgroundColor: CHARCOAL,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: SAGE_GREEN + "30",
  },
  summaryLabel: {
    fontSize: 12,
    color: MUTED_TEXT,
    marginBottom: 8,
  },
  calorieValue: {
    fontSize: 32,
    fontWeight: "800",
    color: SAGE_GREEN,
  },
  summarySubtext: {
    fontSize: 12,
    color: MUTED_TEXT,
    marginTop: 4,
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
  exerciseScroll: {
    marginBottom: 12,
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  exerciseButton: {
    backgroundColor: CHARCOAL,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginRight: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2A3142",
    minWidth: 90,
  },
  exerciseButtonActive: {
    backgroundColor: SAGE_GREEN + "15",
    borderColor: SAGE_GREEN,
  },
  exerciseText: {
    fontSize: 11,
    color: MUTED_TEXT,
    marginTop: 6,
    textAlign: "center",
  },
  exerciseTextActive: {
    color: SAGE_GREEN,
    fontWeight: "600",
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
  detailsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  detailInput: {
    flex: 1,
    marginBottom: 0,
  },
  logButton: {
    backgroundColor: SAGE_GREEN,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  logButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
  historySection: {
    marginBottom: 40,
  },
  emptyText: {
    color: MUTED_TEXT,
    textAlign: "center",
    paddingVertical: 20,
  },
  workoutCard: {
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
  workoutInfo: {
    flex: 1,
  },
  workoutHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  workoutName: {
    fontSize: 14,
    fontWeight: "700",
    color: LIGHT_TEXT,
  },
  workoutTime: {
    fontSize: 12,
    color: MUTED_TEXT,
  },
  workoutStats: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: DEEP_NAVY,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statText: {
    fontSize: 11,
    color: LIGHT_TEXT,
    fontWeight: "600",
  },
  deleteButton: {
    padding: 8,
  },
});
