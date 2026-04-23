import { create } from "zustand";
import type { UserProfile, Recipe, InventoryItem, DailyCheckin } from "../types/domain";

interface AppState {
  profile: UserProfile | null;
  recipes: Recipe[];
  inventory: InventoryItem[];
  checkins: DailyCheckin[];

  setProfile: (profile: UserProfile | null) => void;
  setRecipes: (recipes: Recipe[]) => void;
  setInventory: (inventory: InventoryItem[]) => void;
  setCheckins: (checkins: DailyCheckin[]) => void;

  addInventoryItem: (item: InventoryItem) => void;
  removeInventoryItem: (id: string) => void;
  addCheckin: (checkin: DailyCheckin) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;

  resetStore: () => void;
}

const initialState = {
  profile: null,
  recipes: [],
  inventory: [],
  checkins: [],
};

export const useAppStore = create<AppState>((set) => ({
  ...initialState,

  setProfile: (profile) => set({ profile }),
  setRecipes: (recipes) => set({ recipes }),
  setInventory: (inventory) => set({ inventory }),
  setCheckins: (checkins) => set({ checkins }),

  addInventoryItem: (item) =>
    set((state) => ({
      inventory: [...state.inventory, item],
    })),

  removeInventoryItem: (id) =>
    set((state) => ({
      inventory: state.inventory.filter((item) => item.id !== id),
    })),

  addCheckin: (checkin) =>
    set((state) => ({
      checkins: [...state.checkins, checkin],
    })),

  updateProfile: (profileData) =>
    set((state) => ({
      profile: state.profile ? { ...state.profile, ...profileData } : null,
    })),

  resetStore: () => set(initialState),
}));

// Convenience hook for accessing entire store
export const useAppStoreState = () => {
  const { profile, recipes, inventory, checkins } = useAppStore();
  return { appStore: { profile, recipes, inventory, checkins } };
};
