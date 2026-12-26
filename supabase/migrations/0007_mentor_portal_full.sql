-- ============================================================================
-- SDI Ummeed Hyderabad — Mentor Portal Isolation, Private Notes,
-- Single-Mentor Email Routing & Student Feedback (Migration 0007)
-- ============================================================================

-- 1. Extend mentor_bookings with mentor email + student feedback/rating
alter table public.mentor_bookings
  add column if not exists mentor_email text,
  add column if not exists student_rating int check (student_rating between 1 and 5),
  add column if not exists student_feedback text,
  add column if not exists feedback_at timestamptz;

-- 2. Strict mentor isolation on SELECT/UPDATE (admins & super_admins see all)
drop policy if exists "Read own or admin bookings" on public.mentor_bookings;
create policy "Read own or admin bookings"
  on public.mentor_bookings
  for select
  using (
    student_user_id = auth.uid()
    or public.is_super_admin()
    or public.has_role('admin', null)
    or (
      public.has_role('mentor', null)
      and mentor_email is not null
      and lower(mentor_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

drop policy if exists "Admins and mentors update bookings" on public.mentor_bookings;
create policy "Admins and mentors update bookings"
  on public.mentor_bookings
  for update
  using (
    public.is_super_admin()
    or public.has_role('admin', null)
    or (
      public.has_role('mentor', null)
      and mentor_email is not null
      and lower(mentor_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  )
  with check (
    public.is_super_admin()
    or public.has_role('admin', null)
    or (
      public.has_role('mentor', null)
      and mentor_email is not null
      and lower(mentor_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

-- 3. Live Supabase Private Mentor Notes (strictly hidden from students & parents)
create table if not exists public.mentor_private_notes (
  id text primary key,
  booking_id text,
  student_name text not null,
  mentor_user_id uuid references auth.users(id) on delete set null,
  mentor_email text,
  mentor_name text,
  note_content text not null,
  safeguarding_flag boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.mentor_private_notes enable row level security;

drop policy if exists "Mentors and super admin read private notes" on public.mentor_private_notes;
create policy "Mentors and super admin read private notes"
  on public.mentor_private_notes
  for select
  using (
    public.is_super_admin()
    or (
      public.has_role('mentor', null)
      and mentor_user_id = auth.uid()
    )
  );

drop policy if exists "Mentors and super admin write private notes" on public.mentor_private_notes;
create policy "Mentors and super admin write private notes"
  on public.mentor_private_notes
  for insert
  with check (
    public.is_super_admin()
    or (
      public.has_role('mentor', null)
      and mentor_user_id = auth.uid()
    )
  );

-- 4. RPC: List real active mentor accounts so Admin assigns by exact email
create or replace function public.admin_list_mentors()
returns table (
  user_id uuid,
  full_name text,
  email text
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not (public.is_super_admin() or public.has_role('admin', null)) then
    raise exception 'Only admins can list mentor accounts';
  end if;

  return query
  select distinct p.id, p.full_name, p.email
  from public.profiles p
  join public.user_roles ur on ur.user_id = p.id
  where ur.role in ('mentor', 'super_admin')
    and p.status = 'active'
  order by p.full_name asc;
end;
$$;

-- 5. RPC: Student submits 1-5 star rating & feedback on a completed session
create or replace function public.submit_booking_feedback(
  _booking_id text,
  _rating int,
  _feedback text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _b public.mentor_bookings%rowtype;
begin
  if _rating < 1 or _rating > 5 then
    raise exception 'Rating must be between 1 and 5';
  end if;

  select * into _b from public.mentor_bookings where id = _booking_id;
  if not found then
    raise exception 'Booking not found';
  end if;

  if _b.student_user_id <> auth.uid() then
    raise exception 'You can only rate your own sessions';
  end if;

  if _b.status <> 'completed' then
    raise exception 'Feedback can only be submitted after the session is completed';
  end if;

  update public.mentor_bookings
  set student_rating = _rating,
      student_feedback = nullif(trim(_feedback), ''),
      feedback_at = now()
  where id = _booking_id;
end;
$$;

grant execute on function public.admin_list_mentors() to authenticated;
grant execute on function public.submit_booking_feedback(text, int, text) to authenticated;

notify pgrst, 'reload schema';
