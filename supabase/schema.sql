-- ============================================================================
-- FITCORE — Complete Supabase Schema, Secure RLS Policies & Demo Seed Data
-- Run this entire file once in your Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Fixed Demo Gym UUID used by the public showcase / demo layer
-- Private customer & health records remain strictly isolated behind auth.uid() RLS.

-- 1. GYMS
CREATE TABLE IF NOT EXISTS public.gyms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  owner_auth_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. GYM BRANDING
CREATE TABLE IF NOT EXISTS public.gym_branding (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID UNIQUE NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  gym_name TEXT NOT NULL DEFAULT 'FITCORE',
  tagline TEXT NOT NULL DEFAULT 'Train Simple. Stay Consistent.',
  logo_url TEXT DEFAULT '',
  logo_preset TEXT NOT NULL DEFAULT 'zap',
  accent_color TEXT NOT NULL DEFAULT '#C5FA35',
  phone TEXT NOT NULL DEFAULT '+91 98200 11223',
  email TEXT NOT NULL DEFAULT 'hello@fitcore.club',
  address TEXT NOT NULL DEFAULT '24 Linking Road, Bandra West, Mumbai 400050',
  opening_hours TEXT NOT NULL DEFAULT 'Mon–Sat: 5:30 AM – 10:30 PM | Sun: 7:00 AM – 2:00 PM',
  is_demo BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. MEMBERSHIP PLANS
CREATE TABLE IF NOT EXISTS public.membership_plans (
  id TEXT PRIMARY KEY,
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  duration_days INTEGER NOT NULL CHECK (duration_days > 0),
  price_inr INTEGER NOT NULL CHECK (price_inr >= 0),
  badge TEXT,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. MEMBERS (Demo directory records — NO sensitive personal health data stored here)
CREATE TABLE IF NOT EXISTS public.members (
  id TEXT PRIMARY KEY,
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  goal_summary TEXT NOT NULL DEFAULT 'Stay fit',
  reminder_message TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. PRIVATE MEMBER HEALTH & ONBOARDING PROFILES (Strictly auth-gated, never public)
CREATE TABLE IF NOT EXISTS public.private_member_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  age INTEGER,
  height_cm NUMERIC(5,1),
  current_weight_kg NUMERIC(5,1),
  target_weight_kg NUMERIC(5,1),
  fitness_goal TEXT,
  experience_level TEXT,
  physical_limitations JSONB DEFAULT '[]'::jsonb,
  food_preferences JSONB DEFAULT '{}'::jsonb,
  onboarding_answers JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. MEMBERSHIPS
CREATE TABLE IF NOT EXISTS public.memberships (
  id TEXT PRIMARY KEY,
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL REFERENCES public.membership_plans(id) ON DELETE RESTRICT,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('paid', 'pending', 'overdue')),
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. ATTENDANCE (Unique constraint prevents duplicate daily check-ins!)
CREATE TABLE IF NOT EXISTS public.attendance (
  id TEXT PRIMARY KEY,
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  member_name TEXT NOT NULL,
  attendance_date DATE NOT NULL DEFAULT CURRENT_DATE,
  check_in_time TEXT NOT NULL DEFAULT '07:30',
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT unique_daily_attendance UNIQUE (member_id, attendance_date)
);

-- 8. WORKOUT PLANS (Private per authenticated user)
CREATE TABLE IF NOT EXISTS public.workout_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  weekly_split JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. WORKOUT LOGS (Private per authenticated user)
CREATE TABLE IF NOT EXISTS public.workout_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  workout_date DATE NOT NULL DEFAULT CURRENT_DATE,
  day_title TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 40,
  entries JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. NUTRITION PLANS (Private per authenticated user)
CREATE TABLE IF NOT EXISTS public.nutrition_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  plan_date DATE NOT NULL DEFAULT CURRENT_DATE,
  meals JSONB NOT NULL,
  water_ml INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. PROGRESS RECORDS (Private per authenticated user)
CREATE TABLE IF NOT EXISTS public.progress_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  record_date DATE NOT NULL DEFAULT CURRENT_DATE,
  weight_kg NUMERIC(5,1),
  milestone_title TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. PAYMENTS
CREATE TABLE IF NOT EXISTS public.payments (
  id TEXT PRIMARY KEY,
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  member_name TEXT NOT NULL,
  plan_name TEXT NOT NULL,
  amount_inr INTEGER NOT NULL CHECK (amount_inr >= 0),
  status TEXT NOT NULL DEFAULT 'paid' CHECK (status IN ('paid', 'pending')),
  method TEXT NOT NULL DEFAULT 'UPI',
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 13. ANNOUNCEMENTS
CREATE TABLE IF NOT EXISTS public.announcements (
  id TEXT PRIMARY KEY,
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'update' CHECK (category IN ('update', 'holiday', 'offer')),
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 14. RENEWAL REQUESTS
CREATE TABLE IF NOT EXISTS public.renewal_requests (
  id TEXT PRIMARY KEY,
  gym_id UUID NOT NULL REFERENCES public.gyms(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  member_name TEXT NOT NULL,
  current_plan_id TEXT NOT NULL,
  current_plan_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved')),
  is_demo BOOLEAN NOT NULL DEFAULT false,
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) — Enabled on ALL tables
-- Private personal & health data is strictly blocked for unauthenticated users.
-- Only explicit fictional demo rows (is_demo = true) in the demo gym are accessible
-- for the interactive MVP demonstration.
-- ============================================================================

ALTER TABLE public.gyms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gym_branding ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.private_member_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nutrition_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.renewal_requests ENABLE ROW LEVEL SECURITY;

-- Private Health & Personal Tables: Strict auth.uid() isolation (NO anon access)
CREATE POLICY "Private profile owner only"
  ON public.private_member_profiles FOR ALL
  TO authenticated
  USING (auth.uid() = auth_user_id)
  WITH CHECK (auth.uid() = auth_user_id);

CREATE POLICY "Workout plans owner only"
  ON public.workout_plans FOR ALL
  TO authenticated
  USING (auth.uid() = auth_user_id)
  WITH CHECK (auth.uid() = auth_user_id);

CREATE POLICY "Workout logs owner only"
  ON public.workout_logs FOR ALL
  TO authenticated
  USING (auth.uid() = auth_user_id)
  WITH CHECK (auth.uid() = auth_user_id);

CREATE POLICY "Nutrition plans owner only"
  ON public.nutrition_plans FOR ALL
  TO authenticated
  USING (auth.uid() = auth_user_id)
  WITH CHECK (auth.uid() = auth_user_id);

CREATE POLICY "Progress records owner only"
  ON public.progress_records FOR ALL
  TO authenticated
  USING (auth.uid() = auth_user_id)
  WITH CHECK (auth.uid() = auth_user_id);

-- Demo Gym Showcase Policies: Strictly scoped to is_demo = true & Demo Gym UUID
-- Real non-demo customer rows (is_demo = false) are NEVER readable without authenticated ownership.

CREATE POLICY "Demo gym read"
  ON public.gyms FOR SELECT
  TO anon, authenticated
  USING (is_demo = true AND id = '11111111-1111-1111-1111-111111111111');

CREATE POLICY "Demo branding read/write"
  ON public.gym_branding FOR ALL
  TO anon, authenticated
  USING (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111')
  WITH CHECK (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111');

CREATE POLICY "Demo plans read/write"
  ON public.membership_plans FOR ALL
  TO anon, authenticated
  USING (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111')
  WITH CHECK (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111');

CREATE POLICY "Demo members read/write"
  ON public.members FOR ALL
  TO anon, authenticated
  USING (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111')
  WITH CHECK (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111');

CREATE POLICY "Demo memberships read/write"
  ON public.memberships FOR ALL
  TO anon, authenticated
  USING (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111')
  WITH CHECK (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111');

CREATE POLICY "Demo attendance read/write"
  ON public.attendance FOR ALL
  TO anon, authenticated
  USING (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111')
  WITH CHECK (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111');

CREATE POLICY "Demo payments read/write"
  ON public.payments FOR ALL
  TO anon, authenticated
  USING (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111')
  WITH CHECK (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111');

CREATE POLICY "Demo announcements read/write"
  ON public.announcements FOR ALL
  TO anon, authenticated
  USING (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111')
  WITH CHECK (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111');

CREATE POLICY "Demo renewal requests read/write"
  ON public.renewal_requests FOR ALL
  TO anon, authenticated
  USING (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111')
  WITH CHECK (is_demo = true AND gym_id = '11111111-1111-1111-1111-111111111111');

-- ============================================================================
-- REALISTIC FICTIONAL DEMO SEED DATA
-- ============================================================================

INSERT INTO public.gyms (id, slug, is_demo)
VALUES ('11111111-1111-1111-1111-111111111111', 'fitcore-demo', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.gym_branding (
  gym_id, gym_name, tagline, logo_url, logo_preset, accent_color,
  phone, email, address, opening_hours, is_demo
)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'FITCORE Studio',
  'Train Simple. Stay Consistent.',
  '',
  'zap',
  '#C5FA35',
  '+91 98200 11223',
  'hello@fitcore.club',
  '24 Linking Road, Bandra West, Mumbai 400050',
  'Mon–Sat: 5:30 AM – 10:30 PM | Sun: 7:00 AM – 2:00 PM',
  true
)
ON CONFLICT (gym_id) DO NOTHING;

INSERT INTO public.membership_plans (id, gym_id, name, duration_days, price_inr, badge, features, is_active, is_demo)
VALUES
  ('plan-monthly', '11111111-1111-1111-1111-111111111111', 'Monthly Starter', 30, 1499, 'Flexible', '["Full gym floor access", "Personalised workout & meal plan", "Daily streak tracking"]'::jsonb, true, true),
  ('plan-quarterly', '11111111-1111-1111-1111-111111111111', 'Quarterly Pro', 90, 3999, 'Most Popular', '["Everything in Monthly", "1-on-1 form check-in", "Priority coach guidance"]'::jsonb, true, true),
  ('plan-halfyear', '11111111-1111-1111-1111-111111111111', '6-Month Transformation', 180, 6999, 'Best Value', '["Everything in Quarterly", "Monthly body composition review", "15-day freeze option"]'::jsonb, true, true),
  ('plan-annual', '11111111-1111-1111-1111-111111111111', 'Annual Elite', 365, 11999, 'Save 33%', '["Unlimited access all year", "Guest pass twice a month", "All workshops included"]'::jsonb, true, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.members (id, gym_id, full_name, email, phone, goal_summary, is_demo)
VALUES
  ('mem-101', '11111111-1111-1111-1111-111111111111', 'Rohan Deshmukh', 'rohan.d@demo.fitcore', '+91 98111 22334', 'Build muscle', true),
  ('mem-102', '11111111-1111-1111-1111-111111111111', 'Ananya Nair', 'ananya.n@demo.fitcore', '+91 98222 33445', 'Lose weight', true),
  ('mem-103', '11111111-1111-1111-1111-111111111111', 'Vikram Malhotra', 'vikram.m@demo.fitcore', '+91 98333 44556', 'Become stronger', true),
  ('mem-104', '11111111-1111-1111-1111-111111111111', 'Priya Kulkarni', 'priya.k@demo.fitcore', '+91 98444 55667', 'Stay fit', true),
  ('mem-105', '11111111-1111-1111-1111-111111111111', 'Kabir Mehta', 'kabir.m@demo.fitcore', '+91 98555 66778', 'Improve stamina', true),
  ('mem-106', '11111111-1111-1111-1111-111111111111', 'Sneha Reddy', 'sneha.r@demo.fitcore', '+91 98666 77889', 'Lose weight', true),
  ('mem-107', '11111111-1111-1111-1111-111111111111', 'Arjun Kapoor', 'arjun.k@demo.fitcore', '+91 98777 88990', 'Build muscle', true),
  ('mem-108', '11111111-1111-1111-1111-111111111111', 'Meera Iyer', 'meera.i@demo.fitcore', '+91 98888 99001', 'Stay fit', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.memberships (id, gym_id, member_id, plan_id, start_date, expiry_date, payment_status, is_demo)
VALUES
  ('mship-101', '11111111-1111-1111-1111-111111111111', 'mem-101', 'plan-quarterly', CURRENT_DATE - INTERVAL '40 days', CURRENT_DATE + INTERVAL '50 days', 'paid', true),
  ('mship-102', '11111111-1111-1111-1111-111111111111', 'mem-102', 'plan-monthly', CURRENT_DATE - INTERVAL '25 days', CURRENT_DATE + INTERVAL '5 days', 'paid', true),
  ('mship-103', '11111111-1111-1111-1111-111111111111', 'mem-103', 'plan-halfyear', CURRENT_DATE - INTERVAL '100 days', CURRENT_DATE + INTERVAL '80 days', 'paid', true),
  ('mship-104', '11111111-1111-1111-1111-111111111111', 'mem-104', 'plan-monthly', CURRENT_DATE - INTERVAL '22 days', CURRENT_DATE + INTERVAL '8 days', 'pending', true),
  ('mship-105', '11111111-1111-1111-1111-111111111111', 'mem-105', 'plan-quarterly', CURRENT_DATE - INTERVAL '81 days', CURRENT_DATE + INTERVAL '9 days', 'paid', true),
  ('mship-106', '11111111-1111-1111-1111-111111111111', 'mem-106', 'plan-annual', CURRENT_DATE - INTERVAL '60 days', CURRENT_DATE + INTERVAL '305 days', 'paid', true),
  ('mship-107', '11111111-1111-1111-1111-111111111111', 'mem-107', 'plan-monthly', CURRENT_DATE - INTERVAL '33 days', CURRENT_DATE - INTERVAL '3 days', 'overdue', true),
  ('mship-108', '11111111-1111-1111-1111-111111111111', 'mem-108', 'plan-quarterly', CURRENT_DATE - INTERVAL '15 days', CURRENT_DATE + INTERVAL '75 days', 'pending', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.attendance (id, gym_id, member_id, member_name, attendance_date, check_in_time, is_demo)
VALUES
  ('att-1', '11111111-1111-1111-1111-111111111111', 'mem-101', 'Rohan Deshmukh', CURRENT_DATE, '06:45', true),
  ('att-2', '11111111-1111-1111-1111-111111111111', 'mem-102', 'Ananya Nair', CURRENT_DATE, '07:15', true),
  ('att-3', '11111111-1111-1111-1111-111111111111', 'mem-103', 'Vikram Malhotra', CURRENT_DATE, '08:05', true),
  ('att-4', '11111111-1111-1111-1111-111111111111', 'mem-106', 'Sneha Reddy', CURRENT_DATE, '09:10', true),
  ('att-5', '11111111-1111-1111-1111-111111111111', 'mem-101', 'Rohan Deshmukh', CURRENT_DATE - INTERVAL '1 day', '06:50', true),
  ('att-6', '11111111-1111-1111-1111-111111111111', 'mem-102', 'Ananya Nair', CURRENT_DATE - INTERVAL '1 day', '07:20', true),
  ('att-7', '11111111-1111-1111-1111-111111111111', 'mem-105', 'Kabir Mehta', CURRENT_DATE - INTERVAL '9 days', '18:30', true),
  ('att-8', '11111111-1111-1111-1111-111111111111', 'mem-104', 'Priya Kulkarni', CURRENT_DATE - INTERVAL '7 days', '19:00', true)
ON CONFLICT (member_id, attendance_date) DO NOTHING;

INSERT INTO public.payments (id, gym_id, member_id, member_name, plan_name, amount_inr, status, method, payment_date, is_demo)
VALUES
  ('pay-1', '11111111-1111-1111-1111-111111111111', 'mem-101', 'Rohan Deshmukh', 'Quarterly Pro', 3999, 'paid', 'UPI', CURRENT_DATE - INTERVAL '12 days', true),
  ('pay-2', '11111111-1111-1111-1111-111111111111', 'mem-102', 'Ananya Nair', 'Monthly Starter', 1499, 'paid', 'UPI', CURRENT_DATE - INTERVAL '25 days', true),
  ('pay-3', '11111111-1111-1111-1111-111111111111', 'mem-103', 'Vikram Malhotra', '6-Month Transformation', 6999, 'paid', 'Card', CURRENT_DATE - INTERVAL '5 days', true),
  ('pay-4', '11111111-1111-1111-1111-111111111111', 'mem-104', 'Priya Kulkarni', 'Monthly Starter', 1499, 'pending', 'UPI', CURRENT_DATE - INTERVAL '2 days', true),
  ('pay-5', '11111111-1111-1111-1111-111111111111', 'mem-106', 'Sneha Reddy', 'Annual Elite', 11999, 'paid', 'Card', CURRENT_DATE - INTERVAL '10 days', true),
  ('pay-6', '11111111-1111-1111-1111-111111111111', 'mem-108', 'Meera Iyer', 'Quarterly Pro', 3999, 'pending', 'Cash', CURRENT_DATE - INTERVAL '1 day', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.announcements (id, gym_id, title, message, category, is_demo, created_at)
VALUES
  ('ann-1', '11111111-1111-1111-1111-111111111111', 'Sunday Mobility & Stretch Session', 'Join our 8:30 AM guided stretching and core recovery session this Sunday — open to all members!', 'update', true, now() - INTERVAL '1 day'),
  ('ann-2', '11111111-1111-1111-1111-111111111111', 'Bring-a-Friend Week', 'Quarterly & Annual members can bring a friend free every evening from 5 PM to 8 PM this week.', 'offer', true, now() - INTERVAL '2 days'),
  ('ann-3', '11111111-1111-1111-1111-111111111111', 'Holiday Timing Notice', 'On upcoming public holiday, gym operates 7:00 AM to 1:00 PM. Plan your morning session!', 'holiday', true, now() - INTERVAL '4 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.renewal_requests (id, gym_id, member_id, member_name, current_plan_id, current_plan_name, status, is_demo)
VALUES
  ('ren-1', '11111111-1111-1111-1111-111111111111', 'mem-102', 'Ananya Nair', 'plan-monthly', 'Monthly Starter', 'pending', true)
ON CONFLICT (id) DO NOTHING;
