# MacroChef 2.0

MacroChef is an AI-powered nutrition execution system focused on daily meal prescriptions that match user macros, kitchen inventory, and behavioral patterns.

## Stack
- Next.js (App Router) + TypeScript
- Tailwind CSS
- React Hook Form
- Zustand + React Query
- Supabase (Auth + Postgres + RLS, via migrations in `supabase/migrations`)

## Implemented in this version
- Auth pages: `/signup`, `/login`
- 8-step onboarding: `/onboarding`
- Daily prescription dashboard: `/dashboard`
- Recipe browser + detail: `/recipes`, `/recipes/[id]`
- Inventory management: `/inventory`
- Weekly planner: `/meal-plan`
- Grocery list workflow: `/grocery-list/[id]`
- Progress dashboard: `/progress`
- Notification settings: `/notifications`
- Rotation page: `/rotation`
- Core matching algorithm: `src/lib/recipeMatching.ts`
- Behavioral learning + rotation logic: `src/lib/behavior.ts`
- Weekly plan generator: `src/lib/meal-plan.ts`
- Grocery generator: `src/lib/grocery.ts`
- Progress analytics: `src/lib/progress.ts`
- Notification scheduler scaffold: `src/lib/notifications.ts`
- Macro progress + streak/check-in baseline
- Supabase schema + starter RLS policies:
  - `supabase/migrations/20260420_000001_macrochef_initial.sql`

## Local setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env.local
```
Set:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (required only for seeding)

3. Run migrations in Supabase SQL editor or via CLI.

4. Start dev server:
```bash
npm run dev
```

5. Optional: seed recipes + ingredients into Supabase:
```bash
npm run seed:recipes
```

6. Run tests:
```bash
npm run test
```

Open [http://localhost:3000](http://localhost:3000).

## Notes
- App currently uses local seed recipe data (`src/lib/recipes/seed.ts`) for MVP speed.
- Auth gracefully degrades if Supabase env vars are not set.
- Recipe recommendations combine macro fit, ingredient availability, preferences, variety, and practical constraints.

## Next steps
- Persist onboarding/profile/inventory to Supabase tables.
- Add server actions/edge functions for scoring and behavior updates.
- Add paginated recipe queries from DB and image storage.
- Add scheduled notifications and full check-in analytics.
