"use client";

import { useAppInit } from "@/hooks/use-app-init";

/**
 * Client-side wrapper to initialize app on mount
 * Loads data from Supabase and sets up sync
 */
export function AppInitializer({ children }: { children: React.ReactNode }) {
  useAppInit();
  return <>{children}</>;
}
