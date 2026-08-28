create table if not exists toolkit_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_key text not null,
  checked boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, item_key)
);

alter table toolkit_progress enable row level security;

create policy "Users can view their own toolkit progress"
  on toolkit_progress for select
  using (auth.uid() = user_id);

create policy "Users can upsert their own toolkit progress"
  on toolkit_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own toolkit progress"
  on toolkit_progress for update
  using (auth.uid() = user_id);

-- Keep updated_at fresh on every write.
create or replace function set_toolkit_progress_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger toolkit_progress_updated_at
  before update on toolkit_progress
  for each row execute function set_toolkit_progress_updated_at();

-- benefits.last_verified_at is assumed to already exist on your benefits
-- table per the brief ("real timestamp data, not a hardcoded string").
-- If it doesn't yet, uncomment:
-- alter table benefits add column if not exists last_verified_at timestamptz not null default now();
