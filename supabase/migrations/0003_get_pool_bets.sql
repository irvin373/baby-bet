-- Exposes individual bets for a pool without a select policy on bets,
-- same pattern as get_pool_stats: a security definer RPC that only
-- returns rows scoped to the pool's invite code.

create function get_pool_bets(p_invite_code text)
returns table (
  guest_name text,
  pick       text,
  guess_date date
)
language sql
security definer
set search_path = public
as $$
  select b.guest_name, b.pick, b.guess_date
  from bets b
  join pools p on p.id = b.pool_id
  where p.invite_code = p_invite_code
  order by b.created_at asc;
$$;

grant execute on function get_pool_bets(text) to anon, authenticated;
