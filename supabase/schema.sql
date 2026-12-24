-- One row per saved item (progress, notes, study sets, settings). Every row and file is private to its owner.
create table public.docs (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (length(id) between 1 and 120),
  data jsonb not null check (pg_column_size(data) < 400000),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.docs enable row level security;
revoke all on public.docs from anon;
grant select, insert, update, delete on public.docs to authenticated;
create policy "read own docs"   on public.docs for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own docs"    on public.docs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own docs" on public.docs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own docs" on public.docs for delete to authenticated using ((select auth.uid()) = user_id);

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger docs_touch before update on public.docs for each row execute function public.touch_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('library', 'library', false, 52428800, array['application/pdf','image/png','image/jpeg','image/webp','image/heic','image/heif','text/plain','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.presentationml.presentation']);
create policy "read own files"   on storage.objects for select to authenticated using (bucket_id = 'library' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "add own files"    on storage.objects for insert to authenticated with check (bucket_id = 'library' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "change own files" on storage.objects for update to authenticated using (bucket_id = 'library' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'library' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "delete own files" on storage.objects for delete to authenticated using (bucket_id = 'library' and (storage.foldername(name))[1] = (select auth.uid())::text);
