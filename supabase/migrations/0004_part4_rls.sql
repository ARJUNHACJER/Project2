-- Part 4 RLS: this is the actual access-control boundary. The admin UI's
-- RequireAdmin component is convenience only — everything here is what a
-- non-admin session cannot bypass, even with a direct request.

-- ---------------------------------------------------------------------
-- Helper: is_admin() — checks the caller's own profile row.
-- SECURITY DEFINER so it can read profiles even under the table's own RLS,
-- without granting the caller broader access.
-- ---------------------------------------------------------------------
create or replace function is_admin()
returns boolean as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer stable;

-- ---------------------------------------------------------------------
-- saved_items: user can only see/write their own rows.
-- ---------------------------------------------------------------------
create table if not exists saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('opportunity', 'event', 'project', 'resource', 'benefit')),
  item_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, item_type, item_id)
);

alter table saved_items enable row level security;

create policy "Users manage their own saved items"
  on saved_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- profiles: everyone can read (needed for public author/user display);
-- a user can only update their own row and cannot change their own role.
-- Admins can update any profile, including role, for the /admin/users table.
-- ---------------------------------------------------------------------
alter table profiles enable row level security;

create policy "Profiles are publicly readable"
  on profiles for select
  using (true);

create policy "Users update their own profile, not their own role"
  on profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select role from profiles where id = auth.uid())
  );

create policy "Admins manage all profiles"
  on profiles for all
  using (is_admin())
  with check (is_admin());

-- ---------------------------------------------------------------------
-- roadmap_progress: user manages only their own rows.
-- ---------------------------------------------------------------------
create table if not exists roadmap_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  career_path_id uuid not null references career_paths(id) on delete cascade,
  stage text not null check (stage in ('beginner', 'intermediate', 'advanced')),
  item_label text not null,
  completed boolean not null default false
);

alter table roadmap_progress enable row level security;

create policy "Users manage their own roadmap progress"
  on roadmap_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- user_skills: user manages only their own rows.
-- ---------------------------------------------------------------------
alter table user_skills enable row level security;

create policy "Users manage their own skills"
  on user_skills for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- Content tables: public read, admin-only write.
-- Repeat this block per table — shown once for events as a template,
-- then applied to the rest. Adjust the table list to match your schema.
-- ---------------------------------------------------------------------
do $$
declare
  content_table text;
begin
  foreach content_table in array array[
    'events', 'announcements', 'opportunities', 'projects',
    'benefits', 'resources', 'career_paths'
  ]
  loop
    execute format('alter table %I enable row level security;', content_table);

    execute format(
      'create policy "%s is publicly readable" on %I for select using (true);',
      content_table, content_table
    );

    execute format(
      'create policy "Admins manage %s" on %I for all using (is_admin()) with check (is_admin());',
      content_table, content_table
    );
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Opportunities-specific: the Part 2 sync Edge Function writes rows with
-- source != 'admin'. This does not need a new RLS policy (the function
-- presumably runs with the service role, which bypasses RLS) — it's called
-- out here only so the admin-write policy above is understood correctly:
-- admins CAN edit/delete synced rows via RLS, but the AdminTable UI in this
-- part intentionally disables those actions for non-admin-sourced rows to
-- avoid admins accidentally hand-editing something the sync job will
-- overwrite on its next run. If you want that enforced server-side too
-- (not just in the UI), add:
--
-- create policy "Admins manage only admin-authored opportunities"
--   on opportunities for update
--   using (is_admin() and source = 'admin')
--   with check (is_admin() and source = 'admin');
--
-- ...and drop the broader "Admins manage opportunities" policy from the
-- loop above for this table specifically.
