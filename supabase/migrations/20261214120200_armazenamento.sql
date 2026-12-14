insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('receipts', 'receipts', false, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'application/pdf']),
  ('floor-plans', 'floor-plans', false, 15728640, array['image/png', 'image/jpeg', 'image/webp']),
  ('media', 'media', false, 52428800, array['video/mp4', 'video/webm', 'video/quicktime', 'image/png', 'image/jpeg', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

create or replace function public.property_id_from_storage_path(object_name text)
returns uuid
language sql
immutable
as $$
  select case
    when split_part(object_name, '/', 1) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      then split_part(object_name, '/', 1)::uuid
  end;
$$;

grant execute on function public.property_id_from_storage_path(text) to authenticated;

create policy homepay_objects_select on storage.objects
  for select to authenticated
  using (
    bucket_id in ('receipts', 'floor-plans', 'media')
    and public.is_property_member(public.property_id_from_storage_path(name))
  );

create policy homepay_objects_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('receipts', 'floor-plans', 'media')
    and public.can_edit_property(public.property_id_from_storage_path(name))
  );

create policy homepay_objects_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('receipts', 'floor-plans', 'media')
    and public.can_edit_property(public.property_id_from_storage_path(name))
  );
