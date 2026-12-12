-- Gear photos. Private bucket; files are <account id>/<random>.jpg with a <random>_t.jpg thumbnail.
-- A photo is readable by the account that uploaded it and by members of a shared trip that lists it.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gear-photos', 'gear-photos', false, 2097152, array['image/jpeg'])
on conflict (id) do nothing;

create or replace function public._photo_shared(p_name text) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select public._acct_key() is not null and exists (
    select 1 from shared_trips s
     where s.members ? public._acct_key()
       and s.data->'photos' @> jsonb_build_array(jsonb_build_object('p', regexp_replace(p_name, '_t\.jpg$', '.jpg'))))
$$;

-- per-account cap (two files per photo)
create or replace function public._photo_room() returns boolean
language sql stable security definer set search_path = public as $$
  select count(*) < 600 from storage.objects
   where bucket_id = 'gear-photos' and name like (select auth.uid())::text || '/%'
$$;

revoke execute on function public._photo_shared(text), public._photo_room() from public, anon;
grant execute on function public._photo_shared(text), public._photo_room() to authenticated;

create policy gear_photos_add on storage.objects for insert to authenticated
  with check (bucket_id = 'gear-photos'
    and name ~ ('^' || (select auth.uid())::text || '/[A-Za-z0-9]{32}(_t)?\.jpg$')
    and public._photo_room());

create policy gear_photos_read on storage.objects for select to authenticated
  using (bucket_id = 'gear-photos'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or public._photo_shared(name)));

create policy gear_photos_remove on storage.objects for delete to authenticated
  using (bucket_id = 'gear-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
