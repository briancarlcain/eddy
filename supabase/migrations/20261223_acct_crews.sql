-- Shared trips the signed-in account belongs to, so a new or reset device reconnects to the crew's copy.
create or replace function public.acct_crews()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(jsonb_build_object('doc', data->>'id', 'trip', trip_id) order by updated_at desc), '[]'::jsonb)
    from shared_trips
   where trip_id is not null and members ? _acct_key() and members->_acct_key()->>'r' <> 'owner'
$$;
revoke execute on function public.acct_crews() from public;
grant execute on function public.acct_crews() to anon, authenticated;
