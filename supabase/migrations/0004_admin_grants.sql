-- =============================================================================
-- Migration 0004: privileges for signed-in admins (PostgreSQL role authenticated)
--
-- Why: 0001 gave `authenticated` column-limited SELECT on services and
-- office_settings, and no write grants on these two tables. The RLS policies
-- for admin/owner were written, but the base SQL privileges were missing, so
-- an admin got 403 (42501 permission denied) when reading:
--   - services.private_fee
--   - office_settings.slot_capacity
-- and an owner got 403 when updating office_settings.
--
-- How it stays safe: these grants only allow the actions the RLS policies
-- already name. Row Level Security still limits them:
--   services: read all rows only if public.is_admin(); write if public.is_admin();
--             delete only if public.is_owner().
--   office_settings: SELECT all columns if public.is_admin();
--                    UPDATE only if public.is_owner().
-- A signed-in user who is not an admin still gets 0 rows and cannot write.
-- =============================================================================

begin;

-- Services: allow the columns that the admin fee screen needs.
grant select (private_fee, created_at, updated_at) on public.services to authenticated;

-- Services: allow admin edits. Row Level Security holds the real rules.
grant insert, update, delete on public.services to authenticated;

-- Office settings: admins read slot_capacity too; owners update (RLS).
grant select (slot_capacity) on public.office_settings to authenticated;
grant update on public.office_settings to authenticated;

commit;
