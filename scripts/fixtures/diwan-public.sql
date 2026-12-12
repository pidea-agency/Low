-- Synthetic fixtures for the reviewed Diwan public schema.

-- Load only through a verified disposable target in a single transaction.

INSERT INTO public.app_users (id, username, email, password_hash, role, display_name, status, admin_id, office_name, subscription_end_date, plan_tier, billing_cycle, ai_quota_limit, ai_usage_count, created_at, updated_at) VALUES
  ('10000000-0000-4000-8000-000000000001', 'fixture-platform', 'platform@example.invalid', :'fixture_password_hash', 'super_admin', 'Synthetic Platform', 'active', NULL, NULL, NULL, 'pro', 'annual', -1, 0, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  ('10000000-0000-4000-8000-010000000001', 'fixture-office-1', 'office-1@example.invalid', :'fixture_password_hash', 'admin', 'Synthetic Admin 1', 'active', NULL, 'Synthetic Office 1', '2099-01-01', 'plus', 'monthly', 100, 5, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  ('10000000-0000-4000-8000-020000000001', 'fixture-office-2', 'office-2@example.invalid', :'fixture_password_hash', 'admin', 'Synthetic Admin 2', 'active', NULL, 'Synthetic Office 2', '2099-01-01', 'pro', 'annual', 100, 5, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  ('10000000-0000-4000-8000-030000000001', 'fixture-office-3', 'office-3@example.invalid', :'fixture_password_hash', 'admin', 'Synthetic Admin 3', 'active', NULL, 'Synthetic Office 3', '2000-01-01', 'pro', 'annual', 100, 5, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z');

INSERT INTO public.app_users (id, username, email, password_hash, role, display_name, status, admin_id, created_at, updated_at) VALUES
  ('10000000-0000-4000-8000-010000000002', 'fixture-staff-1-2', 'staff-1-2@example.invalid', :'fixture_password_hash', 'staff', 'Synthetic Shared Name', 'active', '10000000-0000-4000-8000-010000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  ('10000000-0000-4000-8000-010000000003', 'fixture-staff-1-3', 'staff-1-3@example.invalid', :'fixture_password_hash', 'staff', 'Synthetic Shared Name', 'active', '10000000-0000-4000-8000-010000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  ('10000000-0000-4000-8000-010000000004', 'fixture-staff-1-4', 'staff-1-4@example.invalid', :'fixture_password_hash', 'staff', 'Synthetic Shared Name', 'suspended', '10000000-0000-4000-8000-010000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  ('10000000-0000-4000-8000-020000000002', 'fixture-staff-2-2', 'staff-2-2@example.invalid', :'fixture_password_hash', 'staff', 'Synthetic Shared Name', 'active', '10000000-0000-4000-8000-020000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z');

INSERT INTO public.clients (id, office_id, name, notes, created_at, updated_at) VALUES
  ('10000000-0000-4000-8000-010000000010', '10000000-0000-4000-8000-010000000001', 'Synthetic Client 1', 'Synthetic fixture', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  ('10000000-0000-4000-8000-020000000010', '10000000-0000-4000-8000-020000000001', 'Synthetic Client 2', 'Synthetic fixture', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z');

INSERT INTO public.cases (id, office_id, client_id, case_number, court, assigned_lawyer_id, created_by, created_at, updated_at) VALUES
  ('10000000-0000-4000-8000-010000000011', '10000000-0000-4000-8000-010000000001', '10000000-0000-4000-8000-010000000010', 'FIXTURE-CASE-1', 'Synthetic Court', '10000000-0000-4000-8000-010000000002', '10000000-0000-4000-8000-010000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  ('10000000-0000-4000-8000-020000000011', '10000000-0000-4000-8000-020000000001', '10000000-0000-4000-8000-020000000010', 'FIXTURE-CASE-2', 'Synthetic Court', '10000000-0000-4000-8000-020000000002', '10000000-0000-4000-8000-020000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z');

INSERT INTO public.sessions (id, office_id, client_id, case_id, case_number, plaintiff, court, assigned_lawyer_id, created_by, status, hearing_at, report, created_at, updated_at) VALUES
  (91001, '10000000-0000-4000-8000-010000000001', '10000000-0000-4000-8000-010000000010', '10000000-0000-4000-8000-010000000011', 'FIXTURE-CASE-1', 'Synthetic Client 1', 'Synthetic Court', '10000000-0000-4000-8000-010000000002', '10000000-0000-4000-8000-010000000001', 'Completed', '2099-02-01T09:00:00Z', '{"summary":"Synthetic legacy mirror"}', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  (91002, '10000000-0000-4000-8000-020000000001', '10000000-0000-4000-8000-020000000010', '10000000-0000-4000-8000-020000000011', 'FIXTURE-CASE-2', 'Synthetic Client 2', 'Synthetic Court', '10000000-0000-4000-8000-020000000002', '10000000-0000-4000-8000-020000000001', 'Completed', '2099-02-01T09:00:00Z', '{"summary":"Synthetic legacy mirror"}', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  (91003, '10000000-0000-4000-8000-010000000001', '10000000-0000-4000-8000-010000000010', '10000000-0000-4000-8000-010000000011', 'FIXTURE-CASE-1', 'Synthetic Client 1', 'Synthetic Court', '10000000-0000-4000-8000-010000000003', '10000000-0000-4000-8000-010000000001', 'Upcoming', '2099-02-02T09:00:00Z', NULL, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z');

INSERT INTO public.reports (id, office_id, session_id, report, created_at, updated_at) VALUES
  (92001, '10000000-0000-4000-8000-010000000001', 91001, 'Synthetic unstructured report', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  (92002, '10000000-0000-4000-8000-010000000001', 91001, '{"summary":"Synthetic latest report","reportNumber":"FIXTURE-1"}', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z');

INSERT INTO public.judgments (id, office_id, client_id, case_id, case_number, judgment_number, summary, assigned_lawyer_id, created_by, created_at, updated_at) VALUES
  (93001, '10000000-0000-4000-8000-010000000001', '10000000-0000-4000-8000-010000000010', '10000000-0000-4000-8000-010000000011', 'FIXTURE-CASE-1', 'FIXTURE-JUDGMENT-1', 'Synthetic judgment', '10000000-0000-4000-8000-010000000002', '10000000-0000-4000-8000-010000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  (93002, '10000000-0000-4000-8000-020000000001', '10000000-0000-4000-8000-020000000010', '10000000-0000-4000-8000-020000000011', 'FIXTURE-CASE-2', 'FIXTURE-JUDGMENT-2', 'Synthetic judgment', '10000000-0000-4000-8000-020000000002', '10000000-0000-4000-8000-020000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z');

INSERT INTO public.tasks (id, office_id, title, client_id, case_id, assigned_lawyer_id, created_by, created_at, updated_at) VALUES
  (94001, '10000000-0000-4000-8000-010000000001', 'Synthetic Task 1', '10000000-0000-4000-8000-010000000010', '10000000-0000-4000-8000-010000000011', '10000000-0000-4000-8000-010000000002', '10000000-0000-4000-8000-010000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  (94002, '10000000-0000-4000-8000-020000000001', 'Synthetic Task 2', '10000000-0000-4000-8000-020000000010', '10000000-0000-4000-8000-020000000011', '10000000-0000-4000-8000-020000000002', '10000000-0000-4000-8000-020000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z');

INSERT INTO public.poa (id, office_id, client_name, poa_number, client_id, case_id, assigned_lawyer_id, created_by, created_at, updated_at) VALUES
  (95001, '10000000-0000-4000-8000-010000000001', 'Synthetic Client 1', 'FIXTURE-POA-1', '10000000-0000-4000-8000-010000000010', '10000000-0000-4000-8000-010000000011', '10000000-0000-4000-8000-010000000002', '10000000-0000-4000-8000-010000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
  (95002, '10000000-0000-4000-8000-020000000001', 'Synthetic Client 2', 'FIXTURE-POA-2', '10000000-0000-4000-8000-020000000010', '10000000-0000-4000-8000-020000000011', '10000000-0000-4000-8000-020000000002', '10000000-0000-4000-8000-020000000001', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z');

INSERT INTO public.client_notes (id, office_id, client_id, author_id, body, created_at) VALUES
  ('10000000-0000-4000-8000-010000000012', '10000000-0000-4000-8000-010000000001', '10000000-0000-4000-8000-010000000010', '10000000-0000-4000-8000-010000000002', 'Synthetic note', '2026-01-01T00:00:00Z'),
  ('10000000-0000-4000-8000-020000000012', '10000000-0000-4000-8000-020000000001', '10000000-0000-4000-8000-020000000010', '10000000-0000-4000-8000-020000000002', 'Synthetic note', '2026-01-01T00:00:00Z');

INSERT INTO public.notifications (id, office_id, user_id, type, title, body, related_record_type, related_record_id, created_at) VALUES
  ('fixture-notification-1', '10000000-0000-4000-8000-010000000001', '10000000-0000-4000-8000-010000000002', 'session', 'Synthetic notification', 'Synthetic notification body', 'session', '91001', '2026-01-01T00:00:00Z'),
  ('fixture-notification-2', '10000000-0000-4000-8000-020000000001', '10000000-0000-4000-8000-020000000002', 'session', 'Synthetic notification', 'Synthetic notification body', 'session', '91002', '2026-01-01T00:00:00Z');

INSERT INTO public.broadcasts (id, office_id, sender_id, title, body, created_at) VALUES
  ('10000000-0000-4000-8000-010000000013', '10000000-0000-4000-8000-010000000001', '10000000-0000-4000-8000-010000000001', 'Synthetic broadcast', 'Synthetic broadcast body', '2026-01-01T00:00:00Z'),
  ('10000000-0000-4000-8000-020000000013', '10000000-0000-4000-8000-020000000001', '10000000-0000-4000-8000-020000000001', 'Synthetic broadcast', 'Synthetic broadcast body', '2026-01-01T00:00:00Z');

INSERT INTO public.attachments (id, office_id, record_type, record_id, file_name, file_path, file_size, mime_type, uploaded_by, created_at) VALUES
  ('10000000-0000-4000-8000-010000000014', '10000000-0000-4000-8000-010000000001', 'case', '10000000-0000-4000-8000-010000000011', 'fixture.txt', '10000000-0000-4000-8000-010000000001/case/10000000-0000-4000-8000-010000000011/fixture.txt', 23, 'text/plain', '10000000-0000-4000-8000-010000000002', '2026-01-01T00:00:00Z');

INSERT INTO public.attachments (id, office_id, record_type, record_id, file_name, file_path, file_size, mime_type, uploaded_by, created_at) VALUES
  ('10000000-0000-4000-8000-020000000014', '10000000-0000-4000-8000-020000000001', 'session', '91002', 'fixture.txt', '10000000-0000-4000-8000-020000000001/session/91002/fixture.txt', 23, 'text/plain', '10000000-0000-4000-8000-020000000002', '2026-01-01T00:00:00Z');

-- The fixtures use explicit IDs. Advance each sequence so subsequent API
-- inserts sort after fixture history and avoid colliding with fixture keys.
SELECT pg_catalog.setval('public.sessions_id_seq', (SELECT max(id) FROM public.sessions));
SELECT pg_catalog.setval('public.reports_id_seq', (SELECT max(id) FROM public.reports));
SELECT pg_catalog.setval('public.judgments_id_seq', (SELECT max(id) FROM public.judgments));
SELECT pg_catalog.setval('public.tasks_id_seq', (SELECT max(id) FROM public.tasks));
SELECT pg_catalog.setval('public.poa_id_seq', (SELECT max(id) FROM public.poa));
