-- ============================================================
-- SMVITM Alumni Portal - Opportunities Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

create table if not exists public.opportunities (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  title       text not null,
  company     text not null,
  location    text,
  type        text not null default 'Full-time', -- Full-time | Internship | Experienced Role | Referral
  description text,
  apply_url   text,
  posted_by   text,
  created_at  timestamptz default now()
);

alter table public.opportunities enable row level security;

drop policy if exists "Opportunities viewable by everyone" on public.opportunities;
drop policy if exists "Authenticated users can post opportunities" on public.opportunities;
drop policy if exists "Owners or admins can delete opportunities" on public.opportunities;

create policy "Opportunities viewable by everyone"
  on public.opportunities for select using (true);

create policy "Authenticated users can post opportunities"
  on public.opportunities for insert
  with check (auth.uid() = user_id);

create policy "Owners or admins can delete opportunities"
  on public.opportunities for delete
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('admin', 'superadmin')
    )
  );

create index if not exists idx_opportunities_created_at on public.opportunities(created_at desc);
create index if not exists idx_opportunities_type on public.opportunities(type);
