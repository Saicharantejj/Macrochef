"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";
import type {
  InventoryItem,
  Recipe,
  UserProfile,
  DailyCheckin,
} from "@/types/domain";

/**
 * Save or update user profile in Supabase
 */
export async function saveUserProfile(
  profile: Partial<UserProfile>,
): Promise<void> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) throw new Error("Supabase not configured");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const {
    name,
    goal,
    specificDiet,
    dailyMacros,
    timeAvailable,
    eatingPattern,
    skillLevel,
    householdSize,
    macroTolerance,
    notificationsEnabled,
    equipment,
    restrictions,
    streakDays,
    totalRecipesMade,
    lastActivityDate,
    budgetConscious,
  } = profile;

  // Save basic profile
  const { error: profileError } = await supabase
    .from("user_profiles")
    .upsert({
      id: user.id,
      goal,
      specific_diet: specificDiet,
      daily_calories: dailyMacros?.calories,
      daily_protein: dailyMacros?.protein,
      daily_carbs: dailyMacros?.carbs,
      daily_fat: dailyMacros?.fat,
      time_available: timeAvailable,
      eating_pattern: eatingPattern,
      skill_level: skillLevel,
      household_size: householdSize,
      macro_tolerance: macroTolerance,
      notifications_enabled: notificationsEnabled,
      streak_days: streakDays,
      total_recipes_made: totalRecipesMade,
      last_activity_date: lastActivityDate,
    });

  if (profileError) throw profileError;

  // Save equipment
  if (equipment && equipment.length > 0) {
    const { error: equipError } = await supabase
      .from("user_equipment")
      .delete()
      .eq("user_id", user.id);
    if (equipError) throw equipError;

    const { error: insertEquipError } = await supabase
      .from("user_equipment")
      .insert(equipment.map((eq) => ({ user_id: user.id, equipment: eq })));
    if (insertEquipError) throw insertEquipError;
  }

  // Save restrictions
  if (restrictions && restrictions.length > 0) {
    const { error: restrictError } = await supabase
      .from("user_restrictions")
      .delete()
      .eq("user_id", user.id);
    if (restrictError) throw restrictError;

    const { error: insertRestrError } = await supabase
      .from("user_restrictions")
      .insert(
        restrictions.map((r) => ({
          user_id: user.id,
          restriction_type: r.restrictionType,
          restriction_value: r.restrictionValue,
        })),
      );
    if (insertRestrError) throw insertRestrError;
  }
}

/**
 * Load user profile from Supabase
 */
export async function loadUserProfile(): Promise<Partial<UserProfile> | null> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile, error } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) {
    console.error("Failed to load profile:", error);
    return null;
  }

  if (!profile) return null;

  // Load equipment
  const { data: equipment } = await supabase
    .from("user_equipment")
    .select("equipment")
    .eq("user_id", user.id);

  // Load restrictions
  const { data: restrictions } = await supabase
    .from("user_restrictions")
    .select("restriction_type, restriction_value")
    .eq("user_id", user.id);

  return {
    id: profile.id,
    name: profile.name,
    goal: profile.goal,
    specificDiet: profile.specific_diet,
    dailyMacros: {
      calories: profile.daily_calories,
      protein: profile.daily_protein,
      carbs: profile.daily_carbs,
      fat: profile.daily_fat,
    },
    timeAvailable: profile.time_available,
    eatingPattern: profile.eating_pattern,
    skillLevel: profile.skill_level,
    householdSize: profile.household_size,
    macroTolerance: profile.macro_tolerance,
    notificationsEnabled: profile.notifications_enabled,
    streakDays: profile.streak_days,
    totalRecipesMade: profile.total_recipes_made,
    lastActivityDate: profile.last_activity_date,
    equipment: equipment?.map((e) => e.equipment) ?? [],
    restrictions:
      restrictions?.map((r) => ({
        restrictionType: r.restriction_type,
        restrictionValue: r.restriction_value,
      })) ?? [],
  };
}

/**
 * Add ingredient to user inventory
 */
export async function addInventoryItem(
  item: Omit<InventoryItem, "id" | "addedDate">,
): Promise<InventoryItem> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) throw new Error("Supabase not configured");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("user_inventory")
    .insert({
      user_id: user.id,
      ingredient_name: item.ingredientName,
      amount: item.amount,
      unit: item.unit,
      is_staple: item.isStaple,
      added_date: new Date().toISOString().split("T")[0],
    })
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    ingredientName: data.ingredient_name,
    amount: data.amount,
    unit: data.unit,
    isStaple: data.is_staple,
    addedDate: data.added_date,
  };
}

/**
 * Update inventory item amount
 */
export async function updateInventoryItem(
  id: string,
  amount: number,
): Promise<void> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) throw new Error("Supabase not configured");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("user_inventory")
    .update({ amount })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw error;
}

/**
 * Remove inventory item
 */
export async function removeInventoryItem(id: string): Promise<void> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) throw new Error("Supabase not configured");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("user_inventory")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw error;
}

/**
 * Load user inventory
 */
export async function loadInventory(): Promise<InventoryItem[]> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("user_inventory")
    .select("*")
    .eq("user_id", user.id);

  if (error) {
    console.error("Failed to load inventory:", error);
    return [];
  }

  return (
    data?.map((item) => ({
      id: item.id,
      ingredientName: item.ingredient_name,
      amount: item.amount,
      unit: item.unit,
      isStaple: item.is_staple,
      addedDate: item.added_date,
    })) ?? []
  );
}

/**
 * Log recipe as made
 */
export async function logRecipeMade(recipe: Recipe): Promise<void> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) throw new Error("Supabase not configured");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("user_recipe_log").insert({
    user_id: user.id,
    recipe_id: recipe.id,
    made_date: new Date().toISOString().split("T")[0],
    completed: true,
  });

  if (error) throw error;
}

/**
 * Load recipe logs
 */
export async function loadRecipeLogs() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("user_recipe_log")
    .select("*")
    .eq("user_id", user.id);

  if (error) {
    console.error("Failed to load recipe logs:", error);
    return [];
  }

  return (
    data?.map((log) => ({
      id: log.id,
      userId: log.user_id,
      recipeId: log.recipe_id,
      madeDate: log.made_date,
      completed: log.completed,
      rating: log.rating,
      skipReason: log.skip_reason,
      skipReasonNote: log.skip_reason_note,
    })) ?? []
  );
}

/**
 * Submit daily check-in
 */
export async function submitDailyCheckin(
  checkin: Omit<DailyCheckin, "id" | "checkinDate">,
): Promise<void> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) throw new Error("Supabase not configured");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const today = new Date().toISOString().split("T")[0];

  const { error } = await supabase.from("daily_checkins").upsert({
    user_id: user.id,
    checkin_date: today,
    followed_plan: checkin.followedPlan === "yes",
    macros_hit: checkin.macrosHit,
    reason_not_followed: checkin.reasonNotFollowed,
  });

  if (error) throw error;
}

/**
 * Load check-ins
 */
export async function loadCheckins() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("daily_checkins")
    .select("*")
    .eq("user_id", user.id);

  if (error) {
    console.error("Failed to load checkins:", error);
    return [];
  }

  return (
    data?.map((c) => ({
      id: c.id,
      checkinDate: c.checkin_date,
      followedPlan: (c.followed_plan ? "yes" : "nope") as "yes" | "mostly" | "nope",
      macrosHit: c.macros_hit,
      reasonNotFollowed: c.reason_not_followed,
    })) ?? []
  );
}
