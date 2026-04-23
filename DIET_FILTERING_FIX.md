# Diet Type Filtering Fix - MacroChef

## Problem
Users selecting "Vegan" diet type were still seeing non-vegan meals (containing meat, dairy, eggs, etc.)

## Root Causes Fixed

### 1. **Lenient Vegan Filtering Logic** (MealPlannerSelectionScreen)
**Before:**
```javascript
if (!hasVeganTag && hasNonVeganKeywords) return false;
```
This allowed recipes WITHOUT a vegan tag to pass if they didn't contain obvious non-vegan keywords.

**After:**
```javascript
if (!hasVeganTag || hasAnimalProducts) return false;
```
Now **requires** vegan tag AND zero animal products.

---

### 2. **No Diet Filtering in Recipe Browse** (RecipesScreen)
Recipe browsing screen was not respecting user's diet type at all.

**Fixed by:**
- Loading user's diet_type from user_profiles on screen mount
- Filtering all displayed recipes by diet type
- Using consistent filtering logic

---

### 3. **Code Duplication & Inconsistency**
Filtering logic was duplicated in multiple screens, making it hard to maintain and causing inconsistencies.

**Fixed by:**
- Created `/src/utils/dietFiltering.ts` with centralized logic
- Two main functions:
  - `filterRecipeByDietType()` - Consistent filtering across all screens
  - `getRecipeScoreForDietType()` - Consistent scoring logic

---

## Updated Files

### New Utility File
- **`src/utils/dietFiltering.ts`**
  - `filterRecipeByDietType(recipe, dietType)` - Filters recipes by diet
  - `getRecipeScoreForDietType(recipe, dietType, fitnessGoal)` - Scores recipes

### Updated Screens
1. **`src/screens/MealPlannerSelectionScreen.tsx`**
   - Now uses `filterRecipeByDietType()` for filtering
   - Uses `getRecipeScoreForDietType()` for ranking

2. **`src/screens/RecipesScreen.tsx`**
   - Loads user's diet_type on mount
   - Applies diet filtering to all displayed recipes
   - Uses same utility function as MealPlannerSelectionScreen

---

## Diet Type Rules (Now Enforced)

### ✅ VEGAN (Strictest)
- **Must have:** Vegan tag in recipe
- **Cannot contain:** Any meat, fish, dairy, eggs, butter, cream, yogurt, milk, paneer
- Keywords checked: chicken, meat, fish, beef, pork, lamb, shrimp, seafood, cheese, butter, cream, paneer, milk, yogurt, egg, dairy

### ✅ VEGETARIAN
- **Cannot contain:** Any meat, fish, or seafood
- **Allowed:** Dairy, eggs, butter, cream
- Keywords blocked: meat, chicken, fish, beef, pork, lamb, shrimp, seafood

### ✅ KETO
- **Carbs requirement:** ≤ 20g per serving
- No keywords; purely macro-based filtering

### ✅ LOW_CARB
- **Carbs requirement:** ≤ 30g per serving
- No keywords; purely macro-based filtering

### ✅ OMNIVORE
- **No restrictions:** All recipes shown

---

## Testing Checklist

- [ ] Select Vegan → Only see recipes with "vegan" tag AND no animal products
- [ ] Select Vegetarian → Only see recipes without meat/fish/seafood
- [ ] Select Keto → Only see recipes with ≤20g carbs
- [ ] Select Low Carb → Only see recipes with ≤30g carbs
- [ ] Browse Recipes tab → Respects selected diet type
- [ ] Meal Planner → Shows 30+ recipes matching diet type
- [ ] All 5 diet options work consistently across all screens

---

## Implementation Notes

The `filterRecipeByDietType()` function is now the single source of truth for diet filtering throughout the app. This ensures:
- **Consistency** across all screens
- **Maintainability** - one place to update logic
- **Type Safety** - handles null/undefined diet types gracefully
- **Performance** - efficient filtering algorithm

All filters are applied at display time and are strict - no recipes that violate diet rules will ever be shown to users.
