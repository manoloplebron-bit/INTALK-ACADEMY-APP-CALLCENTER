-- ============================================================================
-- InTalk Academy — Supabase schema, Row Level Security (RLS) and policies
-- ----------------------------------------------------------------------------
-- Safe to run multiple times (idempotent): uses IF NOT EXISTS / DROP POLICY IF EXISTS.
-- Run it in Supabase Studio -> SQL Editor -> New query -> Run.
-- ============================================================================

-- Needed for gen_random_uuid()
create extension if not exists pgcrypto;

-- ============================================================================
-- 1) student_profiles  (one row per user, id === auth.users.id)
-- ============================================================================
create table if not exists public.student_profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  full_name   text,
  specialty   text default 'General Customer Service',
  goal_pace   text default '130-160 WPM',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================================
-- 2) course_progress  (one row per student+unit; upsert onConflict student_id,unit_id)
-- ============================================================================
create table if not exists public.course_progress (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references auth.users (id) on delete cascade,
  unit_id       text not null,
  quiz_score    integer not null default 0,
  completed_at  timestamptz not null default now(),
  unique (student_id, unit_id)
);
create index if not exists course_progress_student_idx on public.course_progress (student_id);

-- ============================================================================
-- 3) lesson_reads  (one row per student+lesson; upsert onConflict student_id,lesson_id)
-- ============================================================================
create table if not exists public.lesson_reads (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references auth.users (id) on delete cascade,
  unit_id     text not null,
  lesson_id   text not null,
  read_at     timestamptz not null default now(),
  unique (student_id, lesson_id)
);
create index if not exists lesson_reads_student_idx on public.lesson_reads (student_id);

-- ============================================================================
-- 4) Enable Row Level Security
-- ============================================================================
alter table public.student_profiles enable row level security;
alter table public.course_progress  enable row level security;
alter table public.lesson_reads      enable row level security;

-- ============================================================================
-- 5) Policies — each user can only access their OWN rows (auth.uid())
-- ============================================================================
-- student_profiles (own row = id)
drop policy if exists "profiles_select_own" on public.student_profiles;
create policy "profiles_select_own" on public.student_profiles
  for select to authenticated using (auth.uid() = id);
drop policy if exists "profiles_insert_own" on public.student_profiles;
create policy "profiles_insert_own" on public.student_profiles
  for insert to authenticated with check (auth.uid() = id);
drop policy if exists "profiles_update_own" on public.student_profiles;
create policy "profiles_update_own" on public.student_profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- course_progress (own rows = student_id)
drop policy if exists "progress_select_own" on public.course_progress;
create policy "progress_select_own" on public.course_progress
  for select to authenticated using (auth.uid() = student_id);
drop policy if exists "progress_insert_own" on public.course_progress;
create policy "progress_insert_own" on public.course_progress
  for insert to authenticated with check (auth.uid() = student_id);
drop policy if exists "progress_update_own" on public.course_progress;
create policy "progress_update_own" on public.course_progress
  for update to authenticated using (auth.uid() = student_id) with check (auth.uid() = student_id);
drop policy if exists "progress_delete_own" on public.course_progress;
create policy "progress_delete_own" on public.course_progress
  for delete to authenticated using (auth.uid() = student_id);

-- lesson_reads (own rows = student_id)
drop policy if exists "reads_select_own" on public.lesson_reads;
create policy "reads_select_own" on public.lesson_reads
  for select to authenticated using (auth.uid() = student_id);
drop policy if exists "reads_insert_own" on public.lesson_reads;
create policy "reads_insert_own" on public.lesson_reads
  for insert to authenticated with check (auth.uid() = student_id);
drop policy if exists "reads_update_own" on public.lesson_reads;
create policy "reads_update_own" on public.lesson_reads
  for update to authenticated using (auth.uid() = student_id) with check (auth.uid() = student_id);
drop policy if exists "reads_delete_own" on public.lesson_reads;
create policy "reads_delete_own" on public.lesson_reads
  for delete to authenticated using (auth.uid() = student_id);

-- ============================================================================
-- 6) (Recommended) Auto-create a profile row on sign-up
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.student_profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', 'Active Student'))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- ============================================================================
-- 7) (Optional) keep updated_at fresh
-- ============================================================================
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists student_profiles_touch on public.student_profiles;
create trigger student_profiles_touch
  before update on public.student_profiles for each row execute function public.touch_updated_at();

-- ============================================================================
-- Verify:
--   select tablename, rowsecurity from pg_tables where schemaname='public';
--   select * from pg_policies where schemaname='public';
-- ============================================================================
