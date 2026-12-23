-- ============================================================================
-- SDI Ummeed Hyderabad — Seed Data (Initial Organisation & Branch Structure)
-- NOTE: Sample records only where real org data is not yet provided.
-- ============================================================================

insert into public.organisations (id, name, slug, tagline, city, state, country)
values (
  '11111111-1111-1111-1111-111111111111',
  'Sunni Dawate Islami Hyderabad',
  'sdi-hyderabad',
  'Discover Your Potential. Find Your Direction. Build Your Future.',
  'Hyderabad',
  'Telangana',
  'India'
) on conflict (slug) do nothing;

insert into public.branches (id, organisation_id, code, name, city, state, address)
values (
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'HYD-MAIN',
  'SDI Ummeed Hyderabad — Central Branch',
  'Hyderabad',
  'Telangana',
  'Hyderabad, Telangana, India (Update exact official address before launch)'
) on conflict (code) do nothing;

insert into public.zones (branch_id, name, code) values
  ('22222222-2222-2222-2222-222222222222', 'Central & Old City Zone', 'HYD-Z1'),
  ('22222222-2222-2222-2222-222222222222', 'Tolichowki & Golconda Zone', 'HYD-Z2'),
  ('22222222-2222-2222-2222-222222222222', 'Secunderabad & North Zone', 'HYD-Z3')
on conflict (branch_id, code) do nothing;

insert into public.system_settings (key, value, description) values
  ('require_student_approval', 'true'::jsonb, 'New student registrations require admin review before full portal access.'),
  ('enable_parent_consent_gate', 'true'::jsonb, 'Parents can only view assessment results after verified link and consent.'),
  ('assessment_disclaimer', '"These results reflect self-reported interests and potential career exploration areas, not a professional diagnosis or guaranteed career outcome."'::jsonb, 'Displayed on all RIASEC reports and downloads.')
on conflict (key) do nothing;
