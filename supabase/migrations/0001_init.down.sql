-- =============================================================================
-- Rollback for migration 0001.
-- Use only on a database where this schema was applied and contains no data
-- you need. It deletes every table, function and type created by 0001/0002.
-- =============================================================================

begin;

drop function if exists public.api_reschedule_booking(uuid, date, text);
drop function if exists public.api_issue_token(uuid);
drop function if exists public.api_set_booking_status(uuid, public.booking_status, text);
drop function if exists public.api_submit_grievance(text, text, text, text, text);
drop function if exists public.api_track_booking(text, text);
drop function if exists public.api_create_booking(text, text, text, date, text, text, text);
drop function if exists public.api_available_slots(date);
drop function if exists public.touch_updated_at() cascade;
drop function if exists public.is_owner();
drop function if exists public.is_admin();

drop table if exists public.audit_logs;
drop table if exists public.grievances;
drop table if exists public.booking_status_history;
drop table if exists public.tokens;
drop table if exists public.appointments;
drop table if exists public.bookings;
drop table if exists public.services;
drop table if exists public.customers;
drop table if exists public.admins;
drop table if exists public.time_slots;
drop table if exists public.office_holidays;
drop table if exists public.office_hours;
drop table if exists public.office_settings;

drop type if exists public.grievance_status;
drop type if exists public.appointment_status;
drop type if exists public.booking_status;
drop type if exists public.admin_role;

commit;
