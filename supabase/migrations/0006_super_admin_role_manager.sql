-- ============================================================================
-- SDI Ummeed Hyderabad — Super Admin User & Role Access Manager (Migration 0006)
-- Lets Super Admin list every user, assign roles (student, parent, mentor,
-- professor, admin, super_admin), and allow/suspend/reject access in one click.
-- ============================================================================

create or replace function public.admin_list_users()
returns table (
  user_id uuid,
  full_name text,
  email text,
  phone text,
  status public.account_status,
  role public.app_role,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_super_admin() then
    raise exception 'Only Super Admin can view all users';
  end if;

  return query
  select
    p.id as user_id,
    p.full_name,
    p.email,
    p.phone,
    p.status,
    coalesce(
      (
        select ur.role
        from public.user_roles ur
        where ur.user_id = p.id
        order by ur.created_at desc
        limit 1
      ),
      'student'::public.app_role
    ) as role,
    p.created_at
  from public.profiles p
  order by p.created_at desc;
end;
$$;

create or replace function public.admin_set_user_access(
  _target_user_id uuid,
  _new_role public.app_role,
  _new_status public.account_status
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _org_id uuid := '11111111-1111-1111-1111-111111111111';
  _branch_id uuid := '22222222-2222-2222-2222-222222222222';
begin
  if not public.is_super_admin() then
    raise exception 'Only Super Admin can manage user roles and access';
  end if;

  if _target_user_id = auth.uid() and (_new_status <> 'active' or _new_role <> 'super_admin') then
    raise exception 'You cannot remove your own Super Admin access';
  end if;

  update public.profiles
  set status = _new_status
  where id = _target_user_id;

  -- Keep registration_requests in sync with access status
  if _new_status = 'active' then
    update public.registration_requests
    set status = 'approved',
        reviewed_by = auth.uid(),
        reviewed_at = now()
    where user_id = _target_user_id and status = 'pending';
  elsif _new_status in ('rejected', 'suspended') then
    update public.registration_requests
    set status = 'rejected',
        reviewed_by = auth.uid(),
        reviewed_at = now()
    where user_id = _target_user_id and status = 'pending';
  end if;

  -- Replace role cleanly so each user has exactly one role row
  delete from public.user_roles where user_id = _target_user_id;

  insert into public.user_roles (user_id, role, organisation_id, branch_id, assigned_by)
  values (
    _target_user_id,
    _new_role,
    _org_id,
    case when _new_role = 'super_admin' then null else _branch_id end,
    auth.uid()
  );

  -- Ensure role-specific profile rows exist when activating
  if _new_status = 'active' then
    if _new_role = 'student' then
      insert into public.students (profile_id, branch_id)
      values (_target_user_id, _branch_id)
      on conflict (profile_id) do nothing;
    elsif _new_role = 'parent' then
      insert into public.parents (profile_id, branch_id)
      values (_target_user_id, _branch_id)
      on conflict (profile_id) do nothing;
    end if;
  end if;

  insert into public.audit_logs (actor_id, branch_id, action, entity_type, entity_id, metadata)
  values (
    auth.uid(),
    _branch_id,
    'user_access.updated',
    'profiles',
    _target_user_id,
    jsonb_build_object('role', _new_role, 'status', _new_status)
  );
end;
$$;

grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_set_user_access(uuid, public.app_role, public.account_status) to authenticated;

notify pgrst, 'reload schema';
