-- ============================================================================
-- SDI Ummeed Hyderabad — Global Live Website CMS Sync (Migration 0003)
-- Stores public Website Editor content so Super Admin edits sync live to
-- every visitor across all phones and laptops via Supabase.
-- ============================================================================

create table if not exists public.site_cms_state (
  id text primary key check (
    id in (
      'site_content',
      'team_members',
      'assessment_questions',
      'careers',
      'programmes',
      'events',
      'resources',
      'branches'
    )
  ),
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

drop trigger if exists trg_site_cms_state_updated_at on public.site_cms_state;
create trigger trg_site_cms_state_updated_at
  before update on public.site_cms_state
  for each row execute function public.handle_updated_at();

alter table public.site_cms_state enable row level security;

-- Every live visitor (logged in or anonymous) can read published website content.
-- No student, parent, or confidential data is ever stored in this table.
drop policy if exists "Public read site CMS" on public.site_cms_state;
create policy "Public read site CMS"
  on public.site_cms_state
  for select
  using (true);

-- Only authenticated Super Admins can create, update, or delete CMS content.
drop policy if exists "Super admin manage site CMS" on public.site_cms_state;
create policy "Super admin manage site CMS"
  on public.site_cms_state
  for all
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- Enable Realtime broadcasts so open pages update immediately when Super Admin saves.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'site_cms_state'
  ) then
    alter publication supabase_realtime add table public.site_cms_state;
  end if;
end $$;
