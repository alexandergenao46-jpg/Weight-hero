-- Run separately from anti_cheat.sql. Owner-only private image storage.
-- Does not change existing workout, XP, profile or auth tables.
begin;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('weight-hero-private-avatars', 'weight-hero-private-avatars', false, 2097152, array['image/jpeg'])
on conflict (id) do nothing;
-- Refuse to modify an existing bucket with incompatible configuration.
do $$ begin
 if not exists (select 1 from storage.buckets where id='weight-hero-private-avatars' and public=false and file_size_limit=2097152 and allowed_mime_types=array['image/jpeg']) then
   raise exception 'Existing avatar bucket has different settings; review manually.';
 end if;
end $$;
drop policy if exists wh_avatar_owner_select on storage.objects;
drop policy if exists wh_avatar_owner_insert on storage.objects;
drop policy if exists wh_avatar_owner_delete on storage.objects;
create policy wh_avatar_owner_select on storage.objects for select to authenticated using (bucket_id='weight-hero-private-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy wh_avatar_owner_insert on storage.objects for insert to authenticated with check (bucket_id='weight-hero-private-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text and lower(storage.extension(name))='jpg');
create policy wh_avatar_owner_delete on storage.objects for delete to authenticated using (bucket_id='weight-hero-private-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);
-- Restrictive policies prevent broader existing permissive policies from exposing this bucket.
drop policy if exists wh_avatar_private_guard on storage.objects;
create policy wh_avatar_private_guard on storage.objects as restrictive for all to public
using (bucket_id <> 'weight-hero-private-avatars' or ((storage.foldername(name))[1]=(select auth.uid())::text))
with check (bucket_id <> 'weight-hero-private-avatars' or ((storage.foldername(name))[1]=(select auth.uid())::text and lower(storage.extension(name))='jpg'));
commit;
