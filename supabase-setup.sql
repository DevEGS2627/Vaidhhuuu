-- Run this entire script in Supabase SQL Editor.
-- Creates one publicly readable gift record, admin-only writes, and public read access
-- to uploaded photos/music. Keep your Supabase SERVICE_ROLE key private and out of the site.

create table if not exists public.gift_site (
  id text primary key,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.gift_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.gift_site enable row level security;
alter table public.gift_admins enable row level security;

-- Explicit table grants; gift_admins is only managed in the SQL editor.
revoke all on table public.gift_admins from anon, authenticated;
grant select on table public.gift_site to anon, authenticated;
grant insert, update on table public.gift_site to authenticated;
revoke insert, update, delete on table public.gift_site from anon;
revoke delete on table public.gift_site from authenticated;

-- Security-definer helper lets RLS check admin membership without exposing the admin list.
create or replace function public.is_gift_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.gift_admins where user_id = auth.uid()
  );
$$;

revoke all on function public.is_gift_admin() from public;
grant execute on function public.is_gift_admin() to anon, authenticated;

drop policy if exists "Anyone can read the gift" on public.gift_site;
create policy "Anyone can read the gift"
on public.gift_site for select
to anon, authenticated
using (id = 'anniversary');

drop policy if exists "Admins can insert gift" on public.gift_site;
create policy "Admins can insert gift"
on public.gift_site for insert
to authenticated
with check (id = 'anniversary' and public.is_gift_admin());

drop policy if exists "Admins can update gift" on public.gift_site;
create policy "Admins can update gift"
on public.gift_site for update
to authenticated
using (id = 'anniversary' and public.is_gift_admin())
with check (id = 'anniversary' and public.is_gift_admin());

-- Public bucket for the public-facing page's images and audio.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gift-media', 'gift-media', true, 20971520,
  array['image/jpeg','image/png','image/webp','image/gif','audio/mpeg','audio/mp4','audio/aac','audio/ogg','audio/wav','audio/x-m4a']
)
on conflict (id) do update set public = true, file_size_limit = 20971520, allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Public can view gift media" on storage.objects;
create policy "Public can view gift media"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'gift-media');

drop policy if exists "Gift admins can upload media" on storage.objects;
create policy "Gift admins can upload media"
on storage.objects for insert
to authenticated
with check (bucket_id = 'gift-media' and public.is_gift_admin());

drop policy if exists "Gift admins can update media" on storage.objects;
create policy "Gift admins can update media"
on storage.objects for update
to authenticated
using (bucket_id = 'gift-media' and public.is_gift_admin())
with check (bucket_id = 'gift-media' and public.is_gift_admin());

drop policy if exists "Gift admins can delete media" on storage.objects;
create policy "Gift admins can delete media"
on storage.objects for delete
to authenticated
using (bucket_id = 'gift-media' and public.is_gift_admin());

-- After creating your admin user in Supabase Authentication > Users,
-- copy that user's UUID and run:
-- insert into public.gift_admins(user_id) values ('PASTE-ADMIN-USER-UUID-HERE');
