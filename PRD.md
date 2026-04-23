# MacroChef - Product Requirements Document (PRD)

## Executive Summary

MacroChef is a React Native mobile application that combines AI-powered meal planning with comprehensive nutrition and fitness tracking. It functions like a fusion of MyFitnessPal (nutrition tracking) and meal planning apps, allowing users to plan weekly meals, track daily food intake, log workouts, monitor weight progress, and view detailed analytics.

---

## 1. Product Overview

### 1.1 Vision
Provide a unified platform where users can discover personalized recipes, plan weekly meals, track nutrition, log workouts, and monitor fitness progress—all tailored to their dietary preferences and fitness goals.

### 1.2 Target Users
- Fitness enthusiasts and gym-goers
- People managing dietary restrictions (vegan, vegetarian, keto, low-carb)
- Individuals tracking weight loss or muscle gain goals
- People seeking meal planning with automated shopping lists

### 1.3 Key Differentiators
- Personalized recipe recommendations based on fitness goal + diet type + cuisine preference
- Integrated meal planning → shopping list → food logging workflow
- Clean, modern dark UI with sage green accent color
- Strict diet type filtering (e.g., vegan recipes never show animal products)
- Auto-fill food macros from searchable food database

---

## 2. Core Features

### 2.1 Authentication & Onboarding
**Supabase email/password authentication**
- Sign up / Log in
- 4-step onboarding flow:
  1. Select fitness goal (lose_weight, gain_muscle, maintain, general_health)
  2. Select diet type (omnivore, vegetarian, vegan, keto, low_carb)
  3. Select cooking time preference (quick, moderate, plenty)
  4. Select preferred cuisines (Italian, Asian, Mexican, American, Mediterranean, Indian)

**Stores in:** `user_profiles` table

---

### 2.2 Meal Planning & Recipes
**Recipe Database:**
- 30,000 recipes (1,000 per cuisine × 6 cuisines × 5 diet types)
- Stored in local SQLite database (expo-sqlite)
- Seeded from recipes.json
- Schema: id, name, cuisine, calories, protein, carbs, fat, ingredients, instructions, time, difficulty, tags

**Meal Planner Screen:**
- Shows 30+ recipe recommendations based on user preferences
- Filters strictly by diet type (vegan → no animal products)
- Scores recipes based on fitness goal (high protein for muscle gain, low cal for weight loss)
- Users select 7+ recipes for their weekly meal plan
- Selection count shown in "Selected: X" header

**Recipe Details:**
- Name, cuisine, macros (calories, protein, carbs, fat)
- Cooking time, difficulty level
- Ingredients list
- Instructions
- Match score percentage

---

### 2.3 Shopping Lists
**Grocery List Screen:**
- Auto-generates from selected recipes
- Intelligently extracts ingredients based on recipe names
- Fallback: generates realistic ingredients based on macros (high protein → add protein sources)
- Displays: ingredient name, serving size, quantity across recipes
- Checkbox to mark items as purchased
- Example items: "Chicken Breast (500g)", "Basmati Rice (2 cups)", "Fresh Spinach (200g)"

---

### 2.4 Food Logging & Nutrition Tracking
**FoodLoggingScreen:**
- Daily food log with date navigation (Previous/Next day buttons)
- **Food Search Feature:**
  - Searchable food database (fallback: 12 common foods pre-loaded)
  - Auto-fills calories, protein, carbs, fat when food selected
  - Common foods: chicken, salmon, rice, broccoli, eggs, oats, banana, yogurt, etc.
- Manual entry for food name, calories, protein, carbs, fat
- Meal type selector: breakfast, lunch, dinner, snack
- Daily macro summary showing totals vs. goals (default: 2000 cal, 150g protein, 200g carbs, 65g fat)
- Delete food entries
- Real-time totals update as items added

---

### 2.5 Workout Logging
**WorkoutLoggingScreen:**
- Pre-built exercise selector with 8 common exercises:
  - Running (10 cal/min), Cycling (8 cal/min), Swimming (11 cal/min)
  - Weight Training (6 cal/min), Yoga (3 cal/min), HIIT (12 cal/min)
  - Walking (4 cal/min), Stretching (2 cal/min)
- Custom exercise option for unlisted exercises
- Input fields: duration (minutes), sets, reps, weight used (kg)
- Auto-calculates calories burned based on exercise type and duration
- Shows daily total calories burned
- Delete workout entries
- Stores in `workouts` table

---

### 2.6 Progress Tracking
**ProgressTrackingScreen:**
- Log daily weight with unit toggle (kg/lbs)
- Optional notes for each entry
- Calculates overall progress: total weight change, percentage change
- Direction indicator: ↑ (weight gain, red) or ↓ (weight loss, green)
- Session-by-session weight deltas with color coding
- Weight history with timestamps

---

### 2.7 Analytics & Reports
**ReportsScreen:**
- Time period filters: week, month, all time
- **Nutrition Summary:**
  - Total calories, average daily calories
  - Total/percentage breakdown: protein, carbs, fat
  - Visual macro breakdown bars (red=protein, yellow=carbs, green=fat)
  - Shows totals vs. daily goals
- **Fitness Summary:**
  - Calories burned, workout count
  - Average calories per workout
- **Weight Progress:**
  - Current weight, total weight change
  - Color-coded trend (green=loss, red=gain)
- **Quick Tips:**
  - Motivational messages based on logged activity

---

## 3. Database Schema

### 3.1 Supabase Tables

**user_profiles:**
```sql
id (UUID, PK)
fitness_goal (text) -- lose_weight, gain_muscle, maintain, general_health
diet_type (text) -- omnivore, vegetarian, vegan, keto, low_carb
cooking_time_preference (text)
preferred_cuisines (array)
onboarding_completed (boolean)
setup_complete (boolean)
```

**daily_macro_goals:**
```sql
id (UUID, PK)
user_id (UUID, FK)
daily_calories (integer)
daily_protein (decimal)
daily_carbs (decimal)
daily_fat (decimal)
created_at, updated_at (timestamp)
UNIQUE(user_id)
```

**food_logs:**
```sql
id (UUID, PK)
user_id (UUID, FK)
food_name (text)
serving_size (text)
quantity (decimal)
calories (integer)
protein (decimal)
carbs (decimal)
fat (decimal)
meal_type (text) -- breakfast, lunch, dinner, snack
logged_at (timestamp)
created_at (timestamp)
INDEX: user_id, logged_at
```

**user_progress:**
```sql
id (UUID, PK)
user_id (UUID, FK)
weight (decimal)
weight_unit (text) -- kg or lbs
body_measurements (jsonb) -- optional
progress_photos (text[]) -- optional
logged_at (timestamp)
created_at (timestamp)
notes (text)
INDEX: user_id
```

**workouts:**
```sql
id (UUID, PK)
user_id (UUID, FK)
exercise_name (text)
duration_minutes (integer)
calories_burned (integer)
sets (integer)
reps (integer)
weight_used (decimal)
notes (text)
logged_at (timestamp)
created_at (timestamp)
INDEX: user_id
```

**food_database:**
```sql
id (UUID, PK)
name (text)
barcode (text, UNIQUE)
serving_size (text)
serving_unit (text)
calories (integer)
protein (decimal)
carbs (decimal)
fat (decimal)
brand (text)
category (text)
created_at (timestamp)
```

### 3.2 Local SQLite Database
**recipes table:**
- Seeded from recipes.json on app first load
- Schema: id, name, cuisine, calories, protein, carbs, fat, ingredients, instructions, time, difficulty, tags
- 30,000 recipes total

---

## 4. Navigation Structure

### 4.1 Bottom Tab Navigation (5 Main Tabs)
1. **Home** - Dashboard overview
2. **Recipes** - Browse recipes with diet type filtering
3. **Food** - Log meals and track daily nutrition
4. **Workouts** - Log exercises and track calories burned
5. **Reports** - View analytics and progress

### 4.2 Onboarding Flow (Post-Sign Up)
1. Onboarding Screen (4-step preferences)
2. Meal Planner Selection Screen (choose 7+ recipes)
3. Grocery List Screen (review ingredients, can continue or skip)
4. Tutorial Screen (6-step feature walkthrough)
5. → Main app (5-tab navigation)

---

## 5. Design System

### 5.1 Color Palette
- **SAGE_GREEN:** #5A8A7A (primary accent)
- **DEEP_NAVY:** #0F1419 (main background)
- **CHARCOAL:** #1A1F2E (card/section background)
- **LIGHT_TEXT:** #F5F5F5 (primary text)
- **MUTED_TEXT:** #8B93A0 (secondary text)

### 5.2 Typography
- Font weights: 400, 500, 600, 700, 800
- Card-based UI with consistent 12px border radius
- Icons from Expo Vector Icons (Ionicons)

### 5.3 Layout Patterns
- ScrollView for vertical content
- Horizontal ScrollView for recipe selection
- Fixed footer buttons for CTAs (always visible)
- 24px horizontal padding on most screens
- Card-based layouts with subtle borders (#2A3142)

---

## 6. Diet Type Filtering Rules

### 6.1 Vegan (Strictest)
- **Must have:** "vegan" tag in recipe
- **Cannot contain:** Any meat, fish, dairy, eggs, butter, cream, yogurt, milk, paneer
- Keywords blocked: chicken, meat, fish, beef, pork, lamb, shrimp, seafood, cheese, butter, cream, paneer, milk, yogurt, egg, dairy

### 6.2 Vegetarian
- **Cannot contain:** Meat, fish, seafood
- **Allowed:** Dairy, eggs, butter, cream
- Keywords blocked: meat, chicken, fish, beef, pork, lamb, shrimp, seafood

### 6.3 Keto
- **Carbs:** ≤ 20g per serving
- No keyword restrictions

### 6.4 Low Carb
- **Carbs:** ≤ 30g per serving
- No keyword restrictions

### 6.5 Omnivore
- No restrictions

---

## 7. Technical Architecture

### 7.1 Stack
- **Frontend:** React Native + Expo
- **CLI:** Node.js + npm exec expo start
- **Backend:** Supabase (Auth + PostgreSQL)
- **Local Storage:** expo-sqlite (recipes database)
- **State Management:** React Hooks (useState, useEffect)
- **Navigation:** React Navigation (bottom-tabs, native-stack)
- **Icons:** Expo Vector Icons (Ionicons)
- **Utilities:** Custom utility functions (diet filtering, recipe generation)

### 7.2 Key Directories
```
src/
├── screens/
│   ├── AuthScreen.tsx
│   ├── DashboardScreen.tsx
│   ├── RecipesScreen.tsx
│   ├── FoodLoggingScreen.tsx
│   ├── WorkoutLoggingScreen.tsx
│   ├── ProgressTrackingScreen.tsx
│   ├── ReportsScreen.tsx
│   ├── OnboardingScreen.tsx
│   ├── MealPlannerSelectionScreen.tsx
│   ├── GroceryListScreen.tsx
│   └── TutorialScreen.tsx
├── lib/
│   ├── supabase.ts
│   ├── database.ts (SQLite initialization)
│   └── supabaseTables.sql
├── utils/
│   └── dietFiltering.ts (filtering logic)
├── types/
│   └── domain.ts
└── app/
    └── _layout.tsx (App.tsx main navigation)
```

### 7.3 Data Flow
1. **Auth** → Supabase (email/password)
2. **User Preferences** → user_profiles (Supabase)
3. **Recipes** → Local SQLite (seeded from recipes.json)
4. **Food Logs** → food_logs (Supabase)
5. **Workouts** → workouts (Supabase)
6. **Progress** → user_progress (Supabase)
7. **Goals** → daily_macro_goals (Supabase)
8. **Food Search** → food_database (Supabase, fallback to local 12-food list)

---

## 8. Key Features & Implementation Notes

### 8.1 Diet Type Enforcement
- Filtering logic centralized in `src/utils/dietFiltering.ts`
- `filterRecipeByDietType()` - returns boolean if recipe matches diet
- `getRecipeScoreForDietType()` - scores recipe for ranking
- Applied in: RecipesScreen, MealPlannerSelectionScreen
- Safe tag parsing: handles arrays, JSON strings, plain strings

### 8.2 Food Search
- User types in food name field
- Real-time search triggers (min 1 character)
- First tries Supabase food_database
- Fallback to 12 pre-loaded common foods if Supabase unavailable
- Auto-fills: calories, protein, carbs, fat
- Shows dropdown with search results

### 8.3 Shopping List Generation
- Analyzes recipe names for ingredient keywords
- Maps keywords → realistic ingredient names with quantities
- Aggregates same ingredients from multiple recipes
- Fallback: generates ingredients based on macros

### 8.4 Calorie Calculation
- Workouts: exercise_type × duration_minutes × calorie_per_minute
- Exercise definitions in WorkoutLoggingScreen

### 8.5 Weight Progress
- Compares latest vs oldest log
- Calculates: total change, percentage change, direction

---

## 9. Future Enhancement Opportunities

- Barcode scanning for food logging (partial infrastructure exists)
- Social features (share meal plans, recipes)
- Community recipes/meal plans
- AI-powered meal planning with OpenAI
- Mobile app publishing (App Store, Google Play)
- Web dashboard
- Meal prep automation
- Restaurant nutrition database integration
- Wearable integration (Apple Health, Google Fit)
- Advanced analytics (macro trends over time)
- Meal timing recommendations

---

## 10. Dependencies

### Core Dependencies
```json
{
  "expo": "latest",
  "react": "latest",
  "react-native": "latest",
  "@react-navigation/native": "latest",
  "@react-navigation/bottom-tabs": "latest",
  "@react-navigation/native-stack": "latest",
  "@supabase/supabase-js": "latest",
  "expo-sqlite": "latest",
  "@expo/vector-icons": "latest",
  "@react-native-async-storage/async-storage": "latest"
}
```

### Development
```json
{
  "typescript": "latest",
  "expo-cli": "latest"
}
```

---

## 11. Success Metrics

- Users complete onboarding workflow
- Daily active users logging food/workouts
- Weekly meal plans created
- Diet type filtering accuracy (100%)
- Food search success rate
- App performance (< 3s load time)
- Zero crashes during critical flows

---

## 12. Known Issues & Limitations

- Food database (Supabase) needs manual population (currently uses 12 fallback foods)
- Barcode scanning infrastructure exists but not fully implemented
- Weight progress requires at least 2 logged entries to show changes
- Reports only show data from selected time period (no comparison periods)
- No offline mode (requires internet for Supabase operations)

---

## 13. Deployment

### Development
```bash
npx expo start
```

### Testing
- iOS Simulator: Press `i` in terminal
- Android Emulator: Press `a` in terminal
- Physical device: Scan QR code with Expo Go app

### Production (Future)
- EAS Build for App Store & Google Play
- CI/CD with GitHub Actions
- Staging environment for testing

---

**Document Version:** 1.0  
**Last Updated:** April 23, 2026  
**Status:** In Active Development
