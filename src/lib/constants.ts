import type {
  EquipmentType,
  GoalType,
  MacroSet,
  TimeAvailable,
  UserProfile,
} from "@/types/domain";

export const APP_NAME = "MacroChef 2.0";

export const GOAL_MACRO_PRESETS: Record<GoalType, MacroSet> = {
  build_muscle: { calories: 2800, protein: 190, carbs: 290, fat: 78 },
  lose_fat: { calories: 1900, protein: 165, carbs: 155, fat: 63 },
  maintain: { calories: 2300, protein: 150, carbs: 230, fat: 75 },
  specific_diet: { calories: 2200, protein: 160, carbs: 180, fat: 85 },
};

export const TIME_BUDGET_MINUTES: Record<TimeAvailable, number> = {
  "15min": 15,
  "30min": 30,
  "1hr": 60,
  meal_prep: 90,
};

export const EQUIPMENT_OPTIONS: Array<{ value: EquipmentType; label: string }> = [
  { value: "stove", label: "Stove / Oven" },
  { value: "microwave", label: "Microwave" },
  { value: "instant_pot", label: "Instant Pot" },
  { value: "air_fryer", label: "Air Fryer" },
  { value: "slow_cooker", label: "Slow Cooker" },
  { value: "grill", label: "Grill" },
];

export const COMMON_INGREDIENTS = [
  { name: "Chicken breast", unit: "piece", defaultAmount: 2 },
  { name: "Ground beef", unit: "lb", defaultAmount: 1 },
  { name: "Eggs", unit: "piece", defaultAmount: 12 },
  { name: "Rice", unit: "cup", defaultAmount: 2 },
  { name: "Pasta", unit: "oz", defaultAmount: 16 },
  { name: "Spinach", unit: "oz", defaultAmount: 5 },
  { name: "Broccoli", unit: "cup", defaultAmount: 2 },
  { name: "Avocado", unit: "piece", defaultAmount: 2 },
  { name: "Olive oil", unit: "tbsp", defaultAmount: 10 },
  { name: "Garlic", unit: "clove", defaultAmount: 6 },
  { name: "Onion", unit: "piece", defaultAmount: 2 },
  { name: "Tomato", unit: "piece", defaultAmount: 4 },
];

export const DEFAULT_PROFILE: UserProfile = {
  id: "local-user",
  name: "Chef",
  goal: "build_muscle",
  specificDiet: null,
  dailyMacros: GOAL_MACRO_PRESETS.build_muscle,
  timeAvailable: "30min",
  eatingPattern: "weekly_rotation",
  skillLevel: "comfortable",
  householdSize: 1,
  macroTolerance: 10,
  notificationsEnabled: true,
  equipment: ["stove", "microwave"],
  restrictions: [],
  streakDays: 0,
  totalRecipesMade: 0,
  lastActivityDate: null,
  budgetConscious: false,
  onboardingCompleted: false,
};

export const DIFFICULTY_ORDER = {
  beginner: 1,
  comfortable: 2,
  advanced: 3,
} as const;

export const MILESTONES = [
  { days: 3, message: "3-day streak! You're building a habit 💪", badge: "3_day_warrior" },
  { days: 7, message: "Full week! This is becoming second nature 🔥", badge: "week_warrior" },
  { days: 14, message: "2 weeks strong! You're unstoppable 🚀", badge: "fortnight_champion" },
  { days: 30, message: "30 days! This is a lifestyle now 🏆", badge: "month_master" },
  { days: 90, message: "90 days! You're in the top 1% 👑", badge: "quarter_king" },
] as const;
