import React, { useEffect, useState } from "react";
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
import { useAppStore } from "../store/appStore";
import type { UserProfile, DailyCheckin } from "../types/domain";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const MUTED_GOLD = "#C4A574";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";

export default function DashboardScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [todayCheckin, setTodayCheckin] = useState<DailyCheckin | null>(null);
  const [loading, setLoading] = useState(true);
  const { appStore } = useAppStore();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      // Load user profile
      const { data: profileData, error: profileError } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (!profileError && profileData) {
        setProfile(profileData);
      }

      // Load today's check-in
      const today = new Date().toISOString().split("T")[0];
      const { data: checkinData } = await supabase
        .from("daily_checkins")
        .select("*")
        .eq("user_id", session.user.id)
        .eq("checkin_date", today)
        .single();

      if (checkinData) {
        setTodayCheckin(checkinData);
      }
    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={SAGE_GREEN} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Header with logout */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back</Text>
          <Text style={styles.userName}>{profile?.goal || "MacroChef"}</Text>
        </View>
        <TouchableOpacity
          onPress={handleLogout}
          style={styles.logoutButton}
        >
          <Ionicons name="log-out" size={20} color={LIGHT_TEXT} />
        </TouchableOpacity>
      </View>

      {/* Streak Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="flame" size={24} color={MUTED_GOLD} />
          <Text style={styles.cardTitle}>Streak</Text>
        </View>
        <Text style={styles.streakNumber}>{profile?.streak_days || 0}</Text>
        <Text style={styles.streakLabel}>days in a row</Text>
      </View>

      {/* Macros Card */}
      {todayCheckin ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Today's Macros</Text>
          <View style={styles.macrosGrid}>
            <View style={styles.macroItem}>
              <Text style={styles.macroLabel}>Calories</Text>
              <Text style={styles.macroValue}>
                {todayCheckin.calories_consumed || 0}
              </Text>
              <Text style={styles.macroTarget}>
                / {profile?.daily_calories || 0}
              </Text>
            </View>
            <View style={styles.macroItem}>
              <Text style={styles.macroLabel}>Protein</Text>
              <Text style={styles.macroValue}>
                {todayCheckin.protein_consumed || 0}g
              </Text>
              <Text style={styles.macroTarget}>
                / {profile?.daily_protein || 0}g
              </Text>
            </View>
            <View style={styles.macroItem}>
              <Text style={styles.macroLabel}>Carbs</Text>
              <Text style={styles.macroValue}>
                {todayCheckin.carbs_consumed || 0}g
              </Text>
              <Text style={styles.macroTarget}>
                / {profile?.daily_carbs || 0}g
              </Text>
            </View>
            <View style={styles.macroItem}>
              <Text style={styles.macroLabel}>Fat</Text>
              <Text style={styles.macroValue}>
                {todayCheckin.fat_consumed || 0}g
              </Text>
              <Text style={styles.macroTarget}>
                / {profile?.daily_fat || 0}g
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>No check-in yet</Text>
          <Text style={styles.cardSubtext}>
            Log your meals to see your macros
          </Text>
        </View>
      )}

      {/* Quick Stats */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Stats</Text>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Recipes Made</Text>
          <Text style={styles.statValue}>{profile?.total_recipes_made || 0}</Text>
        </View>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Household Size</Text>
          <Text style={styles.statValue}>{profile?.household_size || 1}</Text>
        </View>
      </View>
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
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: DEEP_NAVY,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  greeting: {
    fontSize: 14,
    color: MUTED_TEXT,
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: "700",
    color: LIGHT_TEXT,
  },
  logoutButton: {
    padding: 8,
  },
  card: {
    backgroundColor: CHARCOAL,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: LIGHT_TEXT,
    marginLeft: 8,
  },
  cardSubtext: {
    fontSize: 14,
    color: MUTED_TEXT,
    marginTop: 8,
  },
  streakNumber: {
    fontSize: 48,
    fontWeight: "700",
    color: MUTED_GOLD,
  },
  streakLabel: {
    fontSize: 14,
    color: MUTED_TEXT,
    marginTop: 4,
  },
  macrosGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 12,
  },
  macroItem: {
    flex: 1,
    minWidth: "48%",
    backgroundColor: DEEP_NAVY,
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  macroLabel: {
    fontSize: 12,
    color: MUTED_TEXT,
    marginBottom: 4,
  },
  macroValue: {
    fontSize: 20,
    fontWeight: "700",
    color: SAGE_GREEN,
  },
  macroTarget: {
    fontSize: 12,
    color: MUTED_TEXT,
    marginTop: 2,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2A3142",
  },
  statLabel: {
    fontSize: 14,
    color: MUTED_TEXT,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "600",
    color: LIGHT_TEXT,
  },
});
