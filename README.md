# FITCORE — Personalised Gym & Fitness PWA

FITCORE is a mobile-first, white-label gym and fitness application built with React, TypeScript, Tailwind CSS, Recharts, Lucide Icons, and Supabase.

## Supabase Setup Instructions

1. Open your Supabase project (`https://affogoudzxgosrpdjswn.supabase.co`).
2. Go to **SQL Editor** in the left sidebar and click **New query**.
3. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and paste it into the editor.
4. Click **Run** to create all tables, unique attendance constraints, Row Level Security (RLS) policies, and fictional demo seed data.
5. Verify your `.env` file has:
   ```env
   VITE_SUPABASE_URL=https://affogoudzxgosrpdjswn.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_QUgQejCOSq6sjJaTalWccA_i_jXlnfs
   ```

## Security & Demo Architecture

- **Private Member Health Data**: Onboarding metrics (age, weight, injuries, food allergies, workout & nutrition logs) stay isolated locally in demo mode and are strictly gated behind `auth.uid() = auth_user_id` RLS in Supabase (`private_member_profiles`, `workout_plans`, `workout_logs`, `nutrition_plans`, `progress_records`).
- **Safe Demo Sync**: Shared demo gym operations (gym branding, membership plans, demo member directory, self-reported attendance, payments, announcements, renewal requests) sync with Supabase only for rows explicitly marked `is_demo = true` under the demo gym ID.

## Run Locally

```bash
npm install
npm run dev
```
