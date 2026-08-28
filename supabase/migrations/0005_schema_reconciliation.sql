-- CampusConnect schema reconciliation for the complete 4-part app.
-- Safe to run after 0001-0004. Adds fields referenced by the UI and fills
-- the missing project/user skill/achievement tables from the original brief.

alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists bio text;
alter table public.profiles add column if not exists role text not null default 'student';

alter table public.events add column if not exists description text;
alter table public.events add column if not exists published boolean not null default true;
alter table public.events add column if not exists registration_url text;

alter table public.announcements add column if not exists published boolean not null default true;
alter table public.clubs add column if not exists created_at timestamptz not null default now();
alter table public.certificates add column if not exists created_at timestamptz not null default now();

alter table public.opportunities add column if not exists published boolean not null default true;
alter table public.projects add column if not exists published boolean not null default true;
alter table public.benefits add column if not exists published boolean not null default true;
alter table public.benefits add column if not exists last_verified_at timestamptz not null default now();
alter table public.resources add column if not exists published boolean not null default true;
alter table public.career_paths add column if not exists published boolean not null default true;
alter table public.career_paths add column if not exists slug text;
alter table public.career_paths add column if not exists who_its_for text;
alter table public.career_paths add column if not exists prerequisites text[] not null default '{}';
alter table public.career_paths add column if not exists project_ideas text[] not null default '{}';
alter table public.career_paths add column if not exists progression jsonb not null default '{"beginner":[],"intermediate":[],"advanced":[]}'::jsonb;
alter table public.career_paths add column if not exists core_skills text[] not null default '{}';
alter table public.career_paths add column if not exists roadmap_url text;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  difficulty text not null default 'beginner',
  skills text[] not null default '{}',
  technologies text[] not null default '{}',
  what_youll_learn text[] not null default '{}',
  career_path_id uuid references public.career_paths(id) on delete set null,
  roadmap_url text,
  resources jsonb not null default '[]'::jsonb,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill text not null,
  created_at timestamptz not null default now(),
  unique(user_id, skill)
);
alter table public.user_skills enable row level security;

drop policy if exists "Users can manage their own skills" on public.user_skills;
create policy "Users can manage their own skills" on public.user_skills
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  kind text not null default 'achievement',
  issued_at timestamptz not null default now(),
  issuer text
);
alter table public.achievements enable row level security;
drop policy if exists "Users can view their own achievements" on public.achievements;
create policy "Users can view their own achievements" on public.achievements
  for select using (auth.uid() = user_id);

-- Keep the admin boundary explicit for the newly created project table.
alter table public.projects enable row level security;
drop policy if exists "projects are publicly readable" on public.projects;
create policy "projects are publicly readable" on public.projects for select using (true);
drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects" on public.projects for all using (is_admin()) with check (is_admin());
