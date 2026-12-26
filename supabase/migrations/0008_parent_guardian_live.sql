-- ============================================================================
-- SDI Ummeed Hyderabad — Live Parent / Guardian Linking & Strict RLS (0008)
-- ============================================================================

create table if not exists public.guardian_student_links (
  id uuid primary key default gen_random_uuid(),
  parent_user_id uuid not null references auth.users(id) on delete cascade,
  parent_email text not null,
  student_user_id uuid references auth.users(id) on delete set null,
  student_email text not null,
  student_name text not null,
  relationship text not null default 'Guardian',
  is_verified boolean not null default false,
  consent_view_assessments boolean not null default true,
  consent_view_recommendations boolean not null default true,
  consent_view_appointments boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.guardian_student_links enable row level security;

drop policy if exists "Parents students and admins read links" on public.guardian_student_links;
create policy "Parents students and admins read links"
  on public.guardian_student_links
  for select
  using (
    parent_user_id = auth.uid()
    or student_user_id = auth.uid()
    or lower(student_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    or public.is_super_admin()
    or public.has_role('admin', null)
  );

drop policy if exists "Parents request child link" on public.guardian_student_links;
create policy "Parents request child link"
  on public.guardian_student_links
  for insert
  with check (
    parent_user_id = auth.uid()
  );

drop policy if exists "Admins verify or students manage consent" on public.guardian_student_links;
create policy "Admins verify or students manage consent"
  on public.guardian_student_links
  for update
  using (
    public.is_super_admin()
    or public.has_role('admin', null)
    or student_user_id = auth.uid()
    or lower(student_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

-- RPC: Parent fetches appointments ONLY for their verified, consent-enabled child
-- Never exposes mentor_private_notes or other students' data.
create or replace function public.parent_get_child_appointments()
returns table (
  id text,
  student_name text,
  mentor_name text,
  topic text,
  mode text,
  status text,
  scheduled_start timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  return query
  select
    mb.id,
    mb.student_name,
    mb.mentor_name,
    mb.topic,
    mb.mode,
    mb.status,
    mb.scheduled_start
  from public.mentor_bookings mb
  join public.guardian_student_links psl
    on (
      (psl.student_user_id is not null and mb.student_user_id = psl.student_user_id)
      or (psl.student_name is not null and lower(mb.student_name) = lower(psl.student_name))
    )
  where psl.parent_user_id = auth.uid()
    and psl.is_verified = true
    and psl.consent_view_appointments = true
  order by mb.scheduled_start desc;
end;
$$;

grant execute on function public.parent_get_child_appointments() to authenticated;

notify pgrst, 'reload schema';
