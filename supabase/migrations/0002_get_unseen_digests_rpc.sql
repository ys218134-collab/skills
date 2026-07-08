-- Single RPC the widget calls: every digest (seen + unseen) from the last 7
-- trading days, for screeners the user is still subscribed to, joined with
-- the screener name and the user's per-screener unseen flag.
--
-- Unsubscribed or deleted screeners are dropped automatically by the inner
-- joins below (Part 3, edge case 5) — no separate cleanup pass needed.
--
-- Ordered digest_date desc so the client can group by day, then by screener,
-- without a second query. security definer bypasses RLS for the join, so we
-- pin the query to the caller's own uid rather than trusting p_user_id.
create or replace function get_unseen_digests(p_user_id uuid)
returns table (
  digest_id uuid,
  screener_id uuid,
  screener_name text,
  digest_date date,
  entered text[],
  exited text[],
  churned text[],
  created_at timestamptz,
  last_viewed_at timestamptz,
  unseen boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if p_user_id is distinct from auth.uid() then
    raise exception 'get_unseen_digests: p_user_id must match the calling user';
  end if;

  return query
  select
    d.id as digest_id,
    d.screener_id,
    sc.name as screener_name,
    d.digest_date,
    d.entered,
    d.exited,
    d.churned,
    d.created_at,
    v.last_viewed_at,
    (v.last_viewed_at is null or d.created_at > v.last_viewed_at) as unseen
  from screener_digests d
  join alert_subscriptions sub
    on sub.screener_id = d.screener_id
   and sub.user_id = p_user_id
  join screeners sc
    on sc.id = d.screener_id
  left join user_screener_views v
    on v.screener_id = d.screener_id
   and v.user_id = p_user_id
  where d.digest_date >= (current_date - interval '7 days')
  order by d.digest_date desc, d.created_at desc;
end;
$$;

revoke all on function get_unseen_digests(uuid) from public;
grant execute on function get_unseen_digests(uuid) to authenticated;
