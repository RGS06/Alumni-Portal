-- ============================================================
-- SMVITM Alumni Portal - Association Leadership Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

create table if not exists public.association_members (
  id           uuid primary key default gen_random_uuid(),
  category     text not null, -- 'coordinator' | 'executive' | 'advisory' | 'board' | 'faculty'
  name         text not null,
  role         text,
  title        text,
  organization text,
  bio          text,
  image_url    text,
  sort_order   integer default 0,
  created_at   timestamptz default now()
);

alter table public.association_members enable row level security;

drop policy if exists "Association members viewable by everyone" on public.association_members;
drop policy if exists "Admins can insert association members" on public.association_members;
drop policy if exists "Admins can update association members" on public.association_members;
drop policy if exists "Admins can delete association members" on public.association_members;

create policy "Association members viewable by everyone"
  on public.association_members for select using (true);

create policy "Admins can insert association members"
  on public.association_members for insert
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('admin', 'superadmin')
    )
  );

create policy "Admins can update association members"
  on public.association_members for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('admin', 'superadmin')
    )
  );

create policy "Admins can delete association members"
  on public.association_members for delete
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('admin', 'superadmin')
    )
  );

create index if not exists idx_assoc_category_order on public.association_members(category, sort_order, created_at);
