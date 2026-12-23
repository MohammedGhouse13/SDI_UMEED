-- ============================================================================
-- SDI Ummeed Hyderabad — Migration 0001: Core Schema & Multi-Branch Hierarchy
-- Organization: Sunni Dawate Islami Hyderabad
-- Designed for future expansion from Hyderabad to other SDI branches/locations
-- ============================================================================

create extension if not exists "pgcrypto";

-- Enums
create type public.app_role as enum (
  'super_admin',
  'admin',
  'professor',
  'mentor',
  'student',
  'parent'
);

create type public.account_status as enum (
  'pending_approval',
  'active',
  'suspended',
  'rejected',
  'archived'
);

create type public.appointment_status as enum (
  'requested',
  'confirmed',
  'rescheduled',
  'completed',
  'cancelled',
  'rejected'
);

create type public.task_status as enum (
  'todo',
  'in_progress',
  'completed',
  'overdue'
);

create type public.assessment_status as enum (
  'in_progress',
  'submitted',
  'scored'
);

create type public.resource_visibility as enum (
  'public',
  'authenticated',
  'students_only',
  'mentors_only',
  'staff_only'
);

-- 1. Organisations (Top-level tenant for multi-city SDI expansion)
create table public.organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  tagline text,
  city text,
  state text,
  country text default 'India',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Branches (Hyderabad Main, future Secunderabad, Warangal, Mumbai, etc.)
create table public.branches (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  code text not null unique,
  name text not null,
  city text not null,
  state text not null,
  address text,
  contact_email text,
  contact_phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Zones (Sub-regions within a branch, e.g., Old City, Tolichowki, Mehdipatnam)
create table public.zones (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete cascade,
  name text not null,
  code text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (branch_id, code)
);

-- 4. Institutions (Partner schools, colleges, madrasas, coaching centers)
create table public.institutions (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete cascade,
  zone_id uuid references public.zones(id) on delete set null,
  name text not null,
  institution_type text not null check (institution_type in ('school', 'junior_college', 'degree_college', 'university', 'madrasa', 'vocational', 'other')),
  address text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Profiles (Linked 1:1 with auth.users; NO role trust from client metadata)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organisation_id uuid references public.organisations(id) on delete set null,
  branch_id uuid references public.branches(id) on delete set null,
  zone_id uuid references public.zones(id) on delete set null,
  full_name text not null,
  email text not null unique,
  phone text,
  gender text check (gender in ('male', 'female', 'prefer_not_to_say')),
  preferred_language text not null default 'en' check (preferred_language in ('en', 'ur', 'hi', 'te')),
  status public.account_status not null default 'pending_approval',
  avatar_url text,
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. User Roles (Authoritative server-managed RBAC table)
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  organisation_id uuid references public.organisations(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete cascade,
  assigned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, role, branch_id)
);

-- 7. Registration Requests (Approval workflow for students/parents)
create table public.registration_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  requested_role public.app_role not null check (requested_role in ('student', 'parent')),
  branch_id uuid not null references public.branches(id) on delete restrict,
  institution_name text,
  grade_or_year text,
  guardian_name text,
  guardian_phone text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_notes text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 8. Role-specific entity tables
create table public.students (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  branch_id uuid not null references public.branches(id) on delete restrict,
  institution_id uuid references public.institutions(id) on delete set null,
  student_code text unique,
  date_of_birth date,
  is_minor boolean not null default true,
  education_level text,
  stream text,
  grade_or_year text,
  academic_interests text[] default '{}',
  languages_known text[] default '{}',
  academic_score_summary text,
  career_goal_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.parents (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  branch_id uuid not null references public.branches(id) on delete restrict,
  occupation text,
  preferred_contact_method text default 'phone',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Parent-Student Links (Requires verification & consent for safeguarding minors)
create table public.parent_student_links (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  relationship text not null,
  is_verified boolean not null default false,
  consent_view_assessments boolean not null default false,
  consent_view_recommendations boolean not null default false,
  consent_view_appointments boolean not null default true,
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  unique (parent_id, student_id)
);

create table public.professors (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  branch_id uuid not null references public.branches(id) on delete restrict,
  institution_id uuid references public.institutions(id) on delete set null,
  department text,
  qualification text,
  specialization text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.career_guiders (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  branch_id uuid not null references public.branches(id) on delete restrict,
  designation text,
  expertise_domains text[] default '{}',
  qualifications text,
  languages_spoken text[] default '{"en"}',
  max_active_students integer not null default 25,
  is_accepting_students boolean not null default true,
  availability_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Career Catalogue & Holland RIASEC Assessment Tables
create table public.career_catalogue (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  summary text not null,
  required_education text not null,
  required_skills text[] not null default '{}',
  career_pathway text not null,
  work_areas text[] not null default '{}',
  riasec_code text not null, -- e.g. 'ISA', 'ESC'
  r_weight numeric(4,2) not null default 0,
  i_weight numeric(4,2) not null default 0,
  a_weight numeric(4,2) not null default 0,
  s_weight numeric(4,2) not null default 0,
  e_weight numeric(4,2) not null default 0,
  c_weight numeric(4,2) not null default 0,
  learning_resources text[] not null default '{}',
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.assessment_questions (
  id uuid primary key default gen_random_uuid(),
  section_number integer not null check (section_number between 1 and 12),
  section_title text not null,
  question_order integer not null,
  prompt text not null,
  dimension char(1) not null check (dimension in ('R', 'I', 'A', 'S', 'E', 'C')),
  weight numeric(3,2) not null default 1.0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (section_number, question_order)
);

create table public.assessment_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.assessment_questions(id) on delete cascade,
  label text not null,
  score_value integer not null check (score_value between 0 and 5),
  option_order integer not null
);

create table public.career_assessments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  branch_id uuid not null references public.branches(id) on delete restrict,
  status public.assessment_status not null default 'in_progress',
  current_section integer not null default 1,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  updated_at timestamptz not null default now()
);

create table public.assessment_responses (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.career_assessments(id) on delete cascade,
  question_id uuid not null references public.assessment_questions(id) on delete restrict,
  selected_score integer not null check (selected_score between 1 and 5),
  updated_at timestamptz not null default now(),
  unique (assessment_id, question_id)
);

create table public.riasec_results (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null unique references public.career_assessments(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  r_score numeric(5,2) not null default 0,
  i_score numeric(5,2) not null default 0,
  a_score numeric(5,2) not null default 0,
  s_score numeric(5,2) not null default 0,
  e_score numeric(5,2) not null default 0,
  c_score numeric(5,2) not null default 0,
  top_three_code char(3) not null,
  summary_explanation text not null,
  disclaimer text not null default 'These results reflect self-reported interests and potential exploration areas, not a professional diagnosis or guaranteed career outcome.',
  calculated_at timestamptz not null default now()
);

create table public.career_matches (
  id uuid primary key default gen_random_uuid(),
  result_id uuid not null references public.riasec_results(id) on delete cascade,
  career_id uuid not null references public.career_catalogue(id) on delete cascade,
  match_percentage numeric(5,2) not null check (match_percentage between 0 and 100),
  match_reason text not null,
  rank_order integer not null,
  unique (result_id, career_id)
);

-- 10. Mentorship, Appointments, Guidance Sessions & Confidential Notes
create table public.mentor_assignments (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete restrict,
  student_id uuid not null references public.students(id) on delete cascade,
  mentor_id uuid not null references public.career_guiders(id) on delete cascade,
  professor_id uuid references public.professors(id) on delete set null,
  assigned_by uuid references public.profiles(id) on delete set null,
  is_active boolean not null default true,
  notes text,
  assigned_at timestamptz not null default now(),
  unique (student_id, mentor_id, is_active)
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete restrict,
  student_id uuid not null references public.students(id) on delete cascade,
  mentor_id uuid not null references public.career_guiders(id) on delete cascade,
  scheduled_start timestamptz not null,
  scheduled_end timestamptz not null,
  mode text not null check (mode in ('in_person', 'online', 'phone')),
  location_or_link text,
  topic text not null,
  status public.appointment_status not null default 'requested',
  student_note text,
  mentor_response_note text,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (scheduled_end > scheduled_start)
);

create table public.guidance_sessions (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid unique references public.appointments(id) on delete set null,
  branch_id uuid not null references public.branches(id) on delete restrict,
  student_id uuid not null references public.students(id) on delete cascade,
  mentor_id uuid not null references public.career_guiders(id) on delete cascade,
  session_date timestamptz not null default now(),
  duration_minutes integer not null default 45,
  summary_shared_with_student text not null,
  next_follow_up_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- STRICTLY CONFIDENTIAL: Never exposed to students or parents via RLS!
create table public.mentor_notes (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.guidance_sessions(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  mentor_id uuid not null references public.career_guiders(id) on delete cascade,
  branch_id uuid not null references public.branches(id) on delete restrict,
  note_content text not null,
  risk_or_safeguarding_flag boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. Action Plans & Tasks
create table public.action_plans (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete restrict,
  student_id uuid not null references public.students(id) on delete cascade,
  mentor_id uuid references public.career_guiders(id) on delete set null,
  title text not null,
  target_career text,
  goal_statement text,
  start_date date not null default current_date,
  target_date date,
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.action_plan_tasks (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.action_plans(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  title text not null,
  description text,
  category text default 'academic',
  due_date date,
  status public.task_status not null default 'todo',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. Programmes, Events, Registrations & Resources
create table public.programmes (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete cascade,
  title text not null,
  slug text not null unique,
  category text not null,
  description text not null,
  eligibility text,
  duration text,
  status text not null default 'open' check (status in ('draft', 'open', 'ongoing', 'closed', 'archived')),
  is_featured boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete cascade,
  programme_id uuid references public.programmes(id) on delete set null,
  title text not null,
  description text not null,
  event_type text not null,
  start_at timestamptz not null,
  end_at timestamptz,
  venue text,
  online_link text,
  capacity integer,
  status text not null default 'upcoming' check (status in ('draft', 'upcoming', 'ongoing', 'completed', 'cancelled')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  attendance_status text not null default 'registered' check (attendance_status in ('registered', 'attended', 'absent', 'cancelled')),
  registered_at timestamptz not null default now(),
  unique (event_id, user_id)
);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid references public.branches(id) on delete set null,
  title text not null,
  description text not null,
  category text not null,
  resource_type text not null check (resource_type in ('pdf', 'document', 'video', 'link', 'guide')),
  language text not null default 'en' check (language in ('en', 'ur', 'hi', 'te')),
  storage_path text,
  external_url text,
  visibility public.resource_visibility not null default 'public',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. Notifications, Reports, Audit Logs, Contact Messages, System Settings
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  notification_type text not null,
  is_read boolean not null default false,
  action_url text,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid references public.branches(id) on delete set null,
  title text not null,
  report_type text not null,
  parameters jsonb default '{}'::jsonb,
  storage_path text,
  generated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  branch_id uuid references public.branches(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_review', 'resolved')),
  created_at timestamptz not null default now()
);

create table public.system_settings (
  key text primary key,
  value jsonb not null,
  description text,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Performance Indexes
create index idx_profiles_branch on public.profiles(branch_id);
create index idx_user_roles_user on public.user_roles(user_id);
create index idx_user_roles_branch on public.user_roles(branch_id);
create index idx_students_branch on public.students(branch_id);
create index idx_appointments_mentor_time on public.appointments(mentor_id, scheduled_start, scheduled_end);
create index idx_appointments_student on public.appointments(student_id);
create index idx_assessments_student on public.career_assessments(student_id);
create index idx_notifications_user_unread on public.notifications(user_id, is_read);
create index idx_events_branch_start on public.events(branch_id, start_at);
create index idx_resources_category on public.resources(category);
create index idx_audit_logs_created on public.audit_logs(created_at desc);

-- Updated-at trigger helper
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_organisations_updated before update on public.organisations for each row execute function public.handle_updated_at();
create trigger trg_branches_updated before update on public.branches for each row execute function public.handle_updated_at();
create trigger trg_profiles_updated before update on public.profiles for each row execute function public.handle_updated_at();
create trigger trg_students_updated before update on public.students for each row execute function public.handle_updated_at();
create trigger trg_appointments_updated before update on public.appointments for each row execute function public.handle_updated_at();
create trigger trg_action_plans_updated before update on public.action_plans for each row execute function public.handle_updated_at();
create trigger trg_action_tasks_updated before update on public.action_plan_tasks for each row execute function public.handle_updated_at();
