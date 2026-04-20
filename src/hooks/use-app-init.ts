"use client";

import { useEffect, useRef } from "react";
import {
  loadUserProfile,
  loadInventory,
  loadRecipeLogs,
  loadCheckins,
  saveUserProfile,
  submitDailyCheckin,
  logRecipeMade,
} from "@/app/actions";
import { setupNotifications, checkAndSendPendingNotifications } from "@/lib/notifications";
import { useAppStore } from "@/store/app-store";
import type { UserProfile, InventoryItem, UserRecipeLog, DailyCheckin } from "@/types/domain";

const SYNC_DEBOUNCE_MS = 1000; // Wait 1s before syncing to avoid spam
const NOTIFICATION_CHECK_INTERVAL_MS = 60000; // Check every minute for pending notifications

/**
 * Initialize app by loading data from Supabase and setting up sync
 */
export function useAppInit() {
  const initRef = useRef(false);
  const syncTimerRef = useRef<NodeJS.Timeout | null>(null);

  const setProfile = useAppStore((state) => state.setProfile);
  const {
    profile,
    inventory,
    recipeLogs,
    checkins,
    completeOnboarding,
  } = useAppStore((state) => ({
    profile: state.profile,
    inventory: state.inventory,
    recipeLogs: state.recipeLogs,
    checkins: state.checkins,
    completeOnboarding: state.completeOnboarding,
  }));

  // Load data from Supabase and setup notifications on mount
  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    const loadData = async () => {
      try {
        // Load profile
        const loadedProfile = await loadUserProfile();
        if (loadedProfile) {
          setProfile(loadedProfile);
        }

        // Load inventory
        const loadedInventory = await loadInventory();
        if (loadedInventory.length > 0) {
          useAppStore.setState({ inventory: loadedInventory });
        }

        // Load recipe logs
        const loadedLogs = await loadRecipeLogs();
        if (loadedLogs.length > 0) {
          useAppStore.setState({ recipeLogs: loadedLogs });
        }

        // Load checkins
        const loadedCheckins = await loadCheckins();
        if (loadedCheckins.length > 0) {
          useAppStore.setState({ checkins: loadedCheckins });
        }

        // Setup notifications
        await setupNotifications();

        // Start periodic check for pending notifications
        const notificationInterval = setInterval(() => {
          checkAndSendPendingNotifications();
        }, NOTIFICATION_CHECK_INTERVAL_MS);

        // Cleanup interval on unmount
        return () => clearInterval(notificationInterval);
      } catch (error) {
        console.error("Failed to load app data:", error);
        // Silently fail - use local data
      }
    };

    const cleanup = loadData();
    return () => {
      cleanup?.then((fn) => fn?.());
    };
  }, []);

  // Sync profile changes to Supabase (debounced)
  useEffect(() => {
    if (!profile.onboardingCompleted) return;

    const syncProfile = async () => {
      try {
        await saveUserProfile(profile);
      } catch (error) {
        console.error("Failed to sync profile:", error);
      }
    };

    // Clear existing timer
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
    }

    // Set new timer
    syncTimerRef.current = setTimeout(() => {
      syncProfile();
    }, SYNC_DEBOUNCE_MS);

    return () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
    };
  }, [profile]);

  // Sync inventory changes to Supabase
  // Note: This is a simplified version. For production, track individual add/update/delete operations
  useEffect(() => {
    if (!profile.onboardingCompleted) return;

    const syncInventory = async () => {
      try {
        // In a real app, you'd track individual operations
        // For now, this is just a placeholder
        // Individual addInventory, updateInventory, removeInventory are called directly
      } catch (error) {
        console.error("Failed to sync inventory:", error);
      }
    };

    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
    }

    syncTimerRef.current = setTimeout(() => {
      syncInventory();
    }, SYNC_DEBOUNCE_MS);

    return () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
    };
  }, [inventory, profile.onboardingCompleted]);

  // Sync checkins to Supabase
  useEffect(() => {
    const syncCheckins = async () => {
      const latestCheckin = checkins[checkins.length - 1];
      if (!latestCheckin) return;

      try {
        await submitDailyCheckin({
          followedPlan: latestCheckin.followedPlan,
          macrosHit: latestCheckin.macrosHit,
          reasonNotFollowed: latestCheckin.reasonNotFollowed,
        });
      } catch (error) {
        console.error("Failed to sync checkin:", error);
      }
    };

    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
    }

    syncTimerRef.current = setTimeout(() => {
      syncCheckins();
    }, SYNC_DEBOUNCE_MS);

    return () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
    };
  }, [checkins]);
}
