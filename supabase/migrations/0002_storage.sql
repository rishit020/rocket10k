-- Stage 0: private storage bucket + object-level RLS for business assets.
-- Source of truth: docs/stages/stage-0.md section 6, CLAUDE.md rule 6 (never overwrite/destroy
-- an original uploaded asset).

-- =============================================================================
-- 1. Bucket
-- =============================================================================

insert into storage.buckets (id, name, public)
values ('business-assets', 'business-assets', false)
on conflict (id) do nothing;

-- =============================================================================
-- 2. Safe path -> business_id parsing
--
-- Object paths follow the convention `<business_id>/...`. `(storage.foldername(name))[1]` can be
-- NULL (object placed at bucket root, no folder segment) or a non-UUID string (malformed/foreign
-- path) — casting either of those directly to uuid raises an error and would break the whole
-- query evaluating the policy, not just deny that one row. This function catches both cases and
-- returns NULL instead, so callers (the policies below) simply evaluate to `false`/deny.
-- =============================================================================

create or replace function public.storage_object_business_id(p_name text)
returns uuid
language plpgsql
security invoker
stable
set search_path = ''
as $$
declare
  v_segment text;
begin
  v_segment := (storage.foldername(p_name))[1];

  if v_segment is null then
    return null;
  end if;

  begin
    return v_segment::uuid;
  exception when invalid_text_representation then
    return null;
  end;
end;
$$;

revoke execute on function public.storage_object_business_id(text) from public, anon;
grant execute on function public.storage_object_business_id(text) to authenticated;

-- =============================================================================
-- 3. RLS
-- =============================================================================

-- NOT re-enabling RLS on storage.objects here. Supabase enables it on that table by default, and
-- `alter table storage.objects ...` requires table ownership that the migration role does not
-- reliably have on a hosted project — issuing it would abort the entire migration with
-- "must be owner of table objects". Verify with:
--   select relrowsecurity from pg_class where relname = 'objects' and relnamespace = 'storage'::regnamespace;

-- Prevents a member of business A from reading files that belong to business B's folder — the
-- storage-level equivalent of the businesses/business_members tenant-isolation boundary.
drop policy if exists "business_assets_select_own_business" on storage.objects;
create policy "business_assets_select_own_business"
on storage.objects for select
to authenticated
using (
  bucket_id = 'business-assets'
  and public.is_business_member(public.storage_object_business_id(name))
);

-- Prevents a member of business A from uploading into business B's folder.
drop policy if exists "business_assets_insert_own_business" on storage.objects;
create policy "business_assets_insert_own_business"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'business-assets'
  and public.is_business_member(public.storage_object_business_id(name))
);

-- Prevents a member of business A from modifying object metadata under business B's folder.
-- This governs the storage.objects metadata row only; it is not a license for Stage 1+
-- application code to overwrite an existing key — CLAUDE.md rule 6 (preserve original assets)
-- must be enforced by always writing new uploads to a new, unique path, never reusing one.
drop policy if exists "business_assets_update_own_business" on storage.objects;
create policy "business_assets_update_own_business"
on storage.objects for update
to authenticated
using (
  bucket_id = 'business-assets'
  and public.is_business_member(public.storage_object_business_id(name))
)
with check (
  bucket_id = 'business-assets'
  and public.is_business_member(public.storage_object_business_id(name))
);

-- Lets an internal operator read any object in this bucket to fulfil a content request.
drop policy if exists "business_assets_select_internal" on storage.objects;
create policy "business_assets_select_internal"
on storage.objects for select
to authenticated
using (
  bucket_id = 'business-assets'
  and public.is_internal()
);

-- No delete policy for this bucket, for customers or operators: CLAUDE.md rule 6 requires
-- original uploaded assets are preserved and never destroyed. RLS default-deny means no client
-- role can delete a business-assets object; only the service role could bypass RLS to do so, and
-- nothing in this stage grants or exercises that.
