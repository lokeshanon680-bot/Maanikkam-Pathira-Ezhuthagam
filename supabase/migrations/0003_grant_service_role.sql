-- =============================================================================
-- Migration 0003: restore server-side (service_role) privileges
--
-- Why: 0001 revoked execute on the API functions "from public". In PostgreSQL
-- "public" is the role group PUBLIC, which includes service_role. So the
-- service key lost execute rights on the functions.
--
-- Tables: the project gave no table grants to service_role for tables created
-- by the SQL editor. This migration grants them explicitly.
--
-- service_role is a server-only key. It is never sent to a browser. These
-- grants match the standard Supabase defaults for service_role.
-- =============================================================================

begin;

grant usage on schema public to service_role;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

grant execute on all functions in schema public to service_role;

commit;
