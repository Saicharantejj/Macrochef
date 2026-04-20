create extension if not exists "uuid-ossp";

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamp default now(),
  goal varchar(50),
  specific_diet varchar(50),
  daily_calories integer,
  daily_protein integer,
  daily_carbs integer,
  daily_fat integer,
  time_available varchar(20),
  eating_pattern varchar(20),
  skill_level varchar(20),
  household_size integer default 1,
  macro_tolerance integer default 10,
  notifications_enabled boolean default true,
  streak_days integer default 0,
  total_recipes_made integer default 0,
  last_activity_date date
);

create table if not exists public.user_equipment (
  user_id uuid references public.user_profiles(id) on delete cascade,
  equipment varchar(50),
  primary key (user_id, equipment)
);

create table if not exists public.user_restrictions (
  user_id uuid references public.user_profiles(id) on delete cascade,
  restriction_type varchar(20),
  restriction_value varchar(100),
  primary key (user_id, restriction_type, restriction_value)
);

create table if not exists public.recipes (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamp default now(),
  name varchar(200) not null,
  description text,
  image_url text,
  cook_time_minutes integer,
  difficulty varchar(20),
  servings integer default 2,
  calories integer,
  protein integer,
  carbs integer,
  fat integer,
  instructions jsonb,
  cuisine_type varchar(50),
  meal_type varchar(50),
  tags text[],
  equipment_needed text[],
  times_made integer default 0,
  avg_rating decimal(3, 2),
  total_ratings integer default 0
);

create table if not exists public.recipe_ingredients (
  id uuid primary key default uuid_generate_v4(),
  recipe_id uuid references public.recipes(id) on delete cascade,
  ingredient_name varchar(200),
  amount decimal(10, 2),
  unit varchar(50),
  optional boolean default false,
  calories_per_unit decimal(10, 2),
  protein_per_unit decimal(10, 2),
  carbs_per_unit decimal(10, 2),
  fat_per_unit decimal(10, 2)
);

create table if not exists public.user_inventory (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.user_profiles(id) on delete cascade,
  ingredient_name varchar(200),
  amount decimal(10, 2),
  unit varchar(50),
  added_date date default current_date,
  expiry_date date,
  is_staple boolean default false,
  unique(user_id, ingredient_name)
);

create table if not exists public.user_recipe_log (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.user_profiles(id) on delete cascade,
  recipe_id uuid references public.recipes(id),
  made_date date default current_date,
  completed boolean default true,
  skip_reason varchar(50),
  skip_reason_note text,
  rating integer check (rating >= 1 and rating <= 5),
  created_at timestamp default now()
);

create table if not exists public.daily_checkins (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.user_profiles(id) on delete cascade,
  checkin_date date default current_date,
  followed_plan boolean,
  reason_not_followed varchar(50),
  macros_hit boolean,
  calories_consumed integer,
  protein_consumed integer,
  carbs_consumed integer,
  fat_consumed integer,
  created_at timestamp default now(),
  unique(user_id, checkin_date)
);

create table if not exists public.user_rotation (
  user_id uuid references public.user_profiles(id) on delete cascade,
  recipe_id uuid references public.recipes(id) on delete cascade,
  times_made integer default 0,
  last_made_date date,
  avg_rating decimal(3, 2),
  added_to_rotation_at timestamp default now(),
  primary key (user_id, recipe_id)
);

create table if not exists public.user_behavior_patterns (
  user_id uuid primary key references public.user_profiles(id) on delete cascade,
  favorite_proteins jsonb default '[]',
  favorite_cuisines jsonb default '[]',
  avg_cook_time_minutes integer,
  day_patterns jsonb default '{}',
  repeat_rate decimal(3, 2),
  last_updated timestamp default now()
);

create table if not exists public.grocery_lists (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.user_profiles(id) on delete cascade,
  name varchar(200),
  created_date date default current_date,
  status varchar(20) default 'pending',
  items jsonb,
  estimated_cost decimal(10, 2)
);

create index if not exists idx_recipe_cuisine on public.recipes(cuisine_type);
create index if not exists idx_recipe_tags on public.recipes using gin(tags);
create index if not exists idx_inventory_user on public.user_inventory(user_id);
create index if not exists idx_recipe_log_user on public.user_recipe_log(user_id, made_date desc);
create index if not exists idx_checkins_user on public.daily_checkins(user_id, checkin_date desc);

alter table public.user_profiles enable row level security;
alter table public.user_equipment enable row level security;
alter table public.user_restrictions enable row level security;
alter table public.user_inventory enable row level security;
alter table public.user_recipe_log enable row level security;
alter table public.daily_checkins enable row level security;
alter table public.user_rotation enable row level security;
alter table public.user_behavior_patterns enable row level security;
alter table public.grocery_lists enable row level security;

drop policy if exists "recipes_read_all" on public.recipes;
create policy "recipes_read_all"
  on public.recipes
  for select
  using (true);

drop policy if exists "recipe_ingredients_read_all" on public.recipe_ingredients;
create policy "recipe_ingredients_read_all"
  on public.recipe_ingredients
  for select
  using (true);

drop policy if exists "profiles_self_access" on public.user_profiles;
create policy "profiles_self_access"
  on public.user_profiles
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "equipment_self_access" on public.user_equipment;
create policy "equipment_self_access"
  on public.user_equipment
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "restrictions_self_access" on public.user_restrictions;
create policy "restrictions_self_access"
  on public.user_restrictions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "inventory_self_access" on public.user_inventory;
create policy "inventory_self_access"
  on public.user_inventory
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "recipe_log_self_access" on public.user_recipe_log;
create policy "recipe_log_self_access"
  on public.user_recipe_log
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "checkins_self_access" on public.daily_checkins;
create policy "checkins_self_access"
  on public.daily_checkins
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "rotation_self_access" on public.user_rotation;
create policy "rotation_self_access"
  on public.user_rotation
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "behavior_self_access" on public.user_behavior_patterns;
create policy "behavior_self_access"
  on public.user_behavior_patterns
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "grocery_self_access" on public.grocery_lists;
create policy "grocery_self_access"
  on public.grocery_lists
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
