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

export default function ProgressTrackingScreen() {
  const [progressLogs, setProgressLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [weight, setWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState("kg");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadProgressLogs();
  }, []);

  const loadProgressLogs = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: logs } = await supabase
        .from("user_progress")
        .select("*")
        .eq("user_id", session.user.id)
        .order("logged_at", { ascending: false });

      setProgressLogs(logs || []);
    } catch (error) {
      console.error("Error loading progress logs:", error);
    } finally {
      setLoading(false);
    }
  };

  const logWeight = async () => {
    if (!weight) {
      Alert.alert("Error", "Please enter your weight");
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      await supabase.from("user_progress").insert({
        user_id: session.user.id,
        weight: parseFloat(weight),
        weight_unit: weightUnit,
        logged_at: new Date().toISOString(),
        notes: notes || null,
      });

      setWeight("");
      setNotes("");
      loadProgressLogs();
      Alert.alert("Success", "Weight logged!");
    } catch (error) {
      Alert.alert("Error", "Failed to log weight");
      console.error(error);
    }
  };

  const calculateProgress = () => {
    if (progressLogs.length < 2) return null;
    const latest = progressLogs[0];
    const oldest = progressLogs[progressLogs.length - 1];
    const diff = oldest.weight - latest.weight;
    return {
      totalChange: diff.toFixed(1),
      direction: diff > 0 ? "down" : "up",
      percent: ((Math.abs(diff) / oldest.weight) * 100).toFixed(1),
    };
  };

  const progress = calculateProgress();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <Ionicons name="scale" size={48} color={SAGE_GREEN} />
        </View>
        <Text style={styles.title}>Weight Tracking</Text>
        <Text style={styles.subtitle}>Monitor your progress</Text>
      </View>

      {/* Progress Summary */}
      {progress && (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Overall Progress</Text>
          <View style={styles.progressRow}>
            <View style={styles.progressBox}>
              <Ionicons
                name={progress.direction === "down" ? "trending-down" : "trending-up"}
                size={32}
                color={progress.direction === "down" ? "#4CAF50" : "#FF6B6B"}
              />
              <Text style={styles.progressValue}>{progress.totalChange}</Text>
              <Text style={styles.progressLabel}>{weightUnit}</Text>
            </View>
            <View style={styles.progressBox}>
              <Text style={styles.progressPercent}>{progress.percent}%</Text>
              <Text style={styles.progressLabel}>change</Text>
            </View>
          </View>
        </View>
      )}

      {/* Log Weight Form */}
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Log Today's Weight</Text>

        <View style={styles.weightInputRow}>
          <TextInput
            style={[styles.input, styles.weightInput]}
            placeholder="Weight"
            placeholderTextColor={MUTED_TEXT}
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
          />

          <TouchableOpacity
            style={[
              styles.unitButton,
              weightUnit === "kg" && styles.unitButtonActive,
            ]}
            onPress={() => setWeightUnit("kg")}
          >
            <Text
              style={[
                styles.unitText,
                weightUnit === "kg" && styles.unitTextActive,
              ]}
            >
              kg
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.unitButton,
              weightUnit === "lbs" && styles.unitButtonActive,
            ]}
            onPress={() => setWeightUnit("lbs")}
          >
            <Text
              style={[
                styles.unitText,
                weightUnit === "lbs" && styles.unitTextActive,
              ]}
            >
              lbs
            </Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={[styles.input, styles.notesInput]}
          placeholder="Notes (optional)"
          placeholderTextColor={MUTED_TEXT}
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
        />

        <TouchableOpacity style={styles.logButton} onPress={logWeight}>
          <Ionicons name="checkmark" size={20} color="#FFF" />
          <Text style={styles.logButtonText}>Log Weight</Text>
        </TouchableOpacity>
      </View>

      {/* Weight History */}
      <View style={styles.historySection}>
        <Text style={styles.sectionTitle}>Weight History</Text>
        {loading ? (
          <ActivityIndicator color={SAGE_GREEN} />
        ) : progressLogs.length === 0 ? (
          <Text style={styles.emptyText}>No weight logs yet</Text>
        ) : (
          progressLogs.map((log, index) => {
            const previous = progressLogs[index + 1];
            const change = previous
              ? (log.weight - previous.weight).toFixed(1)
              : null;
            const isUp = change && parseFloat(change) > 0;

            return (
              <View key={log.id} style={styles.logCard}>
                <View style={styles.logInfo}>
                  <Text style={styles.logWeight}>
                    {log.weight} {log.weight_unit}
                  </Text>
                  <Text style={styles.logDate}>
                    {new Date(log.logged_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                  {log.notes && (
                    <Text style={styles.logNotes}>{log.notes}</Text>
                  )}
                </View>
                {change && (
                  <View
                    style={[
                      styles.changeBox,
                      isUp ? styles.changeUp : styles.changeDown,
                    ]}
                  >
                    <Ionicons
                      name={isUp ? "arrow-up" : "arrow-down"}
                      size={16}
                      color={isUp ? "#FF6B6B" : "#4CAF50"}
                    />
                    <Text
                      style={[
                        styles.changeText,
                        isUp ? styles.changeTextUp : styles.changeTextDown,
                      ]}
                    >
                      {isUp ? "+" : ""}{change}
                    </Text>
                  </View>
                )}
              </View>
            );
          })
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
    borderWidth: 1,
    borderColor: SAGE_GREEN + "30",
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: LIGHT_TEXT,
    marginBottom: 12,
  },
  progressRow: {
    flexDirection: "row",
    gap: 12,
  },
  progressBox: {
    flex: 1,
    alignItems: "center",
    backgroundColor: DEEP_NAVY,
    borderRadius: 12,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: SAGE_GREEN + "20",
  },
  progressValue: {
    fontSize: 20,
    fontWeight: "700",
    color: SAGE_GREEN,
    marginTop: 8,
  },
  progressPercent: {
    fontSize: 18,
    fontWeight: "700",
    color: SAGE_GREEN,
  },
  progressLabel: {
    fontSize: 11,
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
  weightInputRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  input: {
    backgroundColor: CHARCOAL,
    borderWidth: 1,
    borderColor: "#2A3142",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: LIGHT_TEXT,
    fontSize: 14,
  },
  weightInput: {
    flex: 1,
  },
  unitButton: {
    backgroundColor: CHARCOAL,
    borderWidth: 1,
    borderColor: "#2A3142",
    borderRadius: 12,
    paddingHorizontal: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  unitButtonActive: {
    backgroundColor: SAGE_GREEN + "20",
    borderColor: SAGE_GREEN,
  },
  unitText: {
    color: MUTED_TEXT,
    fontWeight: "600",
  },
  unitTextActive: {
    color: SAGE_GREEN,
  },
  notesInput: {
    marginBottom: 12,
    textAlignVertical: "top",
    paddingTop: 12,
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
  logCard: {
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
  logInfo: {
    flex: 1,
  },
  logWeight: {
    fontSize: 16,
    fontWeight: "700",
    color: LIGHT_TEXT,
  },
  logDate: {
    fontSize: 12,
    color: MUTED_TEXT,
    marginTop: 4,
  },
  logNotes: {
    fontSize: 11,
    color: SAGE_GREEN,
    marginTop: 6,
  },
  changeBox: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  changeUp: {
    backgroundColor: "#FF6B6B20",
  },
  changeDown: {
    backgroundColor: "#4CAF5020",
  },
  changeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  changeTextUp: {
    color: "#FF6B6B",
  },
  changeTextDown: {
    color: "#4CAF50",
  },
});
