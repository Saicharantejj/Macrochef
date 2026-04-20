"use client";

import { format, parseISO } from "date-fns";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { buildDailyMacroSnapshots, calculateProgressStats } from "@/lib/progress";
import { SEED_RECIPES } from "@/lib/recipes/seed";
import { useAppStore } from "@/store/app-store";

function StatCard({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string | number;
}) {
  return (
    <Card>
      <p className="text-2xl">{icon}</p>
      <p className="mt-2 text-sm text-gray-600">{label}</p>
      <p className="text-xl font-bold text-gray-900">{value}</p>
    </Card>
  );
}

export default function ProgressPage() {
  const profile = useAppStore((state) => state.profile);
  const recipeLogs = useAppStore((state) => state.recipeLogs);
  const checkins = useAppStore((state) => state.checkins);
  const [range, setRange] = useState<"7" | "30" | "90">("30");

  const snapshots = useMemo(
    () =>
      buildDailyMacroSnapshots(recipeLogs, SEED_RECIPES, checkins, Number(range)),
    [recipeLogs, checkins, range],
  );

  const stats = useMemo(
    () =>
      calculateProgressStats({
        profile,
        logs: recipeLogs,
        checkins,
        snapshots,
      }),
    [profile, recipeLogs, checkins, snapshots],
  );

  const last7 = snapshots.slice(-7);
  const maxProtein = Math.max(1, ...snapshots.map((item) => item.protein));
  const maxCarbs = Math.max(1, ...snapshots.map((item) => item.carbs));
  const maxFat = Math.max(1, ...snapshots.map((item) => item.fat));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Your Progress</h1>
        <Select value={range} onChange={(event) => setRange(event.target.value as "7" | "30" | "90")}>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard icon="🔥" label="Current Streak" value={`${stats.streakDays} days`} />
        <StatCard icon="🍽️" label="Recipes Made" value={stats.totalRecipes} />
        <StatCard icon="🎯" label="Macro Hit Rate" value={`${stats.macroHitRate}%`} />
        <StatCard icon="⏱️" label="Time Saved" value={`${stats.hoursSaved}h`} />
      </div>

      <Card>
        <h3 className="mb-3 font-semibold text-gray-900">Macro Consistency ({range} days)</h3>
        <div className="space-y-3">
          {snapshots.slice(-12).map((snapshot) => (
            <div key={snapshot.date}>
              <p className="mb-1 text-xs text-gray-500">{format(parseISO(snapshot.date), "MMM d")}</p>
              <div className="space-y-1">
                <div className="h-1.5 rounded bg-gray-200">
                  <div
                    className="h-1.5 rounded bg-error-600"
                    style={{ width: `${Math.min(100, (snapshot.protein / maxProtein) * 100)}%` }}
                  />
                </div>
                <div className="h-1.5 rounded bg-gray-200">
                  <div
                    className="h-1.5 rounded bg-warning-500"
                    style={{ width: `${Math.min(100, (snapshot.carbs / maxCarbs) * 100)}%` }}
                  />
                </div>
                <div className="h-1.5 rounded bg-gray-200">
                  <div
                    className="h-1.5 rounded bg-success-600"
                    style={{ width: `${Math.min(100, (snapshot.fat / maxFat) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 font-semibold text-gray-900">This Week</h3>
        <div className="grid grid-cols-7 gap-2">
          {last7.map((day) => (
            <div key={day.date} className="text-center">
              <p className="text-xs text-gray-500">{format(parseISO(day.date), "EEE")}</p>
              <div className={`mx-auto mt-2 h-20 w-8 rounded ${day.macrosHit ? "bg-success-600" : "bg-gray-200"}`} />
              <p className="mt-1 text-xs text-gray-600">{day.macrosHit ? "✓" : "—"}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 font-semibold text-gray-900">Wins This Month</h3>
        <div className="space-y-3 text-sm text-gray-700">
          <p>💪 Hit macro goal {checkins.filter((item) => item.macrosHit).length}/{Math.max(1, checkins.length)} check-ins</p>
          <p>💰 Saved ${stats.moneySaved} vs frequent takeout</p>
          <p>⏱️ Saved {stats.hoursSaved} hours on planning and decisions</p>
          <p>♻️ Reduced food waste by {stats.wasteReduction}% (estimated)</p>
        </div>
      </Card>
    </div>
  );
}
