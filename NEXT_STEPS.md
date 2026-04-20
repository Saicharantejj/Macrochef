# MacroChef 2.0 – Immediate Action Items

## Status: 65% Complete – Ready for Database Integration

The app is **fully functional as a local MVP** with in-memory state management. To ship, we need to connect it to Supabase.

---

## 🚨 Critical Path (Must Do Before Launch)

### Week 1: Database + Auth (3-4 days)

#### Day 1: Supabase Setup
- [ ] Run migrations: `npm run supabase db push` 
- [ ] Enable RLS policies in Supabase console
- [ ] Test auth signup/login flow
- [ ] Create user profile after auth
- [ ] Add auth middleware to protect routes

**Files to modify:**
- `src/middleware.ts` – Add auth checks
- `src/lib/supabase/server.ts` – Complete auth helper
- `supabase/migrations/*.sql` – Enable row_level_security

#### Day 2: Profile Persistence
- [ ] Save onboarding data to `user_profiles` table
- [ ] Load profile on app init
- [ ] Sync profile updates to DB
- [ ] Add server action: `saveUserProfile()`

**Files to create:**
- `src/app/actions.ts` – Server actions for DB mutations

**Files to modify:**
- `src/store/app-store.ts` – Add effect to sync Zustand → DB
- `src/app/layout.tsx` – Load user profile on mount

#### Day 3: Inventory + Recipe Log Persistence
- [ ] Save inventory items to `user_inventory` table
- [ ] Load inventory on app init
- [ ] Save recipe logs to `user_recipe_log` on mark-as-made
- [ ] Add server actions: `addInventoryItem()`, `markRecipeMade()`

**Files to modify:**
- `src/store/app-store.ts` – Add persistence hooks
- `src/app/api/` – Create mutations endpoints (optional, server actions preferred)

#### Day 4: Testing + Bug Fixes
- [ ] Test full signup → onboarding → dashboard flow
- [ ] Test inventory add → recipe made → grocery list
- [ ] Fix any data sync bugs
- [ ] Add error handling for DB failures

**Test scenarios:**
1. Sign up with new email
2. Complete onboarding
3. Add ingredients to inventory
4. Generate meal plan
5. Mark recipe as made
6. Generate grocery list
7. Log out and log back in → data persists

---

### Week 2: Notifications + Polish (4-5 days)

#### Day 5: Push Notification Setup
- [ ] Choose service: **Expo Push Notifications** (recommended)
- [ ] Install `expo-notifications` package
- [ ] Add notification permission request on app init
- [ ] Implement `src/lib/notifications.ts`
- [ ] Create background job for scheduled notifications

**Scheduled notifications to implement:**
- 7:00 AM – Breakfast reminder
- 12:00 PM – Lunch reminder
- 6:00 PM – Dinner reminder
- 9:00 PM – Evening check-in

**Recommended:** Use **Trigger.dev** (serverless job queue, free tier)
```bash
npm install @trigger.dev/sdk
```

#### Day 6-7: Testing + Accessibility
- [ ] Run Lighthouse audit
- [ ] Fix accessibility issues (ARIA labels, color contrast)
- [ ] Test on mobile devices
- [ ] Run `npm run test` – fix any failing tests
- [ ] Add component tests (React Testing Library)

#### Day 8: Final Polish
- [ ] Add error boundaries
- [ ] Improve error messages
- [ ] Test error scenarios (network down, DB unavailable)
- [ ] Performance optimization (image lazy loading)

---

## 📋 Implementation Details

### 1. Supabase Connection Template

```typescript
// src/app/actions.ts (Server Actions)
'use server'
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function saveUserProfile(profile: UserProfile) {
  const supabase = await getSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) throw new Error('Not authenticated');
  
  const { error } = await supabase
    .from('user_profiles')
    .upsert({
      id: user.id,
      goal: profile.goal,
      specific_diet: profile.specificDiet,
      daily_calories: profile.dailyMacros.calories,
      // ... other fields
    });
  
  if (error) throw error;
}

export async function markRecipeMade(recipe: Recipe) {
  const supabase = await getSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) throw new Error('Not authenticated');
  
  const { error } = await supabase
    .from('user_recipe_log')
    .insert({
      user_id: user.id,
      recipe_id: recipe.id,
      made_date: new Date().toISOString().split('T')[0],
      completed: true,
    });
  
  if (error) throw error;
}
```

### 2. Zustand Sync Pattern

```typescript
// src/store/app-store.ts
const { setProfile } = useAppStore.setState;

useEffect(() => {
  const unsubscribe = useAppStore.subscribe(
    (state) => state.profile,
    async (profile) => {
      try {
        await saveUserProfile(profile);
      } catch (error) {
        console.error('Failed to sync profile', error);
        // Show toast: "Changes couldn't be saved"
      }
    }
  );
  
  return unsubscribe;
}, []);
```

### 3. Auth Middleware

```typescript
// src/middleware.ts
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function middleware(request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();
  
  const publicRoutes = ['/login', '/signup', '/'];
  const isPublic = publicRoutes.some(route => 
    request.nextUrl.pathname.startsWith(route)
  );
  
  if (!session && !isPublic) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  if (session && (request.nextUrl.pathname === '/login' || 
                   request.nextUrl.pathname === '/signup')) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
}
```

---

## 🎯 Success Criteria

### Launch Checklist

- [ ] **Persistence**: Data survives page refresh
- [ ] **Auth**: Can sign up, log in, log out
- [ ] **Core Flow**: Onboarding → Dashboard → Mark Recipe Made → Progress
- [ ] **Database**: All user data in Supabase
- [ ] **Notifications**: At least one notification working
- [ ] **Tests**: 50%+ code coverage, no failing tests
- [ ] **Performance**: Lighthouse >80 on all metrics
- [ ] **Mobile**: Works on 375px viewport

### Post-Launch Improvements

- [ ] User profile editing page
- [ ] Recipe ratings/reviews
- [ ] Social sharing (Twitter, WhatsApp)
- [ ] PDF export for grocery lists
- [ ] Dark mode
- [ ] Multiple device sync

---

## 📊 Time Estimate

| Task | Days | Effort |
|------|------|--------|
| Database setup + auth | 2 | 16h |
| Profile persistence | 1 | 8h |
| Inventory + logs | 1 | 8h |
| Testing + fixes | 1 | 8h |
| Notifications | 2 | 16h |
| Testing + polish | 2 | 16h |
| **TOTAL** | **9** | **72h** |

**Timeline:** ~2 weeks with focused effort

---

## 🔗 Key Files to Modify

**Priority order:**

1. `src/middleware.ts` – ← Start here
2. `supabase/migrations/` – Run migrations
3. `src/app/actions.ts` – Create server actions
4. `src/store/app-store.ts` – Add sync logic
5. `src/lib/notifications.ts` – Implement notifications
6. `src/app/layout.tsx` – Initialize app

---

## 💡 Tips

1. **Test incrementally** – After each day's work, verify the flow works
2. **Use Supabase Studio** – Visually inspect table changes
3. **Add loading states** – Show spinners while DB operations happen
4. **Error handling** – Always show user feedback for failures
5. **Env variables** – Keep `.env.example` up to date

---

## 🆘 If Stuck

- **Auth issues?** Check `getSupabaseServerClient()` initialization
- **Data not persisting?** Enable RLS on tables and create policies
- **Notifications not working?** Verify device token is saved
- **Slow performance?** Check database query complexity with `EXPLAIN ANALYZE`

---

## ✅ Definition of "Launch Ready"

- [x] Feature-complete per spec
- [ ] Database connected
- [ ] Auth working
- [ ] Data persists
- [ ] Notifications scheduled
- [ ] 50%+ test coverage
- [ ] No critical bugs
- [ ] Deployed to production

You're ~6 days away from "launch ready" 🚀
