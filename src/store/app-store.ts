"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_PROFILE, MILESTONES } from "@/lib/constants";
import { generateUserRotation, updateUserBehaviorPatterns } from "@/lib/behavior";
import { generateGroceryListFromPlan } from "@/lib/grocery";
import { deductIngredientsFromRecipe } from "@/lib/inventory";
import { generateWeeklyPlan } from "@/lib/meal-plan";
import { EMPTY_MACROS, addRecipeMacros } from "@/lib/macro";
import { SEED_RECIPES } from "@/lib/recipes/seed";
import { todayIsoDate, yesterdayIsoDate } from "@/lib/utils";
import type {
  BehaviorPattern,
  DailyCheckin,
  GroceryList,
  InventoryItem,
  Recipe,
  StreakMilestone,
  UserProfile,
  UserRecipeLog,
  WeekPlanAssignment,
} from "@/types/domain";

const defaultBehavior: BehaviorPattern = {
  favoriteProteins: [],
  favoriteCuisines: [],
  avgCookTimeMinutes: 25,
  dayPatterns: {},
  repeatRate: 0,
};

interface AppState {
  profile: UserProfile;
  inventory: InventoryItem[];
  recipeLogs: UserRecipeLog[];
  favorites: string[];
  todaysMacros: UserProfile["dailyMacros"];
  checkins: DailyCheckin[];
  behavior: BehaviorPattern;
  weekPlan: WeekPlanAssignment[];
  groceryLists: GroceryList[];
  activeGroceryListId: string | null;
  latestMilestone: StreakMilestone | null;
  lastInventoryCheckDate: string | null;
  setProfile: (profile: Partial<UserProfile>) => void;
  completeOnboarding: (profile: Partial<UserProfile>) => void;
  addInventory: (item: Omit<InventoryItem, "id" | "addedDate">) => void;
  updateInventory: (id: string, amount: number) => void;
  removeInventory: (id: string) => void;
  markRecipeMade: (recipe: Recipe, options?: { deductInventory?: boolean }) => void;
  toggleFavorite: (recipeId: string) => void;
  submitCheckin: (checkin: Omit<DailyCheckin, "id" | "checkinDate">) => void;
  resetTodayMacros: () => void;
  generateWeeklyPlan: () => Promise<void>;
  assignRecipeToDay: (date: string, recipeId: string) => void;
  generateGroceryListFromWeek: () => string | null;
  setActiveGroceryList: (listId: string | null) => void;
  toggleGroceryItem: (listId: string, itemId: string) => void;
  markAllGroceryAsPurchased: (listId: string) => void;
  addGroceryListToInventory: (listId: string) => void;
  setLastInventoryCheckDate: (date: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      profile: DEFAULT_PROFILE,
      inventory: [],
      recipeLogs: [],
      favorites: [],
      todaysMacros: EMPTY_MACROS,
      checkins: [],
      behavior: defaultBehavior,
      weekPlan: [],
      groceryLists: [],
      activeGroceryListId: null,
      latestMilestone: null,
      lastInventoryCheckDate: null,
      setProfile: (profile) =>
        set((state) => ({
          profile: { ...state.profile, ...profile },
        })),
      completeOnboarding: (profile) =>
        set((state) => ({
          profile: {
            ...state.profile,
            ...profile,
            onboardingCompleted: true,
          },
        })),
      addInventory: (item) =>
        set((state) => {
          const existing = state.inventory.find(
            (entry) => entry.ingredientName.toLowerCase() === item.ingredientName.toLowerCase(),
          );
          if (existing) {
            return {
              inventory: state.inventory.map((entry) =>
                entry.id === existing.id
                  ? { ...entry, amount: Number((entry.amount + item.amount).toFixed(2)) }
                  : entry,
              ),
            };
          }
          return {
            inventory: [
              ...state.inventory,
              {
                ...item,
                id: crypto.randomUUID(),
                addedDate: todayIsoDate(),
              },
            ],
          };
        }),
      updateInventory: (id, amount) =>
        set((state) => ({
          inventory: state.inventory
            .map((item) => (item.id === id ? { ...item, amount } : item))
            .filter((item) => item.amount > 0),
        })),
      removeInventory: (id) =>
        set((state) => ({
          inventory: state.inventory.filter((item) => item.id !== id),
        })),
      markRecipeMade: (recipe, options) =>
        set((state) => {
          const log: UserRecipeLog = {
            id: crypto.randomUUID(),
            userId: state.profile.id,
            recipeId: recipe.id,
            madeDate: todayIsoDate(),
            completed: true,
          };

          const nextHistory = [...state.recipeLogs, log];
          const behavior = updateUserBehaviorPatterns(nextHistory, SEED_RECIPES);

          const nextProfile = {
            ...state.profile,
            totalRecipesMade: state.profile.totalRecipesMade + 1,
          };

          return {
            recipeLogs: nextHistory,
            profile: nextProfile,
            behavior,
            todaysMacros: addRecipeMacros(state.todaysMacros, recipe),
            inventory:
              options?.deductInventory === false
                ? state.inventory
                : deductIngredientsFromRecipe(recipe, state.inventory),
          };
        }),
      toggleFavorite: (recipeId) =>
        set((state) => {
          const exists = state.favorites.includes(recipeId);
          return {
            favorites: exists
              ? state.favorites.filter((id) => id !== recipeId)
              : [...state.favorites, recipeId],
          };
        }),
      submitCheckin: (checkin) =>
        set((state) => {
          const checkinDate = todayIsoDate();
          const existing = state.checkins.find((item) => item.checkinDate === checkinDate);
          const entry: DailyCheckin = {
            ...checkin,
            id: existing?.id ?? crypto.randomUUID(),
            checkinDate,
          };
          if (existing) {
            return {
              checkins: state.checkins.map((item) =>
                item.checkinDate === checkinDate ? entry : item,
              ),
            };
          }

          const followsPlan = checkin.followedPlan !== "nope";
          const yesterday = yesterdayIsoDate();
          const lastActivity = state.profile.lastActivityDate;

          let nextStreak = 0;
          if (followsPlan) {
            nextStreak = lastActivity === yesterday ? state.profile.streakDays + 1 : 1;
          }

          const milestone = MILESTONES.find((item) => item.days === nextStreak) ?? null;

          return {
            checkins: [...state.checkins, entry],
            profile: {
              ...state.profile,
              streakDays: nextStreak,
              lastActivityDate: checkinDate,
            },
            latestMilestone: milestone ? { ...milestone } : null,
          };
        }),
      resetTodayMacros: () => set({ todaysMacros: EMPTY_MACROS }),
      generateWeeklyPlan: async () => {
        const state = useAppStore.getState();
        const rotation = generateUserRotation(state.recipeLogs, SEED_RECIPES);
        const plan = await generateWeeklyPlan({
          profile: state.profile,
          behavior: state.behavior,
          inventory: state.inventory,
          history: state.recipeLogs,
          recipes: SEED_RECIPES,
          rotationRecipeIds: rotation.map((entry) => entry.recipe.id),
        });
        set({ weekPlan: plan });
      },
      assignRecipeToDay: (date, recipeId) =>
        set((state) => {
          const existing = state.weekPlan.find((item) => item.date === date);
          if (!existing) {
            return {
              weekPlan: [...state.weekPlan, { date, recipeId }].sort((a, b) =>
                a.date.localeCompare(b.date),
              ),
            };
          }

          return {
            weekPlan: state.weekPlan.map((item) =>
              item.date === date ? { ...item, recipeId } : item,
            ),
          };
        }),
      generateGroceryListFromWeek: () => {
        const state = useAppStore.getState();
        if (!state.weekPlan.length) return null;

        const list = generateGroceryListFromPlan({
          weekPlan: state.weekPlan,
          inventory: state.inventory,
          recipes: SEED_RECIPES,
        });

        set((current) => ({
          groceryLists: [list, ...current.groceryLists],
          activeGroceryListId: list.id,
        }));

        return list.id;
      },
      setActiveGroceryList: (listId) => set({ activeGroceryListId: listId }),
      toggleGroceryItem: (listId, itemId) =>
        set((state) => ({
          groceryLists: state.groceryLists.map((list) =>
            list.id === listId
              ? {
                  ...list,
                  items: list.items.map((item) =>
                    item.id === itemId ? { ...item, checked: !item.checked } : item,
                  ),
                }
              : list,
          ),
        })),
      markAllGroceryAsPurchased: (listId) =>
        set((state) => ({
          groceryLists: state.groceryLists.map((list) =>
            list.id === listId
              ? {
                  ...list,
                  status: "shopped",
                  items: list.items.map((item) => ({ ...item, checked: true })),
                }
              : list,
          ),
        })),
      addGroceryListToInventory: (listId) =>
        set((state) => {
          const list = state.groceryLists.find((entry) => entry.id === listId);
          if (!list) return {};

          const nextInventory = [...state.inventory];
          list.items.forEach((item) => {
            const existing = nextInventory.find(
              (entry) =>
                entry.ingredientName.toLowerCase() === item.name.toLowerCase() &&
                entry.unit === item.unit,
            );
            if (existing) {
              existing.amount = Number((existing.amount + item.amount).toFixed(2));
            } else {
              nextInventory.push({
                id: crypto.randomUUID(),
                ingredientName: item.name,
                amount: item.amount,
                unit: item.unit,
                isStaple: false,
                addedDate: todayIsoDate(),
              });
            }
          });

          return {
            inventory: nextInventory,
          };
        }),
      setLastInventoryCheckDate: (date) => set({ lastInventoryCheckDate: date }),
    }),
    {
      name: "macrochef-storage",
      partialize: (state) => ({
        profile: state.profile,
        inventory: state.inventory,
        recipeLogs: state.recipeLogs,
        favorites: state.favorites,
        todaysMacros: state.todaysMacros,
        checkins: state.checkins,
        behavior: state.behavior,
        weekPlan: state.weekPlan,
        groceryLists: state.groceryLists,
        activeGroceryListId: state.activeGroceryListId,
        latestMilestone: state.latestMilestone,
        lastInventoryCheckDate: state.lastInventoryCheckDate,
      }),
    },
  ),
);
