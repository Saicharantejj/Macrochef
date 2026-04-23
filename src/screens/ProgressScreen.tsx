import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";
import type { DailyCheckin, UserProfile } from "../types/domain";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const MUTED_GOLD = "#C4A574";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";

export default function ProgressScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [checkins, setCheckins] = useState<DailyCheckin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProgressData();
  }, []);

  const loadProgressData = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      // Load profile
      const { data: profileData } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (profileData) setProfile(profileData);

      // Load last 7 days of check-ins
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const startDate = sevenDaysAgo.toISOString().split("T")[0];

      const { data: checkinData } = await supabase
        .from("daily_checkins")
        .select("*")
        .eq("user_id", session.user.id)
        .gte("checkin_date", startDate)
        .order("checkin_date", { ascending: false });

      if (checkinData) setCheckins(checkinData);
    } catch (error) {
      console.error("Error loading progress:", error);
    } finally {
      setLoading(false);
    }
  };

  const avgCalories = Math.round(
    checkins.reduce((sum, c) => sum + (c.calories_consumed || 0), 0) /
      checkins.length
  );
  const avgProtein = Math.round(
    checkins.reduce((sum, c) => sum + (c.protein_consumed || 0), 0) /
      checkins.length
  );
  const followedDays = checkins.filter((c) => c.followed_plan).length;
  const macrosHitDays = checkins.filter((c) => c.macros_hit).length;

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
      <Text style={styles.title}>Your Progress</Text>

      {/* Weekly Stats */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Last 7 Days</Text>

        <View style={styles.statGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Avg Calories</Text>
            <Text style={styles.statValue}>{avgCalories}</Text>
            <Text style={styles.statTarget}>
              Goal: {profile?.daily_calories || 0}
            </Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Avg Protein</Text>
            <Text style={styles.statValue}>{avgProtein}g</Text>
            <Text style={styles.statTarget}>
              Goal: {profile?.daily_protein || 0}g
            </Text>
          </View>
        </View>

        <View style={styles.statRow}>
          <Ionicons name="checkmark-circle" size={20} color={SAGE_GREEN} />
          <Text style={styles.statRowText}>
            Followed plan: {followedDays}/{checkins.length} days
          </Text>
        </View>

        <View style={styles.statRow}>
          <Ionicons name="target" size={20} color={MUTED_GOLD} />
          <Text style={styles.statRowText}>
            Macros hit: {macrosHitDays}/{checkins.length} days
          </Text>
        </View>
      </View>

      {/* Recent Check-ins */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recent Check-ins</Text>

        {checkins.length > 0 ? (
          checkins.slice(0, 7).map((checkin) => (
            <View key={checkin.id} style={styles.checkinRow}>
              <View>
                <Text style={styles.checkinDate}>{checkin.checkin_date}</Text>
                <Text style={styles.checkinMacro}>
                  {checkin.calories_consumed} cal • {checkin.protein_consumed}g
                  P
                </Text>
              </View>
              <View style={styles.checkinBadges}>
                {checkin.followed_plan ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>✓ Plan</Text>
                  </View>
                ) : null}
                {checkin.macros_hit ? (
                  <View style={[styles.badge, styles.badgeGold]}>
                    <Text style={styles.badgeText}>✓ Macros</Text>
                  </View>
                ) : null}
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No check-ins yet. Start logging!</Text>
        )}
      </View>

      {/* Consistency Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Consistency</Text>
        <View style={styles.consistencyBox}>
          <Text style={styles.consistencyLabel}>Check-in Streak</Text>
          <Text style={styles.consistencyValue}>
            {profile?.streak_days || 0} days
          </Text>
          <Text style={styles.consistencySubtext}>Keep it going! 🔥</Text>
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
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: LIGHT_TEXT,
    marginBottom: 12,
  },
  statGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: DEEP_NAVY,
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  statLabel: {
    fontSize: 12,
    color: MUTED_TEXT,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    color: SAGE_GREEN,
    marginBottom: 2,
  },
  statTarget: {
    fontSize: 11,
    color: MUTED_TEXT,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: "#2A3142",
  },
  statRowText: {
    color: LIGHT_TEXT,
    fontSize: 14,
  },
  checkinRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2A3142",
  },
  checkinDate: {
    color: LIGHT_TEXT,
    fontSize: 14,
    fontWeight: "600",
  },
  checkinMacro: {
    color: MUTED_TEXT,
    fontSize: 12,
    marginTop: 4,
  },
  checkinBadges: {
    flexDirection: "row",
    gap: 6,
  },
  badge: {
    backgroundColor: SAGE_GREEN,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeGold: {
    backgroundColor: MUTED_GOLD,
  },
  badgeText: {
    color: "#FFF",
    fontSize: 11,
    fontWeight: "600",
  },
  emptyText: {
    color: MUTED_TEXT,
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 16,
  },
  consistencyBox: {
    backgroundColor: DEEP_NAVY,
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    borderWidth: 2,
    borderColor: SAGE_GREEN,
  },
  consistencyLabel: {
    fontSize: 14,
    color: MUTED_TEXT,
    marginBottom: 8,
  },
  consistencyValue: {
    fontSize: 32,
    fontWeight: "700",
    color: SAGE_GREEN,
  },
  consistencySubtext: {
    fontSize: 12,
    color: MUTED_TEXT,
    marginTop: 4,
  },
});
