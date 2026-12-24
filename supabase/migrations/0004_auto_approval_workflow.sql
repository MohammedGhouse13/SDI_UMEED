-- ============================================================================
-- SDI Ummeed Hyderabad — Live Registration Approvals RLS (Migration 0004)
-- Allows Super Admin / Branch Admin to see real registration requests and
-- approve/reject them in ONE CLICK via public.approve_registration_request().
-- ============================================================================

alter table public.registration_requests enable row level security;

drop policy if exists "Users insert own registration request" on public.registration_requests;
create policy "Users insert own registration request"
  on public.registration_requests
  for insert
  with check (user_id = auth.uid());

drop policy if exists "Users and admins read registration requests" on public.registration_requests;
create policy "Users and admins read registration requests"
  on public.registration_requests
  for select
  using (
    user_id = auth.uid()
    or public.is_super_admin()
    or public.is_branch_admin(branch_id)
  );

drop policy if exists "Admins update registration requests" on public.registration_requests;
create policy "Admins update registration requests"
  on public.registration_requests
  for update
  using (public.is_super_admin() or public.is_branch_admin(branch_id))
  with check (public.is_super_admin() or public.is_branch_admin(branch_id));
