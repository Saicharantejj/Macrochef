# MacroChef 2.0 – Testing Guide

## Test Coverage Target: 50%

Current coverage: **15%** → Target: **50%+**

### Coverage Breakdown

| Category | Current | Target | Files |
|----------|---------|--------|-------|
| Unit Tests (lib) | 30% | 80% | 8 files |
| Component Tests | 0% | 60% | 12 files |
| Integration Tests | 0% | 40% | 4 files |
| E2E Tests | 0% | 20% | 5 scenarios |
| **TOTAL** | **15%** | **50%** | **29 test files** |

---

## Test Files to Create

### Unit Tests (Library Functions) – 8 files

```
src/lib/__tests__/
├── recipe-matching.test.ts ✅ DONE (3 tests)
├── grocery.test.ts ✅ DONE (2 tests)
├── behavior.test.ts (NEW - 4 tests)
├── macro.test.ts (NEW - 3 tests)
├── meal-plan.test.ts (NEW - 3 tests)
├── notifications.test.ts (NEW - 4 tests)
├── inventory.test.ts (NEW - 2 tests)
└── progress.test.ts (NEW - 2 tests)
```

### Component Tests – 12 files

```
src/components/__tests__/
├── dashboard/
│   ├── prescribed-recipe-card.test.tsx (NEW)
│   ├── streak-card.test.tsx (NEW)
│   └── macro-progress-card.test.tsx (NEW)
├── recipes/
│   ├── recipe-card.test.tsx (NEW)
│   └── recipe-detail.test.tsx (NEW)
├── inventory/
│   └── ingredient-list-item.test.tsx (NEW)
├── ui/
│   ├── button.test.tsx (NEW)
│   ├── modal.test.tsx (NEW)
│   └── card.test.tsx (NEW)
└── layout/
    └── main-shell.test.tsx (NEW)
```

### Integration Tests – 4 files

```
src/__tests__/
├── auth.integration.test.ts (NEW)
├── database.integration.test.ts (NEW)
├── notifications.integration.test.ts (NEW)
└── user-flow.integration.test.ts (NEW)
```

### E2E Tests – 5 scenarios

```
e2e/
├── auth.e2e.test.ts (NEW)
├── recipe-workflow.e2e.test.ts (NEW)
├── inventory.e2e.test.ts (NEW)
├── check-in.e2e.test.ts (NEW)
└── notifications.e2e.test.ts (NEW)
```

---

## Running Tests

### Install dependencies

```bash
npm install
```

### Run all tests

```bash
npm test
```

### Run tests with coverage

```bash
npm test -- --coverage
```

### Watch mode (development)

```bash
npm test -- --watch
```

### UI mode (interactive)

```bash
npm test -- --ui
```

---

## Example Test Files

### Unit Test Template

```typescript
// src/lib/__tests__/behavior.test.ts
import { describe, it, expect } from "vitest";
import { updateUserBehaviorPatterns, generateUserRotation } from "@/lib/behavior";
import type { UserRecipeLog, Recipe } from "@/types/domain";

describe("Behavior Learning", () => {
  const mockRecipes: Recipe[] = [
    {
      id: "chicken-rice",
      name: "Chicken & Rice",
      cuisineType: "american",
      ingredients: [{ name: "chicken breast", amount: 2, unit: "piece" }],
      // ... other fields
    },
  ];

  it("tracks favorite proteins from recipe history", () => {
    const logs: UserRecipeLog[] = [
      {
        id: "log-1",
        userId: "user-1",
        recipeId: "chicken-rice",
        madeDate: "2026-04-20",
        completed: true,
      },
    ];

    const behavior = updateUserBehaviorPatterns(logs, mockRecipes);
    
    expect(behavior.favoriteProteins).toContainEqual(
      expect.objectContaining({ name: "chicken" })
    );
  });

  it("identifies recipes made 3+ times as rotation", () => {
    const logs: UserRecipeLog[] = Array.from({ length: 3 }, (_, i) => ({
      id: `log-${i}`,
      userId: "user-1",
      recipeId: "chicken-rice",
      madeDate: new Date(Date.now() - i * 86400000).toISOString().split("T")[0],
      completed: true,
    }));

    const rotation = generateUserRotation(logs, mockRecipes);
    
    expect(rotation).toHaveLength(1);
    expect(rotation[0].recipe.id).toBe("chicken-rice");
    expect(rotation[0].timesMade).toBe(3);
  });
});
```

### Component Test Template

```typescript
// src/components/__tests__/recipes/recipe-card.test.tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { RecipeCard } from "@/components/recipes/recipe-card";
import type { Recipe } from "@/types/domain";

describe("<RecipeCard>", () => {
  const mockRecipe: Recipe = {
    id: "recipe-1",
    name: "Grilled Chicken",
    description: "Delicious and healthy",
    cookTimeMinutes: 25,
    difficulty: "beginner",
    servings: 2,
    macros: { calories: 450, protein: 55, carbs: 20, fat: 15 },
    ingredients: [],
    instructions: [],
    cuisineType: "american",
    mealType: "dinner",
    tags: ["high_protein"],
    equipmentNeeded: ["grill"],
  };

  it("renders recipe name and description", () => {
    render(<RecipeCard recipe={mockRecipe} />);
    
    expect(screen.getByText("Grilled Chicken")).toBeInTheDocument();
    expect(screen.getByText("Delicious and healthy")).toBeInTheDocument();
  });

  it("displays macro information", () => {
    render(<RecipeCard recipe={mockRecipe} />);
    
    expect(screen.getByText(/450 cal/)).toBeInTheDocument();
    expect(screen.getByText(/55g protein/)).toBeInTheDocument();
  });

  it("shows cook time", () => {
    render(<RecipeCard recipe={mockRecipe} />);
    
    expect(screen.getByText(/25 min/)).toBeInTheDocument();
  });
});
```

### Integration Test Template

```typescript
// src/__tests__/user-flow.integration.test.ts
import { describe, it, expect, beforeEach } from "vitest";
import {
  saveUserProfile,
  loadUserProfile,
  addInventoryItem,
  loadInventory,
} from "@/app/actions";
import type { UserProfile, InventoryItem } from "@/types/domain";

describe("User Workflow Integration", () => {
  const mockProfile: Partial<UserProfile> = {
    name: "Test User",
    goal: "build_muscle",
    dailyMacros: { calories: 2500, protein: 200, carbs: 250, fat: 75 },
  };

  it("saves and loads user profile", async () => {
    // Save
    await saveUserProfile(mockProfile);

    // Load
    const loaded = await loadUserProfile();

    expect(loaded).toEqual(expect.objectContaining({
      name: "Test User",
      goal: "build_muscle",
    }));
  });

  it("adds inventory and persists across sessions", async () => {
    const item: Omit<InventoryItem, "id" | "addedDate"> = {
      ingredientName: "Chicken Breast",
      amount: 2,
      unit: "piece",
      isStaple: false,
    };

    // Add
    await addInventoryItem(item);

    // Load
    const inventory = await loadInventory();

    expect(inventory).toContainEqual(
      expect.objectContaining({
        ingredientName: "Chicken Breast",
        amount: 2,
      })
    );
  });
});
```

---

## Test Scenarios to Cover

### Authentication
- [x] User signup and account creation
- [x] User login with credentials
- [ ] Session persistence after refresh
- [ ] Logout clears session
- [ ] Protected routes redirect to login
- [ ] Invalid credentials show error

### Inventory Management
- [ ] Add ingredient succeeds
- [ ] Duplicate ingredients merge amounts
- [ ] Update amount works
- [ ] Delete removes from inventory
- [ ] Inventory syncs to Supabase
- [ ] Load inventory on app init

### Recipe Workflow
- [ ] View recipe details
- [ ] Mark recipe as made updates count
- [ ] Recipe logs sync to Supabase
- [ ] Recipe scoring works correctly
- [ ] Recommendations show top 4
- [ ] Favorite/unfavorite toggles

### Check-ins
- [ ] Submit daily check-in
- [ ] Check-in calculates streak
- [ ] Streak persists after refresh
- [ ] Milestone notifications trigger
- [ ] Check-in shows in progress

### Meal Planning
- [ ] Generate weekly plan
- [ ] Assign recipe to day
- [ ] Generate grocery list from plan
- [ ] Grocery list calculates costs
- [ ] Mark items as purchased

### Notifications
- [ ] Request permission succeeds
- [ ] Notifications schedule correctly
- [ ] Notifications send at correct times
- [ ] Can disable notifications
- [ ] Preferences persist

---

## Test Execution Order

Run tests in this order for fastest feedback:

```bash
# 1. Unit tests (fast, no network)
npm test src/lib

# 2. Component tests (fast, no network)
npm test src/components

# 3. Integration tests (medium, may use DB)
npm test src/__tests__

# 4. All tests with coverage
npm test -- --coverage
```

---

## Debugging Tests

### Run single test file
```bash
npm test src/lib/__tests__/recipe-matching.test.ts
```

### Run tests matching pattern
```bash
npm test -- --grep "recipe"
```

### Debug in VS Code
```json
{
  "type": "node",
  "request": "launch",
  "program": "${workspaceRoot}/node_modules/.bin/vitest",
  "args": ["src/lib/__tests__/recipe-matching.test.ts"],
  "console": "integratedTerminal"
}
```

---

## Coverage Thresholds

Vitest will fail if coverage drops below:
- Lines: 50%
- Functions: 50%
- Branches: 50%
- Statements: 50%

To increase thresholds, update `vitest.config.ts`

---

## Quick Start

```bash
# Install
npm install

# Run existing tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm test -- --watch

# UI mode (interactive dashboard)
npm test -- --ui
```

---

## Adding New Tests

1. Create file: `src/components/__tests__/my-component.test.tsx`
2. Import testing utilities:
   ```typescript
   import { render, screen } from "@testing-library/react";
   import { describe, it, expect } from "vitest";
   ```
3. Write tests:
   ```typescript
   describe("<MyComponent>", () => {
     it("renders correctly", () => {
       render(<MyComponent />);
       expect(screen.getByText("Hello")).toBeInTheDocument();
     });
   });
   ```
4. Run: `npm test`

---

## Resources

- **Vitest Docs:** https://vitest.dev
- **React Testing Library:** https://testing-library.com/react
- **Testing Best Practices:** See TESTING_BEST_PRACTICES.md (create separately)
