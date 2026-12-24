-- ============================================================================
-- SDI Ummeed Hyderabad — Live Mentor Bookings & Assignment (Migration 0005)
-- Syncs student mentor appointment requests and admin mentor assignments
-- live across all phones and laptops via Supabase.
-- ============================================================================

create table if not exists public.mentor_bookings (
  id text primary key,
  student_user_id uuid references auth.users(id) on delete set null,
  student_name text not null,
  mentor_id text not null,
  mentor_name text not null,
  branch_id text not null default 'br-hyd-main',
  scheduled_start text not null,
  scheduled_end text not null,
  mode text not null default 'in_person' check (mode in ('in_person', 'online', 'phone')),
  topic text not null,
  status text not null default 'requested' check (status in ('requested', 'confirmed', 'completed', 'cancelled', 'rescheduled')),
  student_note text,
  admin_note text,
  created_at timestamptz not null default now()
);

alter table public.mentor_bookings enable row level security;

drop policy if exists "Students insert own bookings" on public.mentor_bookings;
create policy "Students insert own bookings"
  on public.mentor_bookings
  for insert
  with check (auth.uid() is not null and (student_user_id is null or student_user_id = auth.uid()));

drop policy if exists "Read own or admin bookings" on public.mentor_bookings;
create policy "Read own or admin bookings"
  on public.mentor_bookings
  for select
  using (
    student_user_id = auth.uid()
    or public.is_super_admin()
    or public.has_role('admin', null)
    or public.has_role('mentor', null)
  );

drop policy if exists "Admins and mentors update bookings" on public.mentor_bookings;
create policy "Admins and mentors update bookings"
  on public.mentor_bookings
  for update
  using (
    public.is_super_admin()
    or public.has_role('admin', null)
    or public.has_role('mentor', null)
  )
  with check (
    public.is_super_admin()
    or public.has_role('admin', null)
    or public.has_role('mentor', null)
  );

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'mentor_bookings'
  ) then
    alter publication supabase_realtime add table public.mentor_bookings;
  end if;
end $$;
