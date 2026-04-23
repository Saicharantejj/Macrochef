import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";

export default function ReportsScreen() {
  const [loading, setLoading] = useState(false);
  const [reportPeriod, setReportPeriod] = useState("week"); // week, month, all
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    loadReports();
  }, [reportPeriod]);

  const loadReports = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const now = new Date();
      let fromDate = new Date();

      if (reportPeriod === "week") {
        fromDate.setDate(now.getDate() - 7);
      } else if (reportPeriod === "month") {
        fromDate.setMonth(now.getMonth() - 1);
      } else {
        fromDate.setFullYear(2000); // All time
      }

      // Load food logs
      const { data: foodLogs } = await supabase
        .from("food_logs")
        .select("*")
        .eq("user_id", session.user.id)
        .gte("logged_at", fromDate.toISOString());

      // Load workouts
      const { data: workouts } = await supabase
        .from("workouts")
        .select("*")
        .eq("user_id", session.user.id)
        .gte("logged_at", fromDate.toISOString());

      // Load weight progress
      const { data: progress } = await supabase
        .from("user_progress")
        .select("*")
        .eq("user_id", session.user.id)
        .gte("logged_at", fromDate.toISOString())
        .order("logged_at", { ascending: true });

      // Calculate stats
      const totalCalories = (foodLogs || []).reduce(
        (sum, log) => sum + (log.calories || 0),
        0
      );
      const totalProtein = (foodLogs || []).reduce(
        (sum, log) => sum + (log.protein || 0),
        0
      );
      const totalCarbs = (foodLogs || []).reduce(
        (sum, log) => sum + (log.carbs || 0),
        0
      );
      const totalFat = (foodLogs || []).reduce(
        (sum, log) => sum + (log.fat || 0),
        0
      );
      const totalCaloriesBurned = (workouts || []).reduce(
        (sum, w) => sum + (w.calories_burned || 0),
        0
      );
      const avgDailyCalories = (foodLogs || []).length
        ? Math.round(totalCalories / Math.ceil((foodLogs || []).length / 3))
        : 0;

      const weightChange =
        progress && progress.length > 1
          ? progress[0].weight - progress[progress.length - 1].weight
          : 0;

      const macroTotal = totalProtein + totalCarbs + totalFat;
      const proteinPercent =
        macroTotal > 0 ? Math.round((totalProtein / macroTotal) * 100) : 0;
      const carbsPercent =
        macroTotal > 0 ? Math.round((totalCarbs / macroTotal) * 100) : 0;
      const fatPercent =
        macroTotal > 0 ? Math.round((totalFat / macroTotal) * 100) : 0;

      setStats({
        totalCalories,
        totalProtein,
        totalCarbs,
        totalFat,
        totalCaloriesBurned,
        avgDailyCalories,
        weightChange,
        foodLogsCount: foodLogs?.length || 0,
        workoutsCount: workouts?.length || 0,
        proteinPercent,
        carbsPercent,
        fatPercent,
        weightHistory: progress || [],
      });
    } catch (error) {
      console.error("Error loading reports:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <Ionicons name="bar-chart" size={48} color={SAGE_GREEN} />
        </View>
        <Text style={styles.title}>Reports & Analytics</Text>
        <Text style={styles.subtitle}>Track your progress</Text>
      </View>

      {/* Period Selector */}
      <View style={styles.periodSelector}>
        {["week", "month", "all"].map((period) => (
          <TouchableOpacity
            key={period}
            style={[
              styles.periodButton,
              reportPeriod === period && styles.periodButtonActive,
            ]}
            onPress={() => setReportPeriod(period)}
          >
            <Text
              style={[
                styles.periodText,
                reportPeriod === period && styles.periodTextActive,
              ]}
            >
              {period === "all" ? "All Time" : period.charAt(0).toUpperCase() + period.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={SAGE_GREEN} />
        </View>
      ) : (
        <>
          {/* Nutrition Summary */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📊 Nutrition Summary</Text>

            <View style={styles.statGrid}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Total Calories</Text>
                <Text style={styles.statValue}>{stats.totalCalories}</Text>
                <Text style={styles.statSubtext}>
                  {stats.foodLogsCount} meals
                </Text>
              </View>

              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Avg Daily</Text>
                <Text style={styles.statValue}>{stats.avgDailyCalories}</Text>
                <Text style={styles.statSubtext}>calories</Text>
              </View>

              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Protein</Text>
                <Text style={styles.statValue}>{stats.totalProtein.toFixed(0)}</Text>
                <Text style={styles.statSubtext}>
                  {stats.proteinPercent}%
                </Text>
              </View>

              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Carbs</Text>
                <Text style={styles.statValue}>{stats.totalCarbs.toFixed(0)}</Text>
                <Text style={styles.statSubtext}>
                  {stats.carbsPercent}%
                </Text>
              </View>

              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Fat</Text>
                <Text style={styles.statValue}>{stats.totalFat.toFixed(0)}</Text>
                <Text style={styles.statSubtext}>
                  {stats.fatPercent}%
                </Text>
              </View>
            </View>

            {/* Macro Breakdown Bars */}
            <View style={styles.macroBreakdown}>
              <View style={styles.macroBar}>
                <View
                  style={[
                    styles.macroFill,
                    {
                      width: `${stats.proteinPercent}%`,
                      backgroundColor: "#FF6B6B",
                    },
                  ]}
                />
              </View>
              <View style={styles.macroBar}>
                <View
                  style={[
                    styles.macroFill,
                    {
                      width: `${stats.carbsPercent}%`,
                      backgroundColor: "#FFD93D",
                    },
                  ]}
                />
              </View>
              <View style={styles.macroBar}>
                <View
                  style={[
                    styles.macroFill,
                    {
                      width: `${stats.fatPercent}%`,
                      backgroundColor: "#6BCB77",
                    },
                  ]}
                />
              </View>
            </View>
          </View>

          {/* Fitness Summary */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>💪 Fitness Summary</Text>

            <View style={styles.statGrid}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Calories Burned</Text>
                <Text style={styles.statValue}>{stats.totalCaloriesBurned}</Text>
                <Text style={styles.statSubtext}>
                  {stats.workoutsCount} workouts
                </Text>
              </View>

              {stats.workoutsCount > 0 && (
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Avg per Workout</Text>
                  <Text style={styles.statValue}>
                    {Math.round(
                      stats.totalCaloriesBurned / stats.workoutsCount
                    )}
                  </Text>
                  <Text style={styles.statSubtext}>calories</Text>
                </View>
              )}
            </View>
          </View>

          {/* Progress Summary */}
          {stats.weightHistory && stats.weightHistory.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>⚖️ Weight Progress</Text>

              <View style={styles.statGrid}>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Current Weight</Text>
                  <Text style={styles.statValue}>
                    {stats.weightHistory[0].weight}
                  </Text>
                  <Text style={styles.statSubtext}>
                    {stats.weightHistory[0].weight_unit}
                  </Text>
                </View>

                {stats.weightHistory.length > 1 && (
                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Total Change</Text>
                    <Text
                      style={[
                        styles.statValue,
                        stats.weightChange < 0
                          ? styles.positive
                          : styles.negative,
                      ]}
                    >
                      {stats.weightChange > 0 ? "+" : ""}
                      {stats.weightChange.toFixed(1)}
                    </Text>
                    <Text style={styles.statSubtext}>
                      {stats.weightHistory[0].weight_unit}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Quick Tips */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>💡 Quick Tips</Text>
            <View style={styles.tipBox}>
              <Ionicons name="checkmark-circle" size={18} color={SAGE_GREEN} />
              <Text style={styles.tipText}>
                You logged {stats.foodLogsCount} meals this period
              </Text>
            </View>
            <View style={styles.tipBox}>
              <Ionicons name="checkmark-circle" size={18} color={SAGE_GREEN} />
              <Text style={styles.tipText}>
                Completed {stats.workoutsCount} workouts
              </Text>
            </View>
            <View style={styles.tipBox}>
              <Ionicons name="checkmark-circle" size={18} color={SAGE_GREEN} />
              <Text style={styles.tipText}>
                Great job tracking your health! Keep it up 🎯
              </Text>
            </View>
          </View>
        </>
      )}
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
  periodSelector: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: CHARCOAL,
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  periodButtonActive: {
    backgroundColor: SAGE_GREEN + "20",
    borderColor: SAGE_GREEN,
  },
  periodText: {
    textAlign: "center",
    color: MUTED_TEXT,
    fontWeight: "600",
    fontSize: 13,
  },
  periodTextActive: {
    color: SAGE_GREEN,
  },
  loadingContainer: {
    paddingVertical: 80,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: CHARCOAL,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: LIGHT_TEXT,
    marginBottom: 16,
  },
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    minWidth: "48%",
    backgroundColor: DEEP_NAVY,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: SAGE_GREEN + "20",
    alignItems: "center",
  },
  statLabel: {
    fontSize: 11,
    color: MUTED_TEXT,
    marginBottom: 6,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: SAGE_GREEN,
  },
  statSubtext: {
    fontSize: 10,
    color: MUTED_TEXT,
    marginTop: 4,
  },
  positive: {
    color: "#4CAF50",
  },
  negative: {
    color: "#FF6B6B",
  },
  macroBreakdown: {
    gap: 8,
  },
  macroBar: {
    height: 8,
    backgroundColor: "#2A3142",
    borderRadius: 4,
    overflow: "hidden",
  },
  macroFill: {
    height: "100%",
    borderRadius: 4,
  },
  tipBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: SAGE_GREEN + "10",
    borderRadius: 8,
    marginBottom: 10,
  },
  tipText: {
    flex: 1,
    color: LIGHT_TEXT,
    fontSize: 13,
    lineHeight: 18,
  },
});
