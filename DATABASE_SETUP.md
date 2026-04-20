# MacroChef 2.0 – Database Setup Guide

## What We Just Implemented

✅ **Auth Middleware** – Routes protected, redirects to login if not authenticated  
✅ **Server Actions** – Database mutations for profile, inventory, recipe logs, checkins  
✅ **App Initialization** – Loads data from Supabase on app startup  
✅ **Data Sync** – Automatic sync to Supabase when data changes  
✅ **Graceful Degradation** – App works offline with localStorage fallback

---

## Setup Instructions

### 1. Configure Environment Variables

Create `.env.local` in your project root with Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...  (for seeding only)
```

**Get these from:**
- Go to your Supabase project dashboard
- Settings → API → Project URL and Keys
- Copy the "anon" key and "service_role" key

### 2. Run Database Migrations

Option A: **Supabase Studio (Web UI)**
1. Go to SQL Editor in Supabase
2. Click "New Query"
3. Paste contents of `supabase/migrations/20260420_000001_macrochef_initial.sql`
4. Click "Run"

Option B: **Supabase CLI (Recommended)**
```bash
npm install -g supabase
supabase login
supabase db push
```

### 3. Enable Row Level Security (RLS)

In Supabase Studio:
1. Go to Authentication → Policies
2. For each table (`user_profiles`, `user_inventory`, `user_recipe_log`, `daily_checkins`):
   - Click the table
   - Click "Enable RLS"
   - Add policy:
     ```sql
     CREATE POLICY "Users can access their own data"
     ON user_profiles
     FOR ALL
     USING (auth.uid() = id)
     WITH CHECK (auth.uid() = id);
     ```

**Quick Setup Script:**
```sql
-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_recipe_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_checkins ENABLE ROW LEVEL SECURITY;

-- Create policies for user_profiles
CREATE POLICY "Users can access their own profile"
  ON user_profiles
  FOR ALL
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create policies for user_inventory
CREATE POLICY "Users can access their own inventory"
  ON user_inventory
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create policies for user_recipe_log
CREATE POLICY "Users can access their own recipe logs"
  ON user_recipe_log
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create policies for daily_checkins
CREATE POLICY "Users can access their own checkins"
  ON daily_checkins
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

### 4. Start the Dev Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Testing Checklist

### ✅ Test Auth Flow

1. **Sign Up**
   - Click "Sign Up"
   - Enter email and password
   - Should redirect to onboarding
   - Check Supabase Auth users table

2. **Onboarding → Profile Save**
   - Complete 8 steps
   - Click "Start Using MacroChef"
   - Check `user_profiles` table in Supabase
   - Should see your profile with goal, macros, etc.

3. **Log Out & Log In**
   - Click user menu (top right)
   - "Sign Out"
   - Sign in with same credentials
   - Profile should reload from database
   - Verify data persists

### ✅ Test Inventory Sync

1. **Add Ingredient**
   - Go to `/inventory`
   - Click "+ Add Ingredient"
   - Add "Chicken Breast" (1 piece)
   - Should appear in list immediately
   - Check `user_inventory` table in Supabase
   - Should see the ingredient

2. **Update Amount**
   - Increase/decrease amount
   - Change should appear in table

3. **Remove Ingredient**
   - Click delete (trash icon)
   - Should disappear from list and database

### ✅ Test Recipe Log Sync

1. **Mark Recipe as Made**
   - Go to `/recipes`
   - Click any recipe → "Mark as Made"
   - Should show success message
   - Go to `/progress`
   - "Total Recipes Made" should increase
   - Check `user_recipe_log` table in Supabase
   - Should see the log entry

2. **Check Streak Update**
   - Submit check-in (dashboard)
   - Select "✅ Yes"
   - Click "Submit Check-in"
   - Check `user_profiles` table
   - `streak_days` should increase

### ✅ Test Check-in Sync

1. **Daily Check-in**
   - Go to `/dashboard`
   - Click "End of day check-in"
   - Select "✅ Yes" or "😐 Mostly"
   - Click "Submit Check-in"
   - Check `daily_checkins` table
   - Should see today's check-in with `followed_plan` and `macros_hit`

2. **Refresh Page**
   - Refresh browser
   - Data should load from Supabase
   - Check-in should still show as submitted

### ✅ Test Offline Mode

1. **Open DevTools** (F12)
   - Go to Network tab
   - Throttle: Offline
   - Try adding inventory
   - Should work locally (stored in localStorage)
   - Go back online
   - Data should sync (check Supabase)

---

## Troubleshooting

### Issue: "Supabase env vars are missing"

**Solution:** 
- Check `.env.local` has both `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Restart dev server after adding env vars
- Check for typos in variable names

### Issue: "Not authenticated" error when adding inventory

**Solution:**
- Make sure you're logged in
- Check session with: Open DevTools → Application → Cookies → Look for `sb-` cookies
- If missing, log out and log in again

### Issue: Data doesn't persist after refresh

**Solution:**
- Check RLS policies are enabled and correct
- Verify user ID in Supabase matches session user ID
- Check browser console for error messages
- Make sure `SUPABASE_SERVICE_ROLE_KEY` is not in `.env.local` (it's only for Node.js)

### Issue: Middleware blocks all routes

**Solution:**
- Check middleware.ts config at bottom
- Make sure `/login`, `/signup`, `/` are in `publicRoutes`
- Restart dev server

### Issue: "PostgreSQL error: syntax error"

**Solution:**
- Check SQL migration syntax
- Run migrations one at a time
- Look at Supabase SQL Editor error messages
- Copy-paste SQL into ChatGPT for syntax checking

---

## What's Working Now

✅ Users can sign up and create accounts  
✅ Profiles persist to database  
✅ Inventory items sync to database  
✅ Recipe logs sync to database  
✅ Daily check-ins sync to database  
✅ Data loads from database on app init  
✅ Routes are protected with auth middleware  
✅ Graceful offline fallback with localStorage  

## What's Next (P1 Features)

❌ Push notifications setup  
❌ Scheduled notification jobs  
❌ Email verification  
❌ Password reset flow  
❌ User profile editing page  
❌ Full test coverage (currently ~15%)

---

## Files Modified/Created

**New Files:**
- `src/middleware.ts` – Auth route protection
- `src/app/actions.ts` – Server actions for DB operations
- `src/hooks/use-app-init.ts` – Initialize app on mount
- `src/components/providers/app-initializer.tsx` – App init wrapper
- `DATABASE_SETUP.md` – This file

**Modified Files:**
- `src/app/layout.tsx` – Added AppInitializer
- `src/app/inventory/page.tsx` – Sync inventory to DB
- `src/app/recipes/[id]/page.tsx` – Sync recipe logs to DB
- `src/app/dashboard/page.tsx` – Sync check-ins to DB

---

## Architecture Diagram

```
┌─────────────────────────────────────┐
│  Next.js App (Client)               │
│  ┌─────────────────────────────────┐│
│  │  useAppInit Hook                ││  ← Loads data on mount
│  │  ┌─────────────────────────────┐││
│  │  │  useAppStore (Zustand)      │││  ← Local state management
│  │  │  - profile                  │││
│  │  │  - inventory                │││
│  │  │  - recipeLogs               │││
│  │  │  - checkins                 │││
│  │  └─────────────────────────────┘││
│  │         ↓ (subscribe)  ↑ (sync) ││
│  │  ┌─────────────────────────────┐││
│  │  │  Server Actions             │││  ← Sync to Supabase
│  │  │  - saveUserProfile()        │││
│  │  │  - addInventoryItem()       │││
│  │  │  - logRecipeMade()          │││
│  │  │  - submitDailyCheckin()     │││
│  │  └─────────────────────────────┘││
│  └─────────────────────────────────┘│
└──────────────────┬──────────────────┘
                   │
         ┌─────────▼──────────┐
         │  Supabase          │
         │  ┌────────────────┐│
         │  │ Auth Service   ││
         │  └────────────────┘│
         │  ┌────────────────┐│
         │  │ PostgreSQL DB  ││
         │  │ - user_profiles││
         │  │ - inventory    ││
         │  │ - recipe_logs  ││
         │  │ - checkins     ││
         │  └────────────────┘│
         │  ┌────────────────┐│
         │  │ RLS Policies   ││
         │  └────────────────┘│
         └────────────────────┘
```

---

## Environment Variables Reference

| Variable | Example | Where to Get |
|----------|---------|--------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://abc123.supabase.co` | Supabase Dashboard → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGc...` | Supabase Dashboard → Settings → API → Anon Key |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGc...` | Supabase Dashboard → Settings → API → Service Role Key (for seeding only) |

**Note:** Variables starting with `NEXT_PUBLIC_` are visible in browser. This is intentional for Supabase's anon key (read-only by design).

---

## Next: Testing Database Operations

Once setup is complete, run:

```bash
npm run test
```

This will test:
- ✅ Recipe matching algorithm
- ✅ Grocery list generation
- ❌ Database operations (coming next)
- ❌ API endpoints (coming next)
- ❌ E2E flows (coming next)

---

## Support

If you hit issues:
1. Check browser console (F12) for error messages
2. Check Supabase logs: Dashboard → Logs
3. Verify RLS policies are enabled
4. Make sure you're logged in (check cookies)
5. Try `localStorage.clear()` to reset local state

Good luck! 🚀
