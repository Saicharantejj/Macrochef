# MacroChef - Conversation Memory & Development Status

**Last Updated:** April 23, 2026  
**Status:** Feature Implementation Complete - Testing & Deployment Phase  
**User Email:** surya_maddula@ug29.mesaschool.co

---

## 1. Project Overview & Current State

MacroChef is a React Native mobile app combining AI-powered meal planning with nutrition and fitness tracking (like MyFitnessPal + meal planning). 

**All 5 core features have been implemented:**
1. ✅ Food Logging & Nutrition Tracking
2. ✅ Workout Logging
3. ✅ Weight Progress Tracking
4. ✅ Analytics & Reports
5. ✅ Recipe/Diet Type Filtering (with strict vegan/vegetarian enforcement)

**Current Phase:** Testing, debugging, and preparing for App Store/Google Play deployment

---

## 2. Completed Features & Implementation Details

### 2.1 Authentication & Onboarding Flow
- **Status:** ✅ Complete
- **Implementation:** Supabase email/password auth
- **Flow:** Sign up → 4-step onboarding (fitness goal, diet type, cooking time, cuisines) → Meal planner selection → Grocery list → Tutorial → Main app
- **Key Files:** `AuthScreen.tsx`, `OnboardingScreen.tsx`, `MealPlannerSelectionScreen.tsx`, `GroceryListScreen.tsx`, `TutorialScreen.tsx`
- **Database:** Stores in `user_profiles` table with fields: fitness_goal, diet_type, cooking_time_preference, preferred_cuisines, onboarding_completed, setup_complete

### 2.2 Meal Planning & Recipe Recommendations
- **Status:** ✅ Complete
- **Implementation:** 
  - Local SQLite database with 30,000+ recipes (seeded from recipes.json on first app load)
  - Dynamic filtering based on diet type (vegan, vegetarian, keto, low_carb, omnivore)
  - Recipe scoring based on fitness goal (high protein for muscle gain, low calorie for weight loss)
  - Users can select 7+ recipes for weekly meal plan
- **Key File:** `RecipesScreen.tsx`, `MealPlannerSelectionScreen.tsx`
- **Filtering Utility:** `src/utils/dietFiltering.ts`
  - `filterRecipeByDietType(recipe, dietType)` - Returns boolean if recipe matches diet restrictions
  - `getRecipeScoreForDietType(recipe, dietType, fitnessGoal)` - Scores recipes for ranking
  - Safe tag parsing handles arrays, JSON strings, and plain strings

**CRITICAL DIET FILTERING RULES:**
- **Vegan:** Must have "vegan" tag AND zero animal products (no chicken, meat, fish, dairy, eggs, butter, cream, yogurt, milk, paneer, cheese)
- **Vegetarian:** No meat/fish/seafood (dairy and eggs allowed)
- **Keto:** Carbs ≤ 20g per serving
- **Low Carb:** Carbs ≤ 30g per serving
- **Omnivore:** No restrictions

**Known Issue Fixed:** Original vegan filter was too lenient (allowed recipes without vegan tag if they lacked obvious keywords). Fixed by requiring BOTH vegan tag AND zero animal products.

### 2.3 Shopping List Generation
- **Status:** ✅ Complete with intelligent features
- **Implementation:**
  - Auto-generates from selected recipes
  - Intelligently extracts ingredients based on recipe name keywords
  - 30+ keyword mappings (chicken → Chicken Breast 500g, rice → Basmati Rice 2 cups, etc.)
  - Fallback: Generates realistic ingredients based on macros if no keywords match
  - Aggregates same ingredients across recipes
  - Displays ingredient name, serving size, quantity, and checkbox to mark purchased
- **Key File:** `GroceryListScreen.tsx`
- **Example:** "Chicken Tikka Masala" recipe → extracts "Chicken Breast (500g)", "Tomatoes (500g)", "Yogurt (200g)"

### 2.4 Food Logging & Nutrition Tracking
- **Status:** ✅ Complete with food search
- **Implementation:**
  - Daily food log with Previous/Next day navigation (using Ionicons chevron buttons)
  - Food search feature with real-time dropdown results
  - Auto-fills: calories, protein, carbs, fat when food selected
  - Fallback: 12 pre-loaded common foods (chicken, salmon, rice, broccoli, spinach, eggs, oats, banana, yogurt, sweet potato, almonds, olive oil)
  - Manual entry option for unlisted foods
  - Meal type selector: breakfast, lunch, dinner, snack
  - Daily macro summary showing totals vs. goals (default: 2000 cal, 150g protein, 200g carbs, 65g fat)
  - Delete food entries
  - Real-time totals update as items added
- **Key File:** `FoodLoggingScreen.tsx`
- **Database:** Stores in `food_logs` table (Supabase) and queries `food_database` table for search

**Known Issue Fixed:** 
- Removed problematic @react-native-community/datetimepicker package (Metro bundler incompatibility)
- Replaced DateTimePicker component with simple Previous/Next day buttons
- Food search was initially manual entry only, added search functionality with auto-fill

### 2.5 Workout Logging
- **Status:** ✅ Complete
- **Implementation:**
  - Pre-built exercise selector with 8 common exercises:
    - Running (10 cal/min), Cycling (8 cal/min), Swimming (11 cal/min)
    - Weight Training (6 cal/min), Yoga (3 cal/min), HIIT (12 cal/min)
    - Walking (4 cal/min), Stretching (2 cal/min)
  - Custom exercise option for unlisted exercises
  - Input fields: duration (minutes), sets, reps, weight used (kg)
  - Auto-calculates calories burned based on exercise type and duration
  - Shows daily total calories burned
  - Delete workout entries
- **Key File:** `WorkoutLoggingScreen.tsx`
- **Database:** Stores in `workouts` table (Supabase)

### 2.6 Progress Tracking (Weight)
- **Status:** ✅ Complete
- **Implementation:**
  - Log daily weight with unit toggle (kg/lbs)
  - Optional notes for each entry
  - Calculates overall progress: total weight change, percentage change
  - Direction indicator: ↑ (weight gain, red) or ↓ (weight loss, green)
  - Session-by-session weight deltas with color coding
  - Weight history with timestamps
- **Key File:** `ProgressTrackingScreen.tsx`
- **Database:** Stores in `user_progress` table (Supabase)

### 2.7 Analytics & Reports
- **Status:** ✅ Complete
- **Implementation:**
  - Time period filters: week, month, all time
  - Nutrition Summary: total calories, average daily, macro breakdown (protein %, carbs %, fat %)
  - Visual macro breakdown bars (red=protein, yellow=carbs, green=fat)
  - Fitness Summary: calories burned, workout count, average per workout
  - Weight Progress: current weight, total change, color-coded trend
  - Quick Tips: motivational messages based on logged activity
- **Key File:** `ReportsScreen.tsx`

---

## 3. Navigation Structure

### 3.1 Bottom Tab Navigation (5 Tabs - Reduced from 11)
1. **Home** - DashboardScreen
2. **Recipes** - RecipesStack (with RecipeDetailScreen)
3. **Food** - FoodLoggingScreen
4. **Workouts** - WorkoutLoggingScreen
5. **Reports** - ReportsScreen

**Removed tabs (were too crowded):**
- CheckinNav
- ProgressNav
- MealPlannerNav
- ShoppingNav
- InventoryNav
- ProgressTrackingNav (now accessible via Reports or separate navigation)

### 3.2 Onboarding Flow (Post-Sign Up)
1. OnboardingScreen (4-step preferences)
2. MealPlannerSelectionScreen (choose 7+ recipes)
3. GroceryListScreen (review ingredients)
4. TutorialScreen (feature walkthrough)
5. → Main app (5-tab navigation)

---

## 4. Database Schema Status

### 4.1 Supabase Tables (PostgreSQL)

**Tables CREATED:**
- `user_profiles` ✅
- `food_logs` ✅
- `user_progress` ✅
- `workouts` ✅

**Tables TO CREATE (NOT YET DONE):**
- `daily_macro_goals` - User's daily calorie/macro targets
- `food_database` - Searchable food database (currently using 12 fallback foods only)

**Critical:** Run these SQL migrations in Supabase to complete database setup:

```sql
-- daily_macro_goals table
CREATE TABLE daily_macro_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  daily_calories INTEGER DEFAULT 2000,
  daily_protein DECIMAL DEFAULT 150,
  daily_carbs DECIMAL DEFAULT 200,
  daily_fat DECIMAL DEFAULT 65,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id)
);

-- food_database table (need to populate with foods)
CREATE TABLE food_database (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  barcode TEXT UNIQUE,
  serving_size TEXT,
  serving_unit TEXT,
  calories INTEGER,
  protein DECIMAL,
  carbs DECIMAL,
  fat DECIMAL,
  brand TEXT,
  category TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_food_database_name ON food_database(name);

-- Add remaining indexes
CREATE INDEX idx_food_logs_user_logged ON food_logs(user_id, logged_at);
CREATE INDEX idx_user_progress_user ON user_progress(user_id);
CREATE INDEX idx_workouts_user ON workouts(user_id);
```

### 4.2 Local SQLite Database
- **recipes table** ✅ Seeded from recipes.json on first app load
- Schema: id, name, cuisine, calories, protein, carbs, fat, ingredients, instructions, time, difficulty, tags
- Contains 30,000 recipes total

---

## 5. File Structure & Code Changes

### 5.1 Core Files Modified

**App.tsx**
- Added imports for all 5 feature screens
- Created DashboardTabs() function with 5-tab navigation
- Fixed icon mapping for tabs
- Connected all screens to navigation flow

**src/utils/dietFiltering.ts** (NEW FILE - CRITICAL)
- `parseTags()` - Safe parsing for recipe tags (handles arrays, JSON, strings)
- `filterRecipeByDietType()` - Returns boolean if recipe matches diet
- `getRecipeScoreForDietType()` - Scores recipes for ranking
- Used by MealPlannerSelectionScreen, RecipesScreen, and potentially future screens

**src/screens/FoodLoggingScreen.tsx**
- Removed DateTimePicker dependency (caused Metro bundler issues)
- Added Previous/Next day navigation with chevron buttons
- Added searchFoods() async function (Supabase query)
- Added 12 fallback common foods
- Added selectFood() function with auto-fill macro functionality
- Added showSearchResults state and dropdown display
- Safe error handling with try/catch

**src/screens/RecipesScreen.tsx**
- Added loadUserPreferences() to fetch user's diet_type
- Integrated filterRecipeByDietType() from utility
- Integrated getRecipeScoreForDietType() for recipe ranking
- Increased recipe limit from 20 to 50 for better search
- Filters by both mealType AND dietType

**src/screens/MealPlannerSelectionScreen.tsx**
- Integrated filterRecipeByDietType() and getRecipeScoreForDietType()
- Restructured layout: View (flex: 1) → ScrollView (flex: 1) + Footer (fixed at bottom)
- Sticky "Proceed" button now always visible after selecting recipes
- Shows "Selected: X" count in header

**src/screens/GroceryListScreen.tsx**
- Complete rewrite of grocery list generation
- Created ingredientsByKeyword object with 30+ mappings
- Intelligent ingredient extraction from recipe names
- Fallback logic: generates ingredients based on macros
- Always adds vegetables, oils, seasonings
- Aggregates ingredients across recipes

**src/screens/OnboardingScreen.tsx**
- Fixed icon name: "target" → "bullseye" (invalid Ionicons name)

### 5.2 New Files Created
- `src/utils/dietFiltering.ts` - Centralized diet filtering logic
- `PRD.md` - Comprehensive product requirements document
- `CONVERSATION_MEMORY.md` - This file

### 5.3 Directory Structure
```
MacroChef/
├── App.tsx (main navigation)
├── app.json (Expo config)
├── tsconfig.json
├── PRD.md
├── CONVERSATION_MEMORY.md
├── src/
│   ├── screens/
│   │   ├── AuthScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── RecipesScreen.tsx
│   │   ├── RecipeDetailScreen.tsx
│   │   ├── FoodLoggingScreen.tsx ✅ (updated)
│   │   ├── WorkoutLoggingScreen.tsx ✅ (no changes needed)
│   │   ├── ProgressTrackingScreen.tsx ✅ (no changes needed)
│   │   ├── ReportsScreen.tsx ✅ (no changes needed)
│   │   ├── OnboardingScreen.tsx ✅ (icon fix)
│   │   ├── MealPlannerSelectionScreen.tsx ✅ (updated)
│   │   ├── GroceryListScreen.tsx ✅ (rewritten)
│   │   ├── TutorialScreen.tsx
│   │   ├── InventoryScreen.tsx (legacy, not in tabs)
│   │   ├── CheckinScreen.tsx (legacy, not in tabs)
│   │   ├── ProgressScreen.tsx (legacy, not in tabs)
│   │   ├── MealPlannerScreen.tsx (legacy, not in tabs)
│   │   └── ShoppingListScreen.tsx (legacy, not in tabs)
│   ├── lib/
│   │   ├── supabase.ts (Supabase client)
│   │   ├── database.ts (SQLite initialization)
│   │   └── supabaseTables.sql (schema)
│   ├── utils/
│   │   └── dietFiltering.ts ✅ (NEW - CRITICAL)
│   └── types/
│       └── domain.ts
├── assets/
└── recipes.json (30,000 recipes)
```

---

## 6. Critical Bugs Fixed

### 6.1 Vegan Diet Filter Too Lenient
**Problem:** User reported "showing non veg meals when I selected vegan"
**Root Cause:** Original filter logic allowed recipes without vegan tag if they lacked obvious keywords
**Solution:** Changed filter to require BOTH vegan tag AND zero animal products
**Code Impact:** Updated dietFiltering.ts - line 57: `return hasVeganTag && !hasAnimalProducts;`

### 6.2 Proceed Button Scrolled Out of View
**Problem:** User had to scroll all the way down in MealPlannerSelectionScreen to see proceed button
**Root Cause:** Button was inside ScrollView, scrolled out of view
**Solution:** Restructured layout:
- Main View with flex: 1
- ScrollView inside with flex: 1 (takes remaining space)
- Footer button outside ScrollView (fixed at bottom)
- Result: Button always visible while scrolling recipes

### 6.3 DateTimePicker Metro Bundler Issue
**Problem:** "Package subpath './src/stores/FileStore' is not defined by 'exports' in metro-cache/package.json"
**Root Cause:** @react-native-community/datetimepicker incompatibility with Metro bundler
**Solution:** 
- Removed entire DateTimePicker dependency
- Replaced with simple Previous/Next day navigation buttons
- Result: App now runs without bundler errors

### 6.4 Food Search Not Working
**Problem:** FoodLoggingScreen showed manual entry only, no search functionality
**Root Cause:** Feature was planned but not implemented
**Solution:** 
- Added searchFoods() async function (queries Supabase food_database)
- 12 fallback foods if Supabase unavailable
- Auto-fill macro fields on selection
- Dropdown shows matching foods with nutrition info

### 6.5 Shopping List Showing Generic Names
**Problem:** Shopping list showed "Main Ingredient (248g)" instead of actual foods
**Root Cause:** Recipes didn't have parseable ingredients array
**Solution:**
- Created ingredientsByKeyword object (30+ mappings)
- Intelligent keyword-based ingredient extraction
- Fallback: generate from macros
- Result: Realistic grocery items like "Chicken Breast (500g)", "Basmati Rice (2 cups)"

### 6.6 Too Many Navigation Tabs
**Problem:** User said "It's too crowded" with 11 tabs
**Root Cause:** App tried to expose every feature as a tab
**Solution:** Reduced to 5 essential tabs (Home, Recipes, Food, Workouts, Reports)
**Removed:** CheckinNav, ProgressNav, MealPlannerNav, ShoppingNav, InventoryNav, ProgressTrackingNav

### 6.7 Invalid Icon Names
**Problem:** Warning "'target' is not a valid icon name for family 'ionicons'"
**Root Cause:** Icon library doesn't have "target" icon
**Solution:** Changed to "bullseye" (represents goal/target concept)

---

## 7. Testing Checklist

**Must test before deployment:**

- [ ] Onboarding Flow
  - [ ] Email/password sign up
  - [ ] 4-step onboarding (fitness goal, diet type, cooking time, cuisines)
  - [ ] Confirmation email from Supabase works
  - [ ] User preferences save to user_profiles table

- [ ] Meal Planning
  - [ ] 30,000 recipes load from SQLite on first app launch
  - [ ] Diet type filtering works strictly (vegan = no animal products)
  - [ ] Recipes sorted by fitness goal (high protein for muscle gain, etc.)
  - [ ] Can select 7+ recipes for weekly plan
  - [ ] "Selected: X" count displays correctly

- [ ] Shopping List
  - [ ] Auto-generates from selected recipes
  - [ ] Shows realistic ingredient names (not "Main Ingredient")
  - [ ] Aggregates same ingredients across recipes
  - [ ] Checkboxes work for marking items purchased

- [ ] Food Logging
  - [ ] Previous/Next day navigation works
  - [ ] Food search returns results from Supabase
  - [ ] Fallback to 12 common foods if Supabase unavailable
  - [ ] Auto-fill macros when selecting food
  - [ ] Manual entry works for unlisted foods
  - [ ] Daily macro totals update in real-time
  - [ ] Delete food entries works

- [ ] Workout Logging
  - [ ] All 8 exercises display correctly
  - [ ] Calorie burn calculation accurate (exercise_type × duration × cal/min)
  - [ ] Custom exercise option works
  - [ ] Daily total calories burned updates
  - [ ] Delete workout entries works

- [ ] Weight Progress
  - [ ] Log daily weight (kg/lbs toggle works)
  - [ ] Progress calculation correct (total change, percentage, direction)
  - [ ] Direction indicator shows (↑ red for gain, ↓ green for loss)

- [ ] Analytics & Reports
  - [ ] Time period filters work (week, month, all time)
  - [ ] Nutrition summary shows correct totals and percentages
  - [ ] Fitness summary shows correct calorie burn and workout counts
  - [ ] Weight progress shows trend with color coding

- [ ] Navigation
  - [ ] 5-tab navigation works without scrolling
  - [ ] Recipe detail screen accessible from Recipes tab
  - [ ] All screens accessible and no crashes

---

## 8. Known Limitations & Future Work

**Limitations:**
- Food database currently uses 12 fallback foods (needs population with 1000+ foods)
- Barcode scanning infrastructure exists but not fully implemented
- Weight progress requires at least 2 logged entries to show changes
- Reports only show data from selected time period (no comparison periods)
- No offline mode (requires internet for Supabase operations)

**Future Enhancements:**
- Populate food_database with comprehensive food library (USDA database, etc.)
- Barcode scanning integration (QR code reader for food products)
- Social features (share meal plans, recipes, progress with friends)
- AI-powered meal planning with OpenAI integration
- Wearable integration (Apple Health, Google Fit)
- Advanced analytics (macro trends over time, meal timing recommendations)
- Restaurant nutrition database integration
- Meal prep automation

---

## 9. Deployment Preparation

### 9.1 Prerequisites
- Supabase project created and all tables migrated (see section 4.1)
- Food database populated with foods (currently insufficient)
- All 5 feature screens tested end-to-end
- App deployed to Expo Preview first

### 9.2 Development Commands
```bash
# Start development server
npx expo start

# Run on iOS simulator
i (in terminal after expo start)

# Run on Android emulator
a (in terminal after expo start)

# Scan QR with Expo Go app (physical device)
[Scan QR code shown in terminal]
```

### 9.3 EAS Build for App Store/Google Play
```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Submit to stores (after EAS build completes)
eas submit --platform ios
eas submit --platform android
```

### 9.4 Required App Store Information
- App name: MacroChef
- Bundle ID: (will be auto-generated by EAS)
- App icons (1024x1024 PNG required)
- Screenshots (multiple device sizes)
- App description and privacy policy
- Category: Health & Fitness

---

## 10. Key Technical Decisions

### 10.1 Why Supabase + SQLite?
- **Supabase (PostgreSQL)** - For user data that needs cloud sync (profiles, food logs, workouts, progress)
- **Local SQLite** - For 30,000 recipes (too large for cloud, accessed frequently offline)
- This hybrid approach balances performance, offline capability, and sync

### 10.2 Why Strict Vegan Filtering?
- User explicitly requested: "the type of food isn't synced it is showing non veg meals when I selected vegan so make sure things like this won't hppen"
- Vegan filter now requires BOTH tag match AND keyword validation
- Applied across all screens that show recipes

### 10.3 Why 5 Tabs Instead of 11?
- User feedback: "It's too crowded"
- Kept only essential features in main navigation
- Removed: Checkin, Progress, Meal Planner, Shopping, Inventory
- Result: Cleaner, more focused UX

### 10.4 Why No DateTimePicker?
- Caused Metro bundler caching conflicts
- Simple Previous/Next buttons are equally functional
- Simpler dependency tree, fewer compatibility issues

---

## 11. Critical Files to Understand

**Before making changes, review these files in order:**

1. **src/utils/dietFiltering.ts** - All diet filtering logic lives here (CRITICAL)
2. **App.tsx** - Navigation structure and setup flow
3. **src/screens/FoodLoggingScreen.tsx** - Most complex screen (search, auto-fill, real-time updates)
4. **src/screens/MealPlannerSelectionScreen.tsx** - Shows sticky button pattern (good reference)
5. **src/screens/GroceryListScreen.tsx** - Shows intelligent data generation pattern
6. **PRD.md** - High-level product spec (refer here for feature requirements)

---

## 12. Common Debugging Commands

```bash
# Check console logs
# In terminal during expo start, all logs appear here

# Clear Metro bundler cache (if weird errors)
npx expo start --clear

# Check if Supabase is connected
# Look for successful auth/query logs in console

# Test diet filtering locally
# Add console.log() in dietFiltering.ts functions to verify logic

# Check database sync
# View user_profiles, food_logs, workouts, user_progress in Supabase dashboard
```

---

## 13. Next Steps for Continuation

1. **Immediate (Testing Phase):**
   - Run full end-to-end testing of all 5 features
   - Verify diet type filtering works strictly for vegan/vegetarian
   - Test food search with Supabase food_database
   - Check all navigation flows work without crashes

2. **Before Deployment:**
   - Create daily_macro_goals and food_database tables in Supabase
   - Populate food_database with minimum 1,000+ foods
   - Create app icons and screenshots for App Store/Google Play
   - Test with physical devices (iPhone + Android)
   - Set up privacy policy and terms of service

3. **Deployment:**
   - Use EAS Build to create iOS and Android builds
   - Submit to App Store and Google Play Store
   - Monitor crash reports and user feedback

4. **Post-Launch:**
   - Collect user feedback on diet filtering accuracy
   - Monitor food search quality (may need better food database)
   - Consider social features and wearable integration
   - Plan for regular recipe library updates

---

## 14. Contact & Context

**User:** Surya (surya_maddula@ug29.mesaschool.co)  
**Project Started:** Early April 2026  
**Last Active:** April 23, 2026  
**Git Status:** All changes committed to local repo  
**Deploy Status:** Ready for testing phase, not yet submitted to App Store

**To continue with another LLM:**
1. Share this CONVERSATION_MEMORY.md
2. Share the PRD.md
3. Share the codebase folder (/Users/saicharantej/macrochef-2/)
4. Run `npx expo start` to verify working state

---

**Document Version:** 1.0  
**Status:** Complete Implementation, Testing Phase  
**Next Review:** Before EAS Build submission
