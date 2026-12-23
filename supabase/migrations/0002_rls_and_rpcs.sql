-- ============================================================================
-- SDI Ummeed Hyderabad — Migration 0002: Security Helpers, RLS Policies & RPCs
-- Principle of Least Privilege: branch scoping, parent consent, private notes
-- ============================================================================

-- Helper: Check if authenticated user has a role (optionally scoped to a branch)
create or replace function public.has_role(_role public.app_role, _branch_id uuid default null)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = auth.uid()
      and ur.role = _role
      and (_branch_id is null or ur.branch_id is null or ur.branch_id = _branch_id)
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role('super_admin', null);
$$;

create or replace function public.is_branch_admin(_branch_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_super_admin() or public.has_role('admin', _branch_id);
$$;

create or replace function public.current_student_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.students where profile_id = auth.uid() limit 1;
$$;

create or replace function public.current_mentor_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.career_guiders where profile_id = auth.uid() limit 1;
$$;

create or replace function public.current_parent_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.parents where profile_id = auth.uid() limit 1;
$$;

-- Helper: Verify active mentor assignment
create or replace function public.is_assigned_mentor(_student_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.mentor_assignments ma
    where ma.student_id = _student_id
      and ma.mentor_id = public.current_mentor_id()
      and ma.is_active = true
  );
$$;

-- Helper: Verify parent-student link and optional consent flag
create or replace function public.is_verified_parent(_student_id uuid, _consent_type text default 'basic')
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.parent_student_links psl
    where psl.student_id = _student_id
      and psl.parent_id = public.current_parent_id()
      and psl.is_verified = true
      and (
        _consent_type = 'basic'
        or (_consent_type = 'assessments' and psl.consent_view_assessments = true)
        or (_consent_type = 'recommendations' and psl.consent_view_recommendations = true)
        or (_consent_type = 'appointments' and psl.consent_view_appointments = true)
      )
  );
$$;

-- RPC: Prevent double-booking of mentor appointments atomically
create or replace function public.book_appointment_safe(
  _branch_id uuid,
  _student_id uuid,
  _mentor_id uuid,
  _scheduled_start timestamptz,
  _scheduled_end timestamptz,
  _mode text,
  _topic text,
  _student_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  _conflict_count integer;
  _new_id uuid;
begin
  if _scheduled_end <= _scheduled_start then
    raise exception 'End time must be after start time';
  end if;

  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  -- Authorization check: must be the student themselves, an assigned mentor, or branch admin
  if not (
    _student_id = public.current_student_id()
    or _mentor_id = public.current_mentor_id()
    or public.is_branch_admin(_branch_id)
  ) then
    raise exception 'Not authorized to book this appointment';
  end if;

  -- Prevent overlapping active appointments for the same mentor
  select count(*) into _conflict_count
  from public.appointments
  where mentor_id = _mentor_id
    and status in ('requested', 'confirmed', 'rescheduled')
    and tstzrange(scheduled_start, scheduled_end, '[)') && tstzrange(_scheduled_start, _scheduled_end, '[)');

  if _conflict_count > 0 then
    raise exception 'Selected time slot conflicts with an existing appointment for this mentor';
  end if;

  insert into public.appointments (
    branch_id, student_id, mentor_id, scheduled_start, scheduled_end,
    mode, topic, student_note, status, created_by
  ) values (
    _branch_id, _student_id, _mentor_id, _scheduled_start, _scheduled_end,
    _mode, _topic, _student_note, 'requested', auth.uid()
  ) returning id into _new_id;

  insert into public.audit_logs (actor_id, branch_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), _branch_id, 'appointment.created', 'appointments', _new_id,
    jsonb_build_object('mentor_id', _mentor_id, 'scheduled_start', _scheduled_start));

  return _new_id;
end;
$$;

-- RPC: Admin approval of registration request + role grant + audit log
create or replace function public.approve_registration_request(
  _request_id uuid,
  _approve boolean,
  _review_notes text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _req public.registration_requests%rowtype;
begin
  select * into _req from public.registration_requests where id = _request_id;
  if not found then
    raise exception 'Registration request not found';
  end if;

  if not public.is_branch_admin(_req.branch_id) then
    raise exception 'Not authorized to review requests for this branch';
  end if;

  update public.registration_requests
  set status = case when _approve then 'approved' else 'rejected' end,
      review_notes = _review_notes,
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = _request_id;

  update public.profiles
  set status = case when _approve then 'active'::public.account_status else 'rejected'::public.account_status end
  where id = _req.user_id;

  if _approve then
    insert into public.user_roles (user_id, role, branch_id, assigned_by)
    values (_req.user_id, _req.requested_role, _req.branch_id, auth.uid())
    on conflict do nothing;

    if _req.requested_role = 'student' then
      insert into public.students (profile_id, branch_id, grade_or_year)
      values (_req.user_id, _req.branch_id, _req.grade_or_year)
      on conflict (profile_id) do nothing;
    elsif _req.requested_role = 'parent' then
      insert into public.parents (profile_id, branch_id)
      values (_req.user_id, _req.branch_id)
      on conflict (profile_id) do nothing;
    end if;
  end if;

  insert into public.notifications (user_id, title, body, notification_type, action_url)
  values (
    _req.user_id,
    case when _approve then 'Registration Approved' else 'Registration Update' end,
    case when _approve
      then 'Your SDI Ummeed Hyderabad account has been approved. You can now access your portal.'
      else coalesce('Your registration could not be approved at this time: ' || _review_notes, 'Your registration could not be approved at this time.')
    end,
    case when _approve then 'registration_approved' else 'registration_rejected' end,
    case when _approve then '/login' else '/contact' end
  );

  insert into public.audit_logs (actor_id, branch_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), _req.branch_id,
    case when _approve then 'registration.approved' else 'registration.rejected' end,
    'registration_requests', _request_id,
    jsonb_build_object('user_id', _req.user_id, 'requested_role', _req.requested_role));
end;
$$;

-- Enable Row Level Security on ALL tables
alter table public.organisations enable row level security;
alter table public.branches enable row level security;
alter table public.zones enable row level security;
alter table public.institutions enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.registration_requests enable row level security;
alter table public.students enable row level security;
alter table public.parents enable row level security;
alter table public.parent_student_links enable row level security;
alter table public.professors enable row level security;
alter table public.career_guiders enable row level security;
alter table public.career_catalogue enable row level security;
alter table public.assessment_questions enable row level security;
alter table public.assessment_options enable row level security;
alter table public.career_assessments enable row level security;
alter table public.assessment_responses enable row level security;
alter table public.riasec_results enable row level security;
alter table public.career_matches enable row level security;
alter table public.mentor_assignments enable row level security;
alter table public.appointments enable row level security;
alter table public.guidance_sessions enable row level security;
alter table public.mentor_notes enable row level security;
alter table public.action_plans enable row level security;
alter table public.action_plan_tasks enable row level security;
alter table public.programmes enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.resources enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
alter table public.audit_logs enable row level security;
alter table public.contact_messages enable row level security;
alter table public.system_settings enable row level security;

-- Public Catalogues & Reference Data (Read-Only for anon/authenticated)
create policy "Public read organisations" on public.organisations for select using (is_active = true or public.is_super_admin());
create policy "Public read branches" on public.branches for select using (is_active = true or public.is_super_admin());
create policy "Public read zones" on public.zones for select using (is_active = true or public.is_super_admin());
create policy "Public read institutions" on public.institutions for select using (is_active = true or public.is_super_admin());
create policy "Public read careers" on public.career_catalogue for select using (is_published = true or public.is_super_admin());
create policy "Public read programmes" on public.programmes for select using (status <> 'draft' or public.is_branch_admin(branch_id));
create policy "Public read events" on public.events for select using (status <> 'draft' or public.is_branch_admin(branch_id));
create policy "Public submit contact" on public.contact_messages for insert with check (true);
create policy "Admin read contact" on public.contact_messages for select using (public.is_super_admin() or public.has_role('admin', null));

-- Profiles & Roles
create policy "Users view own profile" on public.profiles for select using (id = auth.uid() or public.is_branch_admin(branch_id));
create policy "Users update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and status = (select status from public.profiles where id = auth.uid()));
create policy "Users view own roles" on public.user_roles for select using (user_id = auth.uid() or public.is_super_admin() or public.is_branch_admin(branch_id));
create policy "Only super_admin manages roles" on public.user_roles for all using (public.is_super_admin());

-- Students (own, assigned mentor, verified parent, branch admin)
create policy "View students scoped" on public.students for select using (
  profile_id = auth.uid()
  or public.is_branch_admin(branch_id)
  or public.is_assigned_mentor(id)
  or public.is_verified_parent(id, 'basic')
);
create policy "Update own student profile" on public.students for update using (profile_id = auth.uid() or public.is_branch_admin(branch_id));

-- Assessments & Results (Consent-gated for parents!)
create policy "Questions readable by authenticated" on public.assessment_questions for select using (auth.uid() is not null);
create policy "Options readable by authenticated" on public.assessment_options for select using (auth.uid() is not null);
create policy "Student/Mentor/Admin view assessments" on public.career_assessments for select using (
  student_id = public.current_student_id()
  or public.is_assigned_mentor(student_id)
  or public.is_branch_admin(branch_id)
  or public.is_verified_parent(student_id, 'assessments')
);
create policy "Student manages own assessment" on public.career_assessments for all using (student_id = public.current_student_id());
create policy "Student manages own responses" on public.assessment_responses for all using (
  exists (select 1 from public.career_assessments ca where ca.id = assessment_id and ca.student_id = public.current_student_id())
);
create policy "View RIASEC results scoped" on public.riasec_results for select using (
  student_id = public.current_student_id()
  or public.is_assigned_mentor(student_id)
  or public.is_branch_admin((select branch_id from public.students where id = student_id))
  or public.is_verified_parent(student_id, 'assessments')
);
create policy "View career matches scoped" on public.career_matches for select using (
  exists (
    select 1 from public.riasec_results rr
    where rr.id = result_id and (
      rr.student_id = public.current_student_id()
      or public.is_assigned_mentor(rr.student_id)
      or public.is_verified_parent(rr.student_id, 'recommendations')
      or public.is_super_admin()
    )
  )
);

-- Appointments & Sessions
create policy "View appointments scoped" on public.appointments for select using (
  student_id = public.current_student_id()
  or mentor_id = public.current_mentor_id()
  or public.is_branch_admin(branch_id)
  or public.is_verified_parent(student_id, 'appointments')
);
create policy "Mentor/Admin update appointments" on public.appointments for update using (
  mentor_id = public.current_mentor_id()
  or public.is_branch_admin(branch_id)
  or student_id = public.current_student_id()
);

-- CONFIDENTIAL MENTOR NOTES: STRICTLY BLOCKED FROM STUDENTS AND PARENTS
create policy "Mentor reads own notes" on public.mentor_notes for select using (
  mentor_id = public.current_mentor_id() or public.is_super_admin()
);
create policy "Mentor creates own notes" on public.mentor_notes for insert with check (
  mentor_id = public.current_mentor_id()
);
create policy "Mentor updates own notes" on public.mentor_notes for update using (
  mentor_id = public.current_mentor_id()
);

-- Action Plans & Tasks
create policy "View action plans scoped" on public.action_plans for select using (
  student_id = public.current_student_id()
  or mentor_id = public.current_mentor_id()
  or public.is_branch_admin(branch_id)
);
create policy "Manage action plans" on public.action_plans for all using (
  student_id = public.current_student_id()
  or mentor_id = public.current_mentor_id()
  or public.is_branch_admin(branch_id)
);
create policy "Manage action plan tasks" on public.action_plan_tasks for all using (
  student_id = public.current_student_id()
  or exists (select 1 from public.action_plans ap where ap.id = plan_id and ap.mentor_id = public.current_mentor_id())
  or public.is_super_admin()
);

-- Resources Visibility Policy
create policy "Read resources by visibility" on public.resources for select using (
  visibility = 'public'
  or (visibility = 'authenticated' and auth.uid() is not null)
  or (visibility = 'students_only' and (public.current_student_id() is not null or public.is_super_admin()))
  or (visibility = 'mentors_only' and (public.current_mentor_id() is not null or public.is_super_admin()))
  or (visibility = 'staff_only' and (public.is_super_admin() or public.has_role('admin', branch_id)))
);

-- Notifications (own only)
create policy "Own notifications only" on public.notifications for select using (user_id = auth.uid());
create policy "Mark own notification read" on public.notifications for update using (user_id = auth.uid());

-- Audit logs (Super Admin only)
create policy "Super admin reads audit logs" on public.audit_logs for select using (public.is_super_admin());

-- Storage Buckets Setup (run once in Supabase SQL editor)
insert into storage.buckets (id, name, public)
values ('educational-resources', 'educational-resources', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('student-reports', 'student-reports', false)
on conflict (id) do nothing;
