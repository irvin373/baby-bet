-- supabase/migrations/0001_init.sql

create table pools (
  id           uuid primary key default gen_random_uuid(),
  invite_code  text unique not null,       -- e.g. "4127", shown in the UI
  couple_names text not null,              -- e.g. "JB & Sam"
  close_date   date not null
);

create table bets (
  id               uuid primary key default gen_random_uuid(),
  pool_id          uuid not null references pools(id),
  guest_name       text not null,
  pick             text not null check (pick in ('boy', 'girl')),
  guess_date       date not null,
  guess_weight_oz  int,
  guess_length_in  numeric,
  created_at       timestamptz not null default now()
);

alter table pools enable row level security;
alter table bets enable row level security;

create policy "pools are publicly readable" on pools
  for select using (true);

create policy "anyone can submit a bet" on bets
  for insert with check (true);
-- deliberately no select policy on bets: individual bets are never
-- readable via the anon key, only through the aggregate RPC below.

-- Postgres table constraints only accept bare column names; deduping on a
-- case-folded name requires an expression, so it must be a unique index.
create unique index bets_pool_guest_unique on bets (pool_id, lower(guest_name));

create function get_pool_stats(p_invite_code text)
returns table (
  total_bets       int,
  boy_count        int,
  girl_count       int,
  boy_pct          numeric,
  girl_pct         numeric,
  avg_guess_date   date,
  avg_weight_oz    numeric,
  avg_length_in    numeric,
  days_remaining   int
)
language sql
security definer
set search_path = public
as $$
  select
    count(b.id)::int,
    count(b.id) filter (where b.pick = 'boy')::int,
    count(b.id) filter (where b.pick = 'girl')::int,
    round(100.0 * count(b.id) filter (where b.pick = 'boy') / greatest(count(b.id), 1), 1),
    round(100.0 * count(b.id) filter (where b.pick = 'girl') / greatest(count(b.id), 1), 1),
    to_timestamp(avg(extract(epoch from b.guess_date)))::date,
    avg(b.guess_weight_oz),
    avg(b.guess_length_in),
    greatest(0, (p.close_date - current_date))::int
  from pools p
  left join bets b on b.pool_id = p.id
  where p.invite_code = p_invite_code
  group by p.close_date;
$$;

grant execute on function get_pool_stats(text) to anon, authenticated;
