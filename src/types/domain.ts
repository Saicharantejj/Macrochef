export type GoalType =
  | "build_muscle"
  | "lose_fat"
  | "maintain"
  | "specific_diet";

export type SpecificDiet = "keto" | "vegan" | "paleo" | null;

export type TimeAvailable = "15min" | "30min" | "1hr" | "meal_prep";

export type EatingPattern =
  | "same_daily"
  | "weekly_rotation"
  | "variety"
  | "spontaneous";

export type SkillLevel = "beginner" | "comfortable" | "advanced";

export type RestrictionType = "allergy" | "religious" | "preference";

export type CuisineType =
  | "asian"
  | "mexican"
  | "mediterranean"
  | "american"
  | "italian";

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export type RecipeDifficulty = "beginner" | "comfortable" | "advanced";

export type EquipmentType =
  | "stove"
  | "microwave"
  | "instant_pot"
  | "air_fryer"
  | "slow_cooker"
  | "grill";

export interface MacroSet {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface UserRestriction {
  restrictionType: RestrictionType;
  restrictionValue: string;
}

export interface UserProfile {
  id: string;
  name: string;
  goal: GoalType;
  specificDiet: SpecificDiet;
  dailyMacros: MacroSet;
  timeAvailable: TimeAvailable;
  eatingPattern: EatingPattern;
  skillLevel: SkillLevel;
  householdSize: number;
  macroTolerance: number;
  notificationsEnabled: boolean;
  equipment: EquipmentType[];
  restrictions: UserRestriction[];
  streakDays: number;
  totalRecipesMade: number;
  lastActivityDate: string | null;
  budgetConscious: boolean;
  onboardingCompleted: boolean;
}

export interface RecipeIngredient {
  name: string;
  amount: number;
  unit: string;
  optional?: boolean;
}

export interface RecipeInstruction {
  step: number;
  text: string;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  cookTimeMinutes: number;
  difficulty: RecipeDifficulty;
  servings: number;
  macros: MacroSet;
  ingredients: RecipeIngredient[];
  instructions: RecipeInstruction[];
  cuisineType: CuisineType;
  mealType: MealType;
  tags: string[];
  equipmentNeeded: EquipmentType[];
  imageUrl?: string;
}

export interface InventoryItem {
  id: string;
  ingredientName: string;
  amount: number;
  unit: string;
  isStaple: boolean;
  addedDate: string;
}

export interface UserRecipeLog {
  id: string;
  userId: string;
  recipeId: string;
  madeDate: string;
  completed: boolean;
  rating?: number;
  skipReason?: "too_tired" | "no_time" | "missing_ingredients" | "other";
  skipReasonNote?: string;
}

export interface BehaviorFrequency {
  name: string;
  frequency: number;
}

export interface DayPattern {
  [key: string]: "quick" | "normal" | "flexible";
}

export interface BehaviorPattern {
  favoriteProteins: BehaviorFrequency[];
  favoriteCuisines: BehaviorFrequency[];
  avgCookTimeMinutes: number;
  dayPatterns: DayPattern;
  repeatRate: number;
}

export interface RecipeScore {
  recipeId: string;
  score: number;
  reasons: string[];
}

export interface DailyCheckin {
  id: string;
  checkinDate: string;
  followedPlan: "yes" | "mostly" | "nope";
  reasonNotFollowed?: string;
  macrosHit: boolean;
}

export interface WeekPlanAssignment {
  date: string;
  recipeId: string;
}

export interface GroceryListItem {
  id: string;
  name: string;
  amount: number;
  unit: string;
  checked: boolean;
  estimatedPrice?: number;
}

export interface GroceryList {
  id: string;
  name: string;
  createdDate: string;
  status: "pending" | "shopped" | "cancelled";
  items: GroceryListItem[];
  estimatedCost: number;
}

export interface DailyMacroSnapshot {
  date: string;
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
  macrosHit: boolean;
}

export interface StreakMilestone {
  days: number;
  message: string;
  badge: string;
}
