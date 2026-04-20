import { NextRequest, NextResponse } from "next/server";
import { getTopRecommendations } from "@/lib/recommendations";
import { SEED_RECIPES } from "@/lib/recipes/seed";
import { checkRateLimit } from "@/lib/server/rate-limit";
import type {
  BehaviorPattern,
  InventoryItem,
  UserProfile,
  UserRecipeLog,
} from "@/types/domain";

interface RecommendationRequestBody {
  profile: UserProfile;
  inventory: InventoryItem[];
  history: UserRecipeLog[];
  behavior: BehaviorPattern;
  limit?: number;
}

export async function POST(request: NextRequest) {
  const ipAddress =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";

  const rateLimitResult = checkRateLimit({
    key: "recommendations",
    identifier: ipAddress,
    limit: 60,
    windowMs: 60_000,
  });

  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      {
        error: "Too many requests. Please retry shortly.",
        retryAfterMs: rateLimitResult.retryAfterMs,
      },
      { status: 429 },
    );
  }

  try {
    const body = (await request.json()) as RecommendationRequestBody;
    if (!body?.profile || !body?.inventory || !body?.history || !body?.behavior) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const recommendations = await getTopRecommendations({
      recipes: SEED_RECIPES,
      profile: body.profile,
      inventory: body.inventory,
      history: body.history,
      behavior: body.behavior,
      limit: Math.min(Math.max(body.limit ?? 20, 1), 20),
    });

    return NextResponse.json({
      recommendations,
      cachedForMs: 60 * 60 * 1000,
    });
  } catch (error) {
    console.error("Failed to compute recommendations:", error);
    return NextResponse.json(
      { error: "Failed to compute recommendations." },
      { status: 500 },
    );
  }
}
