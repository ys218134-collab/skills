-- Fuzz in-app alert system: daily screener digest schema + RLS.
-- Assumes a pre-existing `screeners` table (id uuid primary key).

create extension if not exists pgcrypto;

-- Daily snapshot of each screener's constituents (written by the 4 PM digest job).
create table if not exists screener_snapshots (
  id uuid primary key default gen_random_uuid(),
  screener_id uuid references screeners(id) not null,
  snapshot_date date not null,
  symbols text[] not null,
  created_at timestamptz not null default now(),
  unique (screener_id, snapshot_date)
);

create index if not exists screener_snapshots_screener_date_idx
  on screener_snapshots (screener_id, snapshot_date desc);

-- Computed diff per screener per day (written by the 4 PM digest job).
create table if not exists screener_digests (
  id uuid primary key default gen_random_uuid(),
  screener_id uuid references screeners(id) not null,
  digest_date date not null,
  entered text[] not null default '{}',
  exited text[] not null default '{}',
  churned text[] not null default '{}', -- entered AND exited within lookback, net zero
  created_at timestamptz not null default now(),
  unique (screener_id, digest_date)
);

create index if not exists screener_digests_screener_date_idx
  on screener_digests (screener_id, digest_date desc);

create index if not exists screener_digests_created_at_idx
  on screener_digests (created_at desc);

-- Per-user per-screener read state. The entire "unseen" system runs on this table:
-- a digest is unseen iff screener_digests.created_at > user_screener_views.last_viewed_at
-- (or no row exists yet for that user+screener).
create table if not exists user_screener_views (
  user_id uuid references auth.users(id) not null,
  screener_id uuid references screeners(id) not null,
  last_viewed_at timestamptz not null default now(),
  primary key (user_id, screener_id)
);

-- Which screeners the user has alerts on. Reuse the existing table if one is
-- already defined elsewhere in the schema.
create table if not exists alert_subscriptions (
  user_id uuid references auth.users(id) not null,
  screener_id uuid references screeners(id) not null,
  created_at timestamptz not null default now(),
  primary key (user_id, screener_id)
);

-- Row Level Security: every user can only ever read their own rows.
alter table screener_snapshots enable row level security;
alter table screener_digests enable row level security;
alter table user_screener_views enable row level security;
alter table alert_subscriptions enable row level security;

-- Snapshots and digests are not user-scoped rows themselves, but they must
-- only be readable by users subscribed to that screener.
drop policy if exists "subscribers can read snapshots" on screener_snapshots;
create policy "subscribers can read snapshots" on screener_snapshots
  for select using (
    exists (
      select 1 from alert_subscriptions s
      where s.screener_id = screener_snapshots.screener_id
        and s.user_id = auth.uid()
    )
  );

drop policy if exists "subscribers can read digests" on screener_digests;
create policy "subscribers can read digests" on screener_digests
  for select using (
    exists (
      select 1 from alert_subscriptions s
      where s.screener_id = screener_digests.screener_id
        and s.user_id = auth.uid()
    )
  );

drop policy if exists "users read own views" on user_screener_views;
create policy "users read own views" on user_screener_views
  for select using (auth.uid() = user_id);

drop policy if exists "users upsert own views" on user_screener_views;
create policy "users upsert own views" on user_screener_views
  for insert with check (auth.uid() = user_id);

drop policy if exists "users update own views" on user_screener_views;
create policy "users update own views" on user_screener_views
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "users read own subscriptions" on alert_subscriptions;
create policy "users read own subscriptions" on alert_subscriptions
  for select using (auth.uid() = user_id);

drop policy if exists "users manage own subscriptions" on alert_subscriptions;
create policy "users manage own subscriptions" on alert_subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- screener_snapshots / screener_digests are written only by the service-role
-- digest Edge Function, so no insert/update policies are granted to
-- authenticated users.
