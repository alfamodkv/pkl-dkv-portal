-- ============================================================================
-- PKL DKV Portal — Supabase schema
-- Run this once in your Supabase project's SQL Editor (Dashboard → SQL Editor
-- → New query → paste this whole file → Run). Safe to re-run (uses IF NOT
-- EXISTS / CREATE OR REPLACE everywhere).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. profiles — one row per login (student or admin/teacher), keyed to
--    Supabase Auth's auth.users.id
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('student', 'admin')),
  username text not null unique,
  name text not null,
  nis text,
  nisn text,
  gender text check (gender in ('L', 'P')),
  kelas text,
  company text,
  company_city text,
  company_address text,
  supervisor text,
  avatar_seed text,
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'Student and admin accounts. id matches auth.users.id.';

-- ---------------------------------------------------------------------------
-- 2. submissions — assignment submissions
-- ---------------------------------------------------------------------------
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  assignment_id text not null,
  drive_link text not null,
  editable_link text,
  notes text,
  file_path text,          -- path inside the 'submissions' storage bucket, if uploaded directly
  status text not null default 'submitted'
    check (status in ('submitted', 'in_review', 'revision', 'approved', 'rejected')),
  rubric jsonb,             -- { originality, creativity, technicalExecution, followingBrief, detailCraftsmanship, presentation, behindTheScenes, submissionDeadline }
  difficulty_bonus integer,
  bonus_score integer,
  final_score integer,
  feedback text,
  ai_recommendation jsonb,  -- { estimatedScore, strengths[], weaknesses[], suggestions[], generatedAt }
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists submissions_student_id_idx on public.submissions (student_id);
create index if not exists submissions_assignment_id_idx on public.submissions (assignment_id);

-- ---------------------------------------------------------------------------
-- 3. notifications
-- ---------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (type in ('received', 'revision', 'approved', 'score', 'deadline', 'rejected')),
  title text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_student_id_idx on public.notifications (student_id);

-- ---------------------------------------------------------------------------
-- 4. hall_of_fame
-- ---------------------------------------------------------------------------
create table if not exists public.hall_of_fame (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid references public.submissions (id) on delete set null,
  student_id uuid not null references public.profiles (id) on delete cascade,
  assignment_title text not null,
  image_url text not null,
  caption text,
  featured_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 5. attendance — daily PKL attendance form submissions
-- ---------------------------------------------------------------------------
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  tanggal date not null,
  hari text not null,
  guru_pengampu text not null,
  mata_pelajaran text not null default 'Konsentrasi Keahlian DKV',
  materi text not null,
  materi_image_paths text[] default '{}',   -- paths inside 'attendance-materials' bucket
  materi_file_paths text[] default '{}',
  materi_link text,
  tempat_pkl text not null,
  status text not null check (status in ('H', 'S', 'I', 'L', 'A')),
  foto_path text,            -- path inside 'attendance-photos' bucket (timestamp camera proof)
  pembelajaran text not null, -- what the student learned that day
  pernyataan_jujur boolean not null default false,
  created_at timestamptz not null default now(),
  unique (student_id, tanggal)
);

create index if not exists attendance_student_id_idx on public.attendance (student_id);
create index if not exists attendance_tanggal_idx on public.attendance (tanggal);

-- ---------------------------------------------------------------------------
-- 6. settings — single-row config (leaderboard toggle, etc.)
-- ---------------------------------------------------------------------------
create table if not exists public.settings (
  id boolean primary key default true check (id),  -- enforces exactly one row
  leaderboard_enabled boolean not null default true
);

insert into public.settings (id, leaderboard_enabled)
values (true, true)
on conflict (id) do nothing;

-- ============================================================================
-- Helper: is_admin() — used by RLS policies below
-- ============================================================================
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.submissions enable row level security;
alter table public.notifications enable row level security;
alter table public.hall_of_fame enable row level security;
alter table public.attendance enable row level security;
alter table public.settings enable row level security;

-- profiles: everyone signed in can read all profiles (needed for the "pick your name"
-- dropdown, leaderboard, admin student list); only admins can write; a user can update
-- their own row (e.g. future profile edits).
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated" on public.profiles
  for select using (auth.role() = 'authenticated');

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles
  for update using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_admin_write" on public.profiles;
create policy "profiles_admin_write" on public.profiles
  for insert with check (public.is_admin());

-- submissions: student can insert/select their own; admin can select/update all.
drop policy if exists "submissions_select_own_or_admin" on public.submissions;
create policy "submissions_select_own_or_admin" on public.submissions
  for select using (auth.uid() = student_id or public.is_admin());

drop policy if exists "submissions_insert_own" on public.submissions;
create policy "submissions_insert_own" on public.submissions
  for insert with check (auth.uid() = student_id);

drop policy if exists "submissions_update_admin" on public.submissions;
create policy "submissions_update_admin" on public.submissions
  for update using (public.is_admin());

-- notifications: student can select/update(mark read) their own; admin can do anything
-- (needed so scoring/status-change actions can create a notification for the student).
drop policy if exists "notifications_select_own_or_admin" on public.notifications;
create policy "notifications_select_own_or_admin" on public.notifications
  for select using (auth.uid() = student_id or public.is_admin());

drop policy if exists "notifications_update_own_or_admin" on public.notifications;
create policy "notifications_update_own_or_admin" on public.notifications
  for update using (auth.uid() = student_id or public.is_admin());

drop policy if exists "notifications_insert_own_or_admin" on public.notifications;
create policy "notifications_insert_own_or_admin" on public.notifications
  for insert with check (auth.uid() = student_id or public.is_admin());

-- hall_of_fame: readable by anyone signed in (shown on landing/public pages too);
-- only admin can write.
drop policy if exists "hall_of_fame_select_all" on public.hall_of_fame;
create policy "hall_of_fame_select_all" on public.hall_of_fame
  for select using (true);

drop policy if exists "hall_of_fame_admin_write" on public.hall_of_fame;
create policy "hall_of_fame_admin_write" on public.hall_of_fame
  for all using (public.is_admin()) with check (public.is_admin());

-- attendance: student can insert/select their own; admin can select all.
drop policy if exists "attendance_select_own_or_admin" on public.attendance;
create policy "attendance_select_own_or_admin" on public.attendance
  for select using (auth.uid() = student_id or public.is_admin());

drop policy if exists "attendance_insert_own" on public.attendance;
create policy "attendance_insert_own" on public.attendance
  for insert with check (auth.uid() = student_id);

drop policy if exists "attendance_update_own_or_admin" on public.attendance;
create policy "attendance_update_own_or_admin" on public.attendance
  for update using (auth.uid() = student_id or public.is_admin());

-- settings: everyone signed in can read; only admin can write.
drop policy if exists "settings_select_all" on public.settings;
create policy "settings_select_all" on public.settings
  for select using (auth.role() = 'authenticated');

drop policy if exists "settings_admin_write" on public.settings;
create policy "settings_admin_write" on public.settings
  for update using (public.is_admin());

-- ============================================================================
-- Storage buckets
-- ============================================================================
insert into storage.buckets (id, name, public)
values
  ('submissions', 'submissions', true),
  ('attendance-photos', 'attendance-photos', true),
  ('attendance-materials', 'attendance-materials', true),
  ('hall-of-fame', 'hall-of-fame', true)
on conflict (id) do nothing;

-- Storage RLS: any authenticated user can upload into these buckets; anyone can
-- read (buckets are public so submitted work/photos can be viewed via direct URL).
drop policy if exists "storage_authenticated_upload" on storage.objects;
create policy "storage_authenticated_upload" on storage.objects
  for insert with check (
    bucket_id in ('submissions', 'attendance-photos', 'attendance-materials', 'hall-of-fame')
    and auth.role() = 'authenticated'
  );

drop policy if exists "storage_public_read" on storage.objects;
create policy "storage_public_read" on storage.objects
  for select using (
    bucket_id in ('submissions', 'attendance-photos', 'attendance-materials', 'hall-of-fame')
  );

drop policy if exists "storage_admin_delete" on storage.objects;
create policy "storage_admin_delete" on storage.objects
  for delete using (
    bucket_id in ('submissions', 'attendance-photos', 'attendance-materials', 'hall-of-fame')
    and public.is_admin()
  );
