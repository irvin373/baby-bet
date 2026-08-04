# Baby Reveal Bet Pool — Design Spec

Date: 2026-07-30

## Overview

A small Next.js + Supabase app for a single gender-reveal betting pool. Guests
follow an invite link, submit one bet (boy/girl call plus optional date,
weight, and length guesses), and watch a live dashboard of how the pool is
split. No money changes hands — bragging rights only. There is exactly one
active pool per deployment, configured via an env var; there is no admin UI,
no login, and no realtime websocket layer.

Source wireframes: Claude Design project `65a648f5-dacd-42b2-b5ac-67b2fd805347`,
file `Reveal Bet Wireframes.dc.html`. Implements variant **1a** (bet slip) and
**1d** (dashboard). Variants 1b/1c (alternate slips), 1e/1f (alternate
dashboards), and 1g (party big-screen view) are out of scope for this spec.

## Scope

In scope:
- Bet slip page: guest enters name, picks boy/girl, enters arrival date guess,
  weight guess, optional length guess. One submission per guest, locked after
  submit (matches wireframe copy "Locked once you submit — no hedging").
- Dashboard page: live split percentage, bet counts per side, average
  guessed date/weight across all bets, days until book closes, and the
  viewer's own locked-in call.
- Guest identification: name typed at bet time, no password, no email
  verification.
- Duplicate-bet prevention: localStorage flag (fast UX) + DB unique
  constraint on `(pool_id, lower(guest_name))` (real backstop).
- Dashboard: on page load, not a real-time subscription.

Out of scope (explicitly deferred, not partially built):
- Real money/stakes, payouts.
- Multiple concurrent pools or any admin UI to create/manage pools.
- Party big-screen view (1g).
- Settlement/winner screen once the baby arrives — pool outcome recording is
  not part of this spec; the `pools`/`bets` schema does not include actual
  outcome columns because no screen reads them yet (YAGNI).
- Realtime websocket updates.

## Architecture

Next.js App Router, TypeScript, Tailwind CSS.

- **Bet slip page (`/`)**: Client Component (interactive pick + form state).
  Submits via a Server Action `submitBet(formData)` that:
  1. Validates input server-side (name non-empty, pick is `'boy'|'girl'`,
     date is a valid date, weight/length are optional numbers).
  2. Checks `pools.close_date` hasn't passed; rejects with an error if it has.
  3. Inserts into `bets` using the Supabase server client (anon key). RLS
     allows public INSERT on `bets` but no SELECT — anon key can never read
     back individual bets, only add new ones.
  4. On success, the client stores the guest's own pick + guesses in
     `localStorage` (keyed by pool invite code) and redirects to `/dashboard`.
  5. On the DB unique-constraint violation (duplicate name), the action
     returns a typed error the client shows inline ("That name already has a
     bet in this pool").

- **Dashboard page (`/dashboard`)**: Server Component, fetches fresh numbers
  on every request (page load or manual refresh — no client-side polling,
  no route handler) by calling the `get_pool_stats(pool_invite_code)`
  Postgres RPC — a `SECURITY DEFINER` function that returns only aggregates
  (counts, split percentages, average date, average weight, average length,
  total bets, days remaining). Because it's `SECURITY DEFINER`, it can read
  `bets` internally while the anon-key caller still only ever sees the
  aggregate row it returns — individual bets stay unreadable via the client.
  The "Your call: BOY · locked 3 Aug" line is read from `localStorage` in a
  small Client Component wrapper, not from any query — this is what keeps
  the "who bet what" data private from other guests even though it's
  convenient for the guest's own return visit.

- **Guard/redirect logic**: on load, both pages check `localStorage` for an
  existing bet for this pool's invite code. If found on `/`, redirect
  straight to `/dashboard` (no re-showing the form). If a guest lands on
  `/dashboard` without ever betting, that's fine — dashboard is viewable by
  anyone with the link, betting isn't required to view it.

- **Config**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
  `NEXT_PUBLIC_POOL_CODE` (the invite code, e.g. `"4127"`, identifying which
  `pools` row this deployment serves).

## Data Model

Provisioned directly in Supabase (SQL migration checked into the repo, run
via the Supabase CLI or SQL editor — no admin UI reads or writes these rows
besides the seed migration itself):

```sql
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

-- Postgres table constraints only accept bare column names; deduping on a
-- case-folded name requires an expression, so it must be a unique index.
create unique index bets_pool_guest_unique on bets (pool_id, lower(guest_name));

alter table pools enable row level security;
alter table bets enable row level security;

create policy "pools are publicly readable" on pools
  for select using (true);

create policy "anyone can submit a bet" on bets
  for insert with check (true);
-- deliberately no select policy on bets: individual bets are never
-- readable via the anon key, only through the aggregate RPC below.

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
```

Weight is stored as total ounces (int) for simple averaging; the UI converts
to "7 lb 4 oz" for display. Length is optional (nullable), matching the
wireframe's dashed "— in" placeholder state.

## Pages & Flows

1. Guest opens the invite link → lands on `/` (bet slip, wireframe 1a).
2. If `localStorage` already has a bet recorded for this pool → redirect to
   `/dashboard` immediately.
3. Guest picks boy/girl, fills in date (required), weight (required), length
   (optional), taps "Lock in bet".
4. Server Action validates, checks close date, inserts row.
   - Success → save to `localStorage`, redirect to `/dashboard`.
   - Duplicate name → inline error, form stays filled in.
   - Past close date → inline error, submit button disabled.
5. `/dashboard` (wireframe 1d): shows split %, bet counts, average date/weight,
   days until close, and "Your call: ___" from localStorage. Numbers are as
   fresh as the last page load/refresh — no auto-polling.

## Error Handling

- All Server Action validation errors are typed (`{ error: string }` return,
  not thrown) so the Client Component can show them inline without a full
  error boundary.
- If the `get_pool_stats` RPC fails on `/dashboard`, show an inline
  "Couldn't load the latest numbers, refresh to try again" message rather
  than a hard error page.
- Unexpected server errors (Supabase down, etc.) on the bet slip surface as a
  generic "Something went wrong, try again" inline message.

## Testing

Given the small scope, no end-to-end test suite. Unit tests (Vitest) for the
pure logic that's worth verifying in isolation:
- Weight formatting (ounces → "7 lb 4 oz").
- Split percentage rounding.
- Bet input validation (rejects invalid pick/date, accepts optional
  weight/length as absent).

Everything else (Server Actions, RPC, page rendering) is verified by manually
exercising the bet slip and dashboard in a browser against a local/dev
Supabase project before calling the feature done.
