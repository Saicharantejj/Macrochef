"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { generateUserRotation } from "@/lib/behavior";
import { calculateRemainingMacros } from "@/lib/macro";
import { getTopRecommendations, preScoreTopRecipes } from "@/lib/recommendations";
import { getIngredientAvailability } from "@/lib/recipes/repository";
import { useAllRecipes } from "@/hooks/use-recipes";
import { MacroProgressCard } from "@/components/dashboard/macro-progress-card";
import { PrescribedRecipeCard } from "@/components/dashboard/prescribed-recipe-card";
import { StreakCard } from "@/components/dashboard/streak-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/store/app-store";

export default function DashboardPage() {
  const { data: recipes, isLoading } = useAllRecipes();
  const profile = useAppStore((state) => state.profile);
  const inventory = useAppStore((state) => state.inventory);
  const recipeLogs = useAppStore((state) => state.recipeLogs);
  const behavior = useAppStore((state) => state.behavior);
  const todaysMacros = useAppStore((state) => state.todaysMacros);
  const submitCheckin = useAppStore((state) => state.submitCheckin);
  const latestMilestone = useAppStore((state) => state.latestMilestone);

  const [topIds, setTopIds] = useState<string[]>([]);
  const [topReasons, setTopReasons] = useState<Record<string, string[]>>({});
  const [altOpen, setAltOpen] = useState(false);
  const [checkinOpen, setCheckinOpen] = useState(false);
  const [checkinStatus, setCheckinStatus] = useState<"yes" | "mostly" | "nope">("yes");
  const [checkinReason, setCheckinReason] = useState("");
  const [recommendationError, setRecommendationError] = useState<string | null>(null);

  useEffect(() => {
    if (!recipes?.length) return;

    let active = true;

    preScoreTopRecipes({
      recipes,
      profile,
      inventory,
      history: recipeLogs,
      behavior,
    });

    const fetchRecommendations = async () => {
      try {
        const response = await fetch("/api/recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile,
            inventory,
            history: recipeLogs,
            behavior,
            limit: 20,
          }),
        });

        if (!response.ok) {
          throw new Error(`Recommendations API failed (${response.status})`);
        }

        const payload = (await response.json()) as {
          recommendations: Array<{ recipeId: string; score: number; reasons: string[] }>;
        };

        if (!active) return;
        const sorted = [...payload.recommendations].sort((a, b) => b.score - a.score);
        setTopIds(sorted.slice(0, 4).map((item) => item.recipeId));
        setTopReasons(
          sorted.reduce<Record<string, string[]>>((acc, score) => {
            acc[score.recipeId] = score.reasons;
            return acc;
          }, {}),
        );
        setRecommendationError(null);
      } catch (apiError) {
        console.error(apiError);
        const fallbackScores = await getTopRecommendations({
          recipes,
          profile,
          inventory,
          history: recipeLogs,
          behavior,
          limit: 20,
        });
        if (!active) return;
        const sorted = [...fallbackScores].sort((a, b) => b.score - a.score);
        setTopIds(sorted.slice(0, 4).map((item) => item.recipeId));
        setTopReasons(
          sorted.reduce<Record<string, string[]>>((acc, score) => {
            acc[score.recipeId] = score.reasons;
            return acc;
          }, {}),
        );
        setRecommendationError("Using offline recommendation fallback.");
      }
    };

    void fetchRecommendations();

    return () => {
      active = false;
    };
  }, [recipes, profile, inventory, recipeLogs, behavior]);

  const topRecipe = recipes?.find((recipe) => recipe.id === topIds[0]) ?? null;
  const alternatives = (recipes ?? []).filter((recipe) => topIds.slice(1, 4).includes(recipe.id));
  const remaining = calculateRemainingMacros(profile.dailyMacros, todaysMacros);
  const rotation = useMemo(() => generateUserRotation(recipeLogs, recipes ?? []), [recipeLogs, recipes]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-brand-600 to-brand-800 p-6 text-white">
        <h1 className="text-3xl font-bold">Good morning, {profile.name}! 👋</h1>
        <p className="mt-1 text-brand-50">Here&apos;s what you should eat today.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/meal-plan" className="rounded-lg bg-white/15 px-3 py-1.5 text-sm font-medium text-white">
            Weekly plan
          </Link>
          <Link href="/progress" className="rounded-lg bg-white/15 px-3 py-1.5 text-sm font-medium text-white">
            Progress
          </Link>
          <Link href="/inventory" className="rounded-lg bg-white/15 px-3 py-1.5 text-sm font-medium text-white">
            Kitchen
          </Link>
        </div>
      </div>

      <MacroProgressCard target={profile.dailyMacros} consumed={todaysMacros} remaining={remaining} />

      <section>
        <h2 className="text-2xl font-bold text-gray-900">Your meal for today</h2>
        <p className="mb-4 text-gray-600">Picked based on macro fit, inventory, and your behavior.</p>
        {recommendationError ? (
          <p className="mb-2 text-sm text-warning-600">{recommendationError}</p>
        ) : null}

        {isLoading ? (
          <Skeleton className="h-72 w-full" />
        ) : topRecipe ? (
          <PrescribedRecipeCard
            recipe={topRecipe}
            reasons={topReasons[topRecipe.id] ?? []}
            availableCount={getIngredientAvailability(topRecipe, inventory).availableCount}
            totalCount={topRecipe.ingredients.length}
          />
        ) : (
          <Card>
            <p className="text-sm text-gray-600">No recipes found. Seed data may be missing.</p>
          </Card>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          {topRecipe ? (
            <Link href={`/recipes/${topRecipe.id}`}>
              <Button size="lg">🍳 Start Cooking</Button>
            </Link>
          ) : null}
          <Button size="lg" variant="outline" onClick={() => setAltOpen(true)}>
            Pick Something Else
          </Button>
          <Button size="lg" variant="ghost" onClick={() => setCheckinOpen(true)}>
            End of day check-in
          </Button>
        </div>
      </section>

      {rotation.length > 0 ? (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Your Regular Rotation</h3>
              <p className="text-sm text-gray-600">
                These are your go-to meals ({rotation.length} recipes)
              </p>
            </div>
            <Link href="/rotation">
              <Button variant="link">See all →</Button>
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {rotation.slice(0, 5).map((item) => (
              <Card key={item.recipe.id} className="min-w-64">
                <h4 className="font-semibold text-gray-900">{item.recipe.name}</h4>
                <p className="text-sm text-gray-600">{item.recipe.description}</p>
                <Badge className="mt-2" variant="secondary">
                  Made {item.timesMade}x
                </Badge>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      <StreakCard streakDays={profile.streakDays} />

      {latestMilestone ? (
        <Card className="border-success-600 bg-success-100">
          <p className="text-sm font-semibold text-success-700">Milestone unlocked: {latestMilestone.days} days</p>
          <p className="text-sm text-success-700">{latestMilestone.message}</p>
        </Card>
      ) : null}

      <Modal title="Alternative recipes" open={altOpen} onClose={() => setAltOpen(false)}>
        <div className="space-y-2">
          {alternatives.map((recipe) => (
            <Card key={recipe.id} className="p-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-gray-900">{recipe.name}</p>
                  <p className="text-sm text-gray-600">{recipe.cookTimeMinutes} min • {recipe.macros.protein}g protein</p>
                </div>
                <Link href={`/recipes/${recipe.id}`}>
                  <Button size="sm">Select</Button>
                </Link>
              </div>
            </Card>
          ))}
          {!alternatives.length ? (
            <p className="text-sm text-gray-600">No alternatives available yet.</p>
          ) : null}
        </div>
      </Modal>

      <Modal title="End of day check-in" open={checkinOpen} onClose={() => setCheckinOpen(false)}>
        <p className="text-sm text-gray-700">Did you follow the meal plan today?</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Button variant={checkinStatus === "yes" ? "primary" : "outline"} onClick={() => setCheckinStatus("yes")}>
            ✅ Yes
          </Button>
          <Button variant={checkinStatus === "mostly" ? "primary" : "outline"} onClick={() => setCheckinStatus("mostly")}>
            😐 Mostly
          </Button>
          <Button variant={checkinStatus === "nope" ? "primary" : "outline"} onClick={() => setCheckinStatus("nope")}>
            ❌ Nope
          </Button>
        </div>
        {checkinStatus === "nope" ? (
          <div className="mt-3">
            <p className="mb-1 text-sm text-gray-700">What happened?</p>
            <Textarea
              value={checkinReason}
              onChange={(event) => setCheckinReason(event.target.value)}
              placeholder="Too tired, no time, missing ingredients..."
            />
          </div>
        ) : null}
        <Button
          className="mt-4 w-full"
          onClick={async () => {
            try {
              const checkinData = {
                followedPlan: checkinStatus,
                macrosHit: checkinStatus !== "nope",
                reasonNotFollowed: checkinReason,
              };

              // Update local store
              submitCheckin(checkinData);

              // Sync to Supabase
              const { submitDailyCheckin } = await import("@/app/actions");
              submitDailyCheckin(checkinData).catch((error) => {
                console.error("Failed to sync checkin:", error);
              });

              setCheckinOpen(false);
              setCheckinReason("");
            } catch (error) {
              console.error("Failed to submit checkin:", error);
            }
          }}
        >
          Submit Check-in
        </Button>
      </Modal>
    </div>
  );
}
