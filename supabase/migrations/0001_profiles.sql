-- CampusConnect Part 1: profiles table + RLS policies
-- Run this in the Supabase SQL editor, or via `supabase db push`
-- once this file lives under a linked project's migrations folder.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  college text,
  branch text,
  year text,
  career_goal text,
  skills text[] default '{}',
  profile_completion integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Users can read only their own profile row.
create policy "Profiles are viewable by owner"
  on public.profiles
  for select
  using (auth.uid() = id);

-- Users can insert only their own profile row (id must equal auth.uid()).
create policy "Profiles are insertable by owner"
  on public.profiles
  for insert
  with check (auth.uid() = id);

-- Users can update only their own profile row.
create policy "Profiles are updatable by owner"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Keep updated_at fresh on every write.
create or replace function public.handle_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.handle_profiles_updated_at();
