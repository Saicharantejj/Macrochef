-- DAILY MACRO GOALS
CREATE TABLE IF NOT EXISTS daily_macro_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  daily_calories INTEGER,
  daily_protein DECIMAL,
  daily_carbs DECIMAL,
  daily_fat DECIMAL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id)
);

-- FOOD LOGS (what user ate)
CREATE TABLE IF NOT EXISTS food_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  food_name TEXT NOT NULL,
  serving_size TEXT,
  quantity DECIMAL,
  calories INTEGER,
  protein DECIMAL,
  carbs DECIMAL,
  fat DECIMAL,
  meal_type TEXT, -- breakfast, lunch, dinner, snack
  logged_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- USER PROGRESS (weight tracking)
CREATE TABLE IF NOT EXISTS user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  weight DECIMAL NOT NULL, -- in kg or lbs
  weight_unit TEXT DEFAULT 'kg', -- kg or lbs
  body_measurements JSONB, -- {chest, waist, hips, arms, thighs}
  progress_photos TEXT[], -- URLs to photos
  logged_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  notes TEXT
);

-- WORKOUTS
CREATE TABLE IF NOT EXISTS workouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  exercise_name TEXT NOT NULL,
  duration_minutes INTEGER,
  calories_burned INTEGER,
  sets INTEGER,
  reps INTEGER,
  weight_used DECIMAL,
  notes TEXT,
  logged_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- FOOD DATABASE (for barcode scanning & quick entry)
CREATE TABLE IF NOT EXISTS food_database (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  barcode TEXT UNIQUE,
  serving_size TEXT,
  serving_unit TEXT, -- g, ml, cup, piece
  calories INTEGER,
  protein DECIMAL,
  carbs DECIMAL,
  fat DECIMAL,
  brand TEXT,
  category TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_food_logs_user_id ON food_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_food_logs_logged_at ON food_logs(logged_at);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_workouts_user_id ON workouts(user_id);
CREATE INDEX IF NOT EXISTS idx_food_database_barcode ON food_database(barcode);
