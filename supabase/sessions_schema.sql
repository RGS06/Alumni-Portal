-- ============================================================
-- SMVITM Alumni Portal - Alumni Session Requests & Dept Coordinators
-- Run this in your Supabase SQL Editor
-- ============================================================

-- ── Department Coordinators (for routing approved session emails) ──
create table if not exists public.department_coordinators (
  id                uuid primary key default gen_random_uuid(),
  department        text unique not null,
  coordinator_name  text,
  coordinator_email text,
  created_at        timestamptz default now()
);

alter table public.department_coordinators enable row level security;

drop policy if exists "Dept coordinators viewable by authenticated" on public.department_coordinators;
drop policy if exists "Admins can manage dept coordinators" on public.department_coordinators;

create policy "Dept coordinators viewable by authenticated"
  on public.department_coordinators for select using (true);

create policy "Admins can manage dept coordinators"
  on public.department_coordinators for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('admin', 'superadmin')
    )
  );

insert into public.department_coordinators (department, coordinator_name, coordinator_email)
values
  ('Computer Science & Engineering', 'CSE Alumni Coordinator', 'alumni@sode-edu.in'),
  ('Electronics & Communication Engineering', 'ECE Alumni Coordinator', 'alumni@sode-edu.in'),
  ('Mechanical Engineering', 'ME Alumni Coordinator', 'alumni@sode-edu.in'),
  ('Civil Engineering', 'Civil Alumni Coordinator', 'alumni@sode-edu.in'),
  ('Information Science & Engineering', 'ISE Alumni Coordinator', 'alumni@sode-edu.in'),
  ('Electrical & Electronics Engineering', 'EEE Alumni Coordinator', 'alumni@sode-edu.in'),
  ('AI & Data Science', 'AIDS Alumni Coordinator', 'alumni@sode-edu.in'),
  ('AI & Machine Learning', 'AIML Alumni Coordinator', 'alumni@sode-edu.in'),
  ('MBA', 'MBA Alumni Coordinator', 'alumni@sode-edu.in'),
  ('MCA', 'MCA Alumni Coordinator', 'alumni@sode-edu.in'),
  ('General / All Departments', 'Institutional Alumni Coordinator', 'alumni@sode-edu.in')
on conflict (department) do nothing;

-- ── Alumni Session Requests ──────────────────────────────────
create table if not exists public.session_requests (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid references auth.users(id) on delete cascade not null,
  alumni_name       text not null,
  alumni_email      text not null,
  alumni_phone      text,
  batch             text,
  department        text,
  target_department text not null,
  session_type      text not null default 'Alumni Talk',
  topic             text not null,
  preferred_date    date,
  description       text,
  status            text not null default 'pending', -- pending | approved | rejected
  admin_notes       text,
  reviewed_by       uuid references auth.users(id) on delete set null,
  reviewed_at       timestamptz,
  created_at        timestamptz default now()
);

alter table public.session_requests enable row level security;

drop policy if exists "Users can view own session requests" on public.session_requests;
drop policy if exists "Users can create own session requests" on public.session_requests;
drop policy if exists "Admins can view all session requests" on public.session_requests;
drop policy if exists "Admins can update session requests" on public.session_requests;
drop policy if exists "Admins can delete session requests" on public.session_requests;

create policy "Users can view own session requests"
  on public.session_requests for select
  using (auth.uid() = user_id);

create policy "Users can create own session requests"
  on public.session_requests for insert
  with check (auth.uid() = user_id);

create policy "Admins can view all session requests"
  on public.session_requests for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('admin', 'superadmin')
    )
  );

create policy "Admins can update session requests"
  on public.session_requests for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('admin', 'superadmin')
    )
  );

create policy "Admins can delete session requests"
  on public.session_requests for delete
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('admin', 'superadmin')
    )
  );

create index if not exists idx_session_requests_status on public.session_requests(status, created_at desc);
create index if not exists idx_session_requests_user on public.session_requests(user_id, created_at desc);
