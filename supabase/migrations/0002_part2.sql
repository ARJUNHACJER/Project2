-- Part 2 additive migration. [INFERRED SCHEMA] — column names here are
-- assumptions (see ASSUMPTIONS.md). Every "if not exists" guard is there
-- so this is safe to run even if some of these tables already exist from
-- Part 1 with slightly different shapes; reconcile diffs manually rather
-- than trusting this file blindly.

create extension if not exists "pgcrypto";

-- ── opportunities ───────────────────────────────────────────────
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  external_id text,                 -- id from the external source, null for admin-entered
  source text not null default 'admin', -- 'admin' | 'handshake' | 'indeed' | ...
  title text not null,
  organization text not null,
  category text not null,           -- Internship / Scholarship / Fellowship / ...
  location text,
  mode text,                        -- remote | in-person | hybrid
  skills text[] default '{}',
  eligibility text,
  deadline timestamptz,
  apply_url text,
  description text,
  image_url text,
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists opportunities_source_external_id_key
  on public.opportunities (source, external_id)
  where external_id is not null;

create index if not exists opportunities_deadline_idx on public.opportunities (deadline);
create index if not exists opportunities_category_idx on public.opportunities (category);

-- ── events ───────────────────────────────────────────────────────
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  venue text,
  organizer text,
  category text not null,
  image_url text,
  registration_status text default 'open', -- open | closed | waitlist | registered
  created_at timestamptz not null default now()
);
create index if not exists events_starts_at_idx on public.events (starts_at);

-- ── announcements ────────────────────────────────────────────────
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  audience text,
  posted_at timestamptz not null default now()
);

-- ── clubs ────────────────────────────────────────────────────────
create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category text,
  member_count int default 0
);

-- ── certificates ─────────────────────────────────────────────────
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  provider text,
  duration_weeks int,
  level text
);

-- ── career_paths / resources (referenced by the command palette) ──
create table if not exists public.career_paths (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,
  summary text,
  image_url text,
  created_at timestamptz not null default now()
);

-- ── saved_items (bookmark toggle target) ───────────────────────────
create table if not exists public.saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  item_type text not null,          -- 'opportunity' | 'event' | 'resource' | ...
  item_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, item_type, item_id)
);

-- ── notifications (topbar bell) ─────────────────────────────────
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ── roadmap_progress (dashboard "Continue your journey") ─────────
create table if not exists public.roadmap_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  roadmap_id uuid, -- references your existing roadmaps table
  current_step_label text,
  completed_steps int not null default 0,
  total_steps int not null default 1,
  updated_at timestamptz not null default now()
);

-- ── benefits ─────────────────────────────────────────────────────
create table if not exists public.benefits (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  provider text,
  summary text,
  image_url text
);

-- RLS: enable and add baseline policies for the new user-owned tables.
-- (opportunities/events/etc are public-read; adjust if Part 1's convention differs.)
alter table public.saved_items enable row level security;
create policy if not exists "saved_items_owner_rw" on public.saved_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table public.notifications enable row level security;
create policy if not exists "notifications_owner_read" on public.notifications
  for select using (auth.uid() = user_id);

alter table public.roadmap_progress enable row level security;
create policy if not exists "roadmap_progress_owner_rw" on public.roadmap_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
