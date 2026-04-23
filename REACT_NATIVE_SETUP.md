# MacroChef React Native Setup

This is the React Native Expo version of MacroChef - a personalized meal planning app with macro tracking.

## Project Structure

```
├── App.tsx                    # Main entry point with navigation
├── src/
│   ├── screens/               # App screens
│   │   ├── AuthScreen.tsx     # Login/Signup
│   │   ├── DashboardScreen.tsx # Home dashboard
│   │   ├── RecipesScreen.tsx  # Recipe browser
│   │   └── InventoryScreen.tsx # Inventory management
│   ├── lib/
│   │   └── supabase.ts        # Supabase client
│   ├── store/
│   │   └── appStore.ts        # Zustand state management
│   └── types/
│       └── domain.ts          # TypeScript interfaces
├── app.json                   # Expo configuration
├── tsconfig.json              # TypeScript config
└── package.json               # Dependencies
```

## Prerequisites

- Node.js 18+ and npm/yarn
- Xcode (for iOS) - you're already downloading this
- Android Studio (for Android, optional)
- Expo CLI: `npm install -g expo-cli`

## Setup Instructions

### 1. Install Dependencies

```bash
cd macrochef-2
npm install
```

### 2. Configure Supabase

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Get your Supabase credentials:
   - Go to https://app.supabase.com
   - Open your project
   - Settings → API → Copy `Project URL` and `anon public key`

3. Paste into `.env.local`:
   ```
   EXPO_PUBLIC_SUPABASE_URL=your_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_key
   ```

### 3. Run on iOS Simulator

Once Xcode finishes installing:

```bash
# Start the Expo dev server
npm start

# Then press 'i' to open iOS simulator
# Or scan QR code with Expo Go app
```

### 4. Features Implemented

✅ **Auth Screen** - Email/password signup and signin with Supabase
✅ **Dashboard** - View streak, daily macros, stats
✅ **Recipes Screen** - Browse recipes with filters (breakfast, lunch, dinner, snack)
✅ **Inventory Screen** - Add/manage ingredients with staple flag
✅ **Dark Theme** - Navy/Sage Green color scheme
✅ **State Management** - Zustand for app state
✅ **Secure Storage** - Tokens stored securely with expo-secure-store

## Available Scripts

- `npm start` - Start Expo dev server
- `npm run ios` - Run on iOS simulator
- `npm run android` - Run on Android emulator
- `npm run web` - Run web version

## Next Steps

1. Test authentication flow
2. Load recipes from Supabase
3. Test inventory add/remove
4. Implement daily check-in logging
5. Add remaining screens (meals, progress)
6. Prepare for App Store submission

## Database

The Supabase schema is already set up with these tables:
- user_profiles
- recipes
- recipe_ingredients
- user_inventory
- daily_checkins
- user_recipe_log
- user_rotation
- user_behavior_patterns

## Design System

**Colors:**
- Deep Navy: #0F1419
- Charcoal: #1A1F2E
- Sage Green: #5A8A7A (primary)
- Muted Gold: #C4A574 (accent)
- Muted Text: #8B93A0

**Typography:**
- Headings: Bold/SemiBold
- Body: Regular
- Dark mode throughout

## Troubleshooting

**Module not found errors:**
- Delete `node_modules` and `.expo`
- Run `npm install` again
- Clear cache: `expo start -c`

**Supabase connection errors:**
- Verify `.env.local` variables
- Check network connectivity
- Restart dev server

**iOS simulator issues:**
- Ensure Xcode is fully installed
- Try resetting simulator: Simulator → Device → Erase All Content and Settings
