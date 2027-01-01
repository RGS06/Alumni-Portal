-- ============================================================
-- SMVITM Alumni Portal - Contact & Contributions Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- ── Contact Messages ────────────────────────────────────────
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references auth.users(id) on delete set null,
  name       text not null,
  email      text not null,
  message    text not null,
  created_at timestamptz default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can submit contact message" on public.contact_messages;
drop policy if exists "Admins can view contact messages" on public.contact_messages;

create policy "Anyone can submit contact message"
  on public.contact_messages for insert
  with check (true);

create policy "Admins can view contact messages"
  on public.contact_messages for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('admin', 'superadmin')
    )
  );

-- ── Corpus Fund Contributions ───────────────────────────────
create table if not exists public.contributions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete set null,
  name        text not null,
  email       text not null,
  mobile      text not null,
  department  text,
  batch       text not null,
  amount      numeric not null,
  purpose     text not null,
  pan         text,
  receive_80g boolean default false,
  remarks     text,
  created_at  timestamptz default now()
);

alter table public.contributions enable row level security;

drop policy if exists "Anyone can submit contribution" on public.contributions;
drop policy if exists "Users and admins can view contributions" on public.contributions;

create policy "Anyone can submit contribution"
  on public.contributions for insert
  with check (true);

create policy "Users and admins can view contributions"
  on public.contributions for select
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('admin', 'superadmin')
    )
  );


-- ── Admin Update / Delete Policies for Media & Submissions ──
drop policy if exists "Admins can update media" on public.media_items;
create policy "Admins can update media"
  on public.media_items for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('admin', 'superadmin')
    )
  );

drop policy if exists "Admins can delete contact messages" on public.contact_messages;
create policy "Admins can delete contact messages"
  on public.contact_messages for delete
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('admin', 'superadmin')
    )
  );
