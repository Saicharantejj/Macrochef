export interface UserProfile {
  id: string;
  created_at?: string;
  goal?: string;
  specific_diet?: string;
  daily_calories?: number;
  daily_protein?: number;
  daily_carbs?: number;
  daily_fat?: number;
  time_available?: string;
  eating_pattern?: string;
  skill_level?: string;
  household_size?: number;
  macro_tolerance?: number;
  notifications_enabled?: boolean;
  streak_days?: number;
  total_recipes_made?: number;
  last_activity_date?: string;
}

export interface Recipe {
  id: string;
  created_at?: string;
  name: string;
  description?: string;
  image_url?: string;
  cook_time_minutes?: number;
  difficulty?: string;
  servings?: number;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  instructions?: unknown;
  cuisine_type?: string;
  meal_type?: string;
  tags?: string[];
  equipment_needed?: string[];
  times_made?: number;
  avg_rating?: number;
  total_ratings?: number;
}

export interface RecipeIngredient {
  id: string;
  recipe_id: string;
  ingredient_name: string;
  amount: number;
  unit: string;
  optional?: boolean;
  calories_per_unit?: number;
  protein_per_unit?: number;
  carbs_per_unit?: number;
  fat_per_unit?: number;
}

export interface InventoryItem {
  id: string;
  user_id: string;
  ingredient_name: string;
  amount: number;
  unit: string;
  added_date?: string;
  expiry_date?: string;
  is_staple: boolean;
}

export interface DailyCheckin {
  id: string;
  user_id: string;
  checkin_date: string;
  followed_plan?: boolean;
  reason_not_followed?: string;
  macros_hit?: boolean;
  calories_consumed?: number;
  protein_consumed?: number;
  carbs_consumed?: number;
  fat_consumed?: number;
  created_at?: string;
}

export interface UserRecipeLog {
  id: string;
  user_id: string;
  recipe_id: string;
  made_date: string;
  completed: boolean;
  skip_reason?: string;
  skip_reason_note?: string;
  rating?: number;
  created_at?: string;
}

export interface UserRotation {
  user_id: string;
  recipe_id: string;
  times_made?: number;
  last_made_date?: string;
  avg_rating?: number;
  added_to_rotation_at?: string;
}

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}
