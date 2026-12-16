-- =============================================================================
-- Maanikkam Pathira Ezhuthagam — Office Management System
-- Migration 0001: schema, constraints, indexes, row-level security, API functions
--
-- STATUS: NOT APPLIED. This file is for review only.
-- Target: Supabase (PostgreSQL 15+)
-- Apply with: supabase db push    (or paste into the Supabase SQL editor)
-- Rollback:   supabase/migrations/0001_init.down.sql
-- =============================================================================

begin;

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Enumerated values
-- -----------------------------------------------------------------------------
create type public.admin_role as enum ('owner', 'staff');

create type public.booking_status as enum (
  'received',                -- Booking Received
  'pending_confirmation',    -- Pending Confirmation
  'confirmed',               -- Confirmed
  'in_progress',             -- In Progress
  'documents_preparation',   -- Documents Under Preparation
  'ready_for_collection',    -- Ready for Collection
  'completed',               -- Completed
  'cancelled'                -- Cancelled
);

create type public.appointment_status as enum ('scheduled', 'completed', 'cancelled', 'no_show');

create type public.grievance_status as enum ('open', 'under_review', 'resolved', 'closed', 'rejected');

-- -----------------------------------------------------------------------------
-- 2. Office configuration
-- -----------------------------------------------------------------------------
create table public.office_settings (
  id                 smallint primary key default 1 check (id = 1),
  office_name_ta     text not null default 'மாணிக்கம் பத்திர எழுத்தகம்',
  office_name_en     text not null default 'Maanikkam Pathira Ezhuthagam',
  address_ta         text,
  address_en         text,
  phone              text,
  email              text,
  slot_capacity      integer not null default 3 check (slot_capacity between 1 and 50),
  booking_notice_days integer not null default 1 check (booking_notice_days between 0 and 60),
  max_days_ahead     integer not null default 30 check (max_days_ahead between 1 and 365),
  updated_at         timestamptz not null default now()
);

-- 0 = Sunday, 1 = Monday ... 6 = Saturday
create table public.office_hours (
  weekday   smallint primary key check (weekday between 0 and 6),
  is_open   boolean not null default true,
  opens_at  time not null default '10:00',
  closes_at time not null default '17:45',
  constraint office_hours_time_order check (closes_at > opens_at)
);

create table public.office_holidays (
  holiday_date date primary key,
  reason       text not null
);

-- Bookable time slots. Labels must match what the booking form shows.
create table public.time_slots (
  label      text primary key,
  start_time time not null,
  end_time   time not null,
  sort_order integer not null default 100,
  is_active  boolean not null default true,
  constraint time_slots_time_order check (end_time > start_time)
);

-- -----------------------------------------------------------------------------
-- 3. People
-- -----------------------------------------------------------------------------
-- An admin is a Supabase auth user plus a row here. No public sign-up exists.
create table public.admins (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null check (char_length(btrim(full_name)) between 2 and 120),
  role       public.admin_role not null default 'staff',
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.customers (
  id         uuid primary key default gen_random_uuid(),
  full_name  text not null check (char_length(btrim(full_name)) between 3 and 120),
  -- Indian mobile number, 10 digits, starts 6-9. No Aadhaar, no address proof.
  phone      text not null check (phone ~ '^[6-9][0-9]{9}$'),
  email      text,
  address    text,
  notes      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customers_phone_key unique (phone)
);

-- -----------------------------------------------------------------------------
-- 4. Services
-- -----------------------------------------------------------------------------
create table public.services (
  id                 uuid primary key default gen_random_uuid(),
  code               text not null unique check (code ~ '^[a-z0-9_]{2,40}$'),
  category           text not null check (category in ('property', 'civil', 'certificate')),
  name_ta            text not null,
  name_en            text not null,
  description_ta     text,
  description_en     text,
  -- Government fee is public information and is shown apart from the office charge.
  government_fee_ta  text,
  government_fee_en  text,
  -- Office service charge is private. It is never exposed by a public API.
  private_fee        numeric(10, 2) not null default 0 check (private_fee >= 0),
  processing_ta      text,
  processing_en      text,
  documents_ta       text[] not null default '{}',
  documents_en       text[] not null default '{}',
  is_active          boolean not null default true,
  sort_order         integer not null default 100,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 5. Bookings, appointments, tokens
-- -----------------------------------------------------------------------------
create table public.bookings (
  id               uuid primary key default gen_random_uuid(),
  -- Public reference: 48 random bits from the database, not from the browser.
  reference        text not null unique default ('MPE-' || upper(encode(gen_random_bytes(6), 'hex'))),
  customer_id      uuid not null references public.customers (id) on delete restrict,
  service_id       uuid not null references public.services (id) on delete restrict,
  appointment_date date not null,
  slot             text not null references public.time_slots (label) on update cascade,
  status           public.booking_status not null default 'received',
  customer_note    text check (customer_note is null or char_length(customer_note) <= 1000),
  admin_note       text,
  -- Stops a double click or a retried request from making two bookings.
  idempotency_key  text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  cancelled_at     timestamptz,
  cancel_reason    text
);

create unique index bookings_idempotency_key_key
  on public.bookings (idempotency_key)
  where idempotency_key is not null;

-- The same customer cannot hold two active bookings in one slot.
create unique index bookings_customer_slot_key
  on public.bookings (customer_id, appointment_date, slot)
  where status <> 'cancelled';

create index bookings_date_slot_idx
  on public.bookings (appointment_date, slot)
  where status <> 'cancelled';

create index bookings_status_idx on public.bookings (status, appointment_date);
create index bookings_customer_idx on public.bookings (customer_id, created_at desc);
create index bookings_service_idx on public.bookings (service_id);

create table public.appointments (
  id               uuid primary key default gen_random_uuid(),
  booking_id       uuid not null references public.bookings (id) on delete cascade,
  scheduled_date   date not null,
  slot             text not null references public.time_slots (label) on update cascade,
  status           public.appointment_status not null default 'scheduled',
  rescheduled_from uuid references public.appointments (id) on delete set null,
  created_by       uuid references public.admins (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create unique index appointments_slot_key
  on public.appointments (booking_id, scheduled_date, slot)
  where status = 'scheduled';

create index appointments_date_idx on public.appointments (scheduled_date, slot);

-- Daily queue token. Unique per date, issued only by the office.
create table public.tokens (
  id             uuid primary key default gen_random_uuid(),
  booking_id     uuid not null references public.bookings (id) on delete cascade,
  appointment_date date not null,
  token_number   integer not null check (token_number > 0),
  issued_by      uuid references public.admins (id) on delete set null,
  issued_at      timestamptz not null default now(),
  constraint tokens_date_number_key unique (appointment_date, token_number),
  constraint tokens_booking_key unique (booking_id)
);

create table public.booking_status_history (
  id          bigserial primary key,
  booking_id  uuid not null references public.bookings (id) on delete cascade,
  from_status public.booking_status,
  to_status   public.booking_status not null,
  note        text,
  changed_by  uuid references public.admins (id) on delete set null,
  changed_at  timestamptz not null default now()
);

create index booking_status_history_booking_idx
  on public.booking_status_history (booking_id, changed_at desc);

-- -----------------------------------------------------------------------------
-- 6. Grievances
-- -----------------------------------------------------------------------------
create table public.grievances (
  id          uuid primary key default gen_random_uuid(),
  reference   text not null unique default ('GRV-' || upper(encode(gen_random_bytes(5), 'hex'))),
  customer_id uuid references public.customers (id) on delete set null,
  booking_id  uuid references public.bookings (id) on delete set null,
  name        text not null check (char_length(btrim(name)) between 3 and 120),
  phone       text not null check (phone ~ '^[6-9][0-9]{9}$'),
  category    text not null check (category in ('delay', 'document', 'fee', 'conduct', 'other')),
  message     text not null check (char_length(btrim(message)) between 10 and 2000),
  status      public.grievance_status not null default 'open',
  admin_note  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  resolved_at timestamptz
);

create index grievances_status_idx on public.grievances (status, created_at desc);
create index grievances_phone_idx on public.grievances (phone);

-- -----------------------------------------------------------------------------
-- 7. Audit log
-- -----------------------------------------------------------------------------
create table public.audit_logs (
  id         bigserial primary key,
  actor_id   uuid references public.admins (id) on delete set null,
  actor_kind text not null default 'admin' check (actor_kind in ('admin', 'public', 'system')),
  action     text not null,
  entity     text not null,
  entity_id  text,
  details    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index audit_logs_created_idx on public.audit_logs (created_at desc);
create index audit_logs_entity_idx on public.audit_logs (entity, entity_id);

-- -----------------------------------------------------------------------------
-- 8. Helper functions
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.admins a
    where a.id = auth.uid() and a.is_active
  );
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.admins a
    where a.id = auth.uid() and a.is_active and a.role = 'owner'
  );
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger customers_touch before update on public.customers
  for each row execute function public.touch_updated_at();
create trigger services_touch before update on public.services
  for each row execute function public.touch_updated_at();
create trigger bookings_touch before update on public.bookings
  for each row execute function public.touch_updated_at();
create trigger appointments_touch before update on public.appointments
  for each row execute function public.touch_updated_at();
create trigger grievances_touch before update on public.grievances
  for each row execute function public.touch_updated_at();
create trigger office_settings_touch before update on public.office_settings
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- 9. Public API functions
--    These are callable with the anon key. They validate everything on the
--    server and return {ok:false, error:'CODE'} instead of throwing.
--    They run as the owner, so they can write tables that RLS protects.
-- -----------------------------------------------------------------------------

-- Available slots for a date, with remaining places.
create or replace function public.api_available_slots(p_date date)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_open      boolean;
  v_opens     time;
  v_closes    time;
  v_capacity  integer;
  v_notice    integer;
  v_max       integer;
  v_result    jsonb;
begin
  select is_open, opens_at, closes_at into v_open, v_opens, v_closes
  from public.office_hours where weekday = extract(dow from p_date)::smallint;

  select slot_capacity, booking_notice_days, max_days_ahead
  into v_capacity, v_notice, v_max
  from public.office_settings where id = 1;

  if v_open is not true then
    return jsonb_build_object('ok', true, 'date', p_date, 'is_open', false, 'slots', '[]'::jsonb);
  end if;

  if exists (select 1 from public.office_holidays h where h.holiday_date = p_date) then
    return jsonb_build_object('ok', true, 'date', p_date, 'is_open', false, 'slots', '[]'::jsonb);
  end if;

  if p_date < current_date + coalesce(v_notice, 1) or p_date > current_date + coalesce(v_max, 30) then
    return jsonb_build_object('ok', true, 'date', p_date, 'is_open', false, 'slots', '[]'::jsonb);
  end if;

  select coalesce(jsonb_agg(slot_row order by sort_order), '[]'::jsonb) into v_result
  from (
    select
      s.sort_order,
      jsonb_build_object(
        'slot', s.label,
        'capacity', v_capacity,
        'taken', (
          select count(*) from public.bookings b
          where b.appointment_date = p_date
            and b.slot = s.label
            and b.status <> 'cancelled'
        ),
        'remaining', greatest(
          v_capacity - (
            select count(*) from public.bookings b
            where b.appointment_date = p_date
              and b.slot = s.label
              and b.status <> 'cancelled'
          ), 0)
      ) as slot_row
    from public.time_slots s
    where s.is_active
      and s.start_time >= v_opens
      and s.end_time <= v_closes
  ) t;

  return jsonb_build_object('ok', true, 'date', p_date, 'is_open', true, 'slots', v_result);
end;
$$;

-- Create a booking. All checks are server side.
create or replace function public.api_create_booking(
  p_name         text,
  p_phone        text,
  p_service_code text,
  p_date         date,
  p_slot         text,
  p_note         text default null,
  p_idempotency  text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_name       text := btrim(coalesce(p_name, ''));
  v_phone      text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  v_service    public.services;
  v_customer   public.customers;
  v_booking    public.bookings;
  v_existing   public.bookings;
  v_open       boolean;
  v_opens      time;
  v_closes     time;
  v_capacity   integer;
  v_notice     integer;
  v_max        integer;
  v_taken      integer;
  v_slot       public.time_slots;
begin
  if char_length(v_name) < 3 or char_length(v_name) > 120 then
    return jsonb_build_object('ok', false, 'error', 'INVALID_NAME');
  end if;

  if v_phone ~ '^91[6-9][0-9]{9}$' then
    v_phone := substr(v_phone, 3);
  end if;
  if v_phone !~ '^[6-9][0-9]{9}$' then
    return jsonb_build_object('ok', false, 'error', 'INVALID_PHONE');
  end if;

  if p_note is not null and char_length(p_note) > 1000 then
    return jsonb_build_object('ok', false, 'error', 'NOTE_TOO_LONG');
  end if;

  -- A retried request returns the first result, it does not create a second booking.
  if p_idempotency is not null and char_length(p_idempotency) between 8 and 100 then
    select * into v_existing from public.bookings where idempotency_key = p_idempotency;
    if found then
      return jsonb_build_object(
        'ok', true, 'duplicate', true, 'reference', v_existing.reference,
        'date', v_existing.appointment_date, 'slot', v_existing.slot,
        'status', v_existing.status
      );
    end if;
  end if;

  select * into v_service from public.services
  where code = p_service_code and is_active;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'SERVICE_UNAVAILABLE');
  end if;

  select slot_capacity, booking_notice_days, max_days_ahead
  into v_capacity, v_notice, v_max
  from public.office_settings where id = 1;
  v_capacity := coalesce(v_capacity, 3);
  v_notice   := coalesce(v_notice, 1);
  v_max      := coalesce(v_max, 30);

  if p_date is null then
    return jsonb_build_object('ok', false, 'error', 'INVALID_DATE');
  end if;
  if p_date < current_date + v_notice then
    return jsonb_build_object('ok', false, 'error', 'DATE_TOO_SOON');
  end if;
  if p_date > current_date + v_max then
    return jsonb_build_object('ok', false, 'error', 'DATE_TOO_FAR');
  end if;

  select is_open, opens_at, closes_at into v_open, v_opens, v_closes
  from public.office_hours where weekday = extract(dow from p_date)::smallint;

  if coalesce(v_open, false) is not true then
    return jsonb_build_object('ok', false, 'error', 'OFFICE_CLOSED');
  end if;

  if exists (select 1 from public.office_holidays h where h.holiday_date = p_date) then
    return jsonb_build_object('ok', false, 'error', 'OFFICE_HOLIDAY');
  end if;

  select * into v_slot from public.time_slots where label = p_slot and is_active;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'INVALID_SLOT');
  end if;
  if v_slot.start_time < v_opens or v_slot.end_time > v_closes then
    return jsonb_build_object('ok', false, 'error', 'SLOT_OUTSIDE_HOURS');
  end if;

  -- One lock per date and slot: two customers cannot take the last place at once.
  perform pg_advisory_xact_lock(hashtext(p_date::text || '|' || p_slot)::bigint);

  select * into v_customer from public.customers where phone = v_phone;

  if found then
    select * into v_existing from public.bookings
    where customer_id = v_customer.id
      and appointment_date = p_date
      and slot = p_slot
      and status <> 'cancelled';
    if found then
      return jsonb_build_object(
        'ok', true, 'duplicate', true, 'reference', v_existing.reference,
        'date', v_existing.appointment_date, 'slot', v_existing.slot,
        'status', v_existing.status
      );
    end if;
  end if;

  select count(*) into v_taken from public.bookings
  where appointment_date = p_date and slot = p_slot and status <> 'cancelled';

  if v_taken >= v_capacity then
    return jsonb_build_object('ok', false, 'error', 'SLOT_FULL');
  end if;

  if v_customer.id is null then
    insert into public.customers (full_name, phone)
    values (v_name, v_phone)
    returning * into v_customer;
  elsif v_customer.full_name is distinct from v_name then
    update public.customers set full_name = v_name where id = v_customer.id;
  end if;

  insert into public.bookings (
    customer_id, service_id, appointment_date, slot, customer_note, idempotency_key
  )
  values (
    v_customer.id, v_service.id, p_date, p_slot, nullif(btrim(coalesce(p_note, '')), ''),
    case when p_idempotency is not null and char_length(p_idempotency) between 8 and 100
         then p_idempotency else null end
  )
  returning * into v_booking;

  insert into public.booking_status_history (booking_id, from_status, to_status, note)
  values (v_booking.id, null, 'received', 'Booking created by the customer');

  insert into public.audit_logs (actor_kind, action, entity, entity_id, details)
  values ('public', 'booking.create', 'booking', v_booking.id::text,
          jsonb_build_object('service', v_service.code, 'date', p_date, 'slot', p_slot));

  return jsonb_build_object(
    'ok', true, 'duplicate', false, 'reference', v_booking.reference,
    'date', v_booking.appointment_date, 'slot', v_booking.slot,
    'status', v_booking.status,
    'service_ta', v_service.name_ta, 'service_en', v_service.name_en,
    'instructions_ta', coalesce(v_service.processing_ta, ''),
    'instructions_en', coalesce(v_service.processing_en, '')
  );
exception
  when unique_violation then
    select * into v_existing from public.bookings where idempotency_key = p_idempotency;
    if found then
      return jsonb_build_object(
        'ok', true, 'duplicate', true, 'reference', v_existing.reference,
        'date', v_existing.appointment_date, 'slot', v_existing.slot,
        'status', v_existing.status
      );
    end if;
    return jsonb_build_object('ok', false, 'error', 'DUPLICATE_BOOKING');
end;
$$;

-- Public tracking. Needs the reference plus the last 4 digits of the phone.
create or replace function public.api_track_booking(p_reference text, p_phone_last4 text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ref     text := upper(btrim(coalesce(p_reference, '')));
  v_last4   text := right(regexp_replace(coalesce(p_phone_last4, ''), '[^0-9]', '', 'g'), 4);
  v_row     record;
begin
  if v_ref !~ '^MPE-[A-F0-9]{12}$' or char_length(v_last4) <> 4 then
    return jsonb_build_object('ok', false, 'error', 'INVALID_INPUT');
  end if;

  select b.reference, b.appointment_date, b.slot, b.status, b.created_at,
         c.phone, s.name_ta, s.name_en, s.processing_ta, s.processing_en
  into v_row
  from public.bookings b
  join public.customers c on c.id = b.customer_id
  join public.services s on s.id = b.service_id
  where b.reference = v_ref;

  if not found or right(v_row.phone, 4) <> v_last4 then
    insert into public.audit_logs (actor_kind, action, entity, entity_id, details)
    values ('public', 'booking.track.failed', 'booking', v_ref,
            jsonb_build_object('reason', 'verification mismatch'));
    return jsonb_build_object('ok', false, 'error', 'NOT_FOUND');
  end if;

  insert into public.audit_logs (actor_kind, action, entity, entity_id, details)
  values ('public', 'booking.track', 'booking', v_ref, '{}'::jsonb);

  return jsonb_build_object(
    'ok', true,
    'reference', v_row.reference,
    'date', v_row.appointment_date,
    'slot', v_row.slot,
    'status', v_row.status,
    'booked_on', v_row.created_at,
    'service_ta', v_row.name_ta,
    'service_en', v_row.name_en,
    'instructions_ta', coalesce(v_row.processing_ta, ''),
    'instructions_en', coalesce(v_row.processing_en, '')
  );
end;
$$;

-- Grievance submission.
create or replace function public.api_submit_grievance(
  p_name        text,
  p_phone       text,
  p_category    text,
  p_message     text,
  p_reference   text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_name     text := btrim(coalesce(p_name, ''));
  v_phone    text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  v_message  text := btrim(coalesce(p_message, ''));
  v_booking  public.bookings;
  v_customer public.customers;
  v_griev    public.grievances;
begin
  if v_phone ~ '^91[6-9][0-9]{9}$' then
    v_phone := substr(v_phone, 3);
  end if;

  if char_length(v_name) < 3 then
    return jsonb_build_object('ok', false, 'error', 'INVALID_NAME');
  end if;
  if v_phone !~ '^[6-9][0-9]{9}$' then
    return jsonb_build_object('ok', false, 'error', 'INVALID_PHONE');
  end if;
  if p_category not in ('delay', 'document', 'fee', 'conduct', 'other') then
    return jsonb_build_object('ok', false, 'error', 'INVALID_CATEGORY');
  end if;
  if char_length(v_message) < 10 or char_length(v_message) > 2000 then
    return jsonb_build_object('ok', false, 'error', 'INVALID_MESSAGE');
  end if;

  if p_reference is not null and btrim(p_reference) <> '' then
    select * into v_booking from public.bookings
    where reference = upper(btrim(p_reference));
  end if;

  select * into v_customer from public.customers where phone = v_phone;

  insert into public.grievances (
    customer_id, booking_id, name, phone, category, message
  )
  values (
    v_customer.id, v_booking.id, v_name, v_phone, p_category, v_message
  )
  returning * into v_griev;

  insert into public.audit_logs (actor_kind, action, entity, entity_id, details)
  values ('public', 'grievance.create', 'grievance', v_griev.id::text,
          jsonb_build_object('category', p_category));

  return jsonb_build_object(
    'ok', true,
    'reference', v_griev.reference,
    'status', v_griev.status
  );
end;
$$;

-- -----------------------------------------------------------------------------
-- 10. Admin API functions (require a signed-in admin)
-- -----------------------------------------------------------------------------
create or replace function public.api_set_booking_status(
  p_booking_id uuid,
  p_status     public.booking_status,
  p_note       text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_before public.booking_status;
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'error', 'NOT_AUTHORIZED');
  end if;

  select status into v_before from public.bookings where id = p_booking_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'BOOKING_NOT_FOUND');
  end if;

  update public.bookings
  set status = p_status,
      cancelled_at = case when p_status = 'cancelled' then now() else null end,
      cancel_reason = case when p_status = 'cancelled' then nullif(btrim(coalesce(p_note, '')), '') else null end
  where id = p_booking_id;

  if p_status = 'cancelled' then
    update public.appointments set status = 'cancelled'
    where booking_id = p_booking_id and status = 'scheduled';
  end if;

  insert into public.booking_status_history (booking_id, from_status, to_status, note, changed_by)
  values (p_booking_id, v_before, p_status, nullif(btrim(coalesce(p_note, '')), ''), auth.uid());

  insert into public.audit_logs (actor_id, actor_kind, action, entity, entity_id, details)
  values (auth.uid(), 'admin', 'booking.status', 'booking', p_booking_id::text,
          jsonb_build_object('from', v_before, 'to', p_status));

  return jsonb_build_object('ok', true, 'status', p_status);
end;
$$;

-- Issue the next queue token for a date. The unique constraint stops duplicates.
create or replace function public.api_issue_token(p_booking_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_booking public.bookings;
  v_next    integer;
  v_token   public.tokens;
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'error', 'NOT_AUTHORIZED');
  end if;

  select * into v_booking from public.bookings where id = p_booking_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'BOOKING_NOT_FOUND');
  end if;

  select * into v_token from public.tokens where booking_id = p_booking_id;
  if found then
    return jsonb_build_object('ok', true, 'duplicate', true,
                              'token_number', v_token.token_number,
                              'date', v_token.appointment_date);
  end if;

  perform pg_advisory_xact_lock(hashtext('token|' || v_booking.appointment_date::text)::bigint);

  select coalesce(max(token_number), 0) + 1 into v_next
  from public.tokens where appointment_date = v_booking.appointment_date;

  insert into public.tokens (booking_id, appointment_date, token_number, issued_by)
  values (p_booking_id, v_booking.appointment_date, v_next, auth.uid())
  returning * into v_token;

  insert into public.audit_logs (actor_id, actor_kind, action, entity, entity_id, details)
  values (auth.uid(), 'admin', 'token.issue', 'booking', p_booking_id::text,
          jsonb_build_object('token_number', v_next, 'date', v_booking.appointment_date));

  return jsonb_build_object('ok', true, 'duplicate', false,
                            'token_number', v_token.token_number,
                            'date', v_token.appointment_date);
end;
$$;

-- Move a booking to another date and slot.
create or replace function public.api_reschedule_booking(
  p_booking_id uuid,
  p_date       date,
  p_slot       text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_booking  public.bookings;
  v_old_app  uuid;
  v_capacity integer;
  v_open     boolean;
  v_opens    time;
  v_closes   time;
  v_slot     public.time_slots;
  v_taken    integer;
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'error', 'NOT_AUTHORIZED');
  end if;

  select * into v_booking from public.bookings where id = p_booking_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'BOOKING_NOT_FOUND');
  end if;
  if v_booking.status = 'cancelled' then
    return jsonb_build_object('ok', false, 'error', 'BOOKING_CANCELLED');
  end if;

  select is_open, opens_at, closes_at into v_open, v_opens, v_closes
  from public.office_hours where weekday = extract(dow from p_date)::smallint;
  if coalesce(v_open, false) is not true
     or exists (select 1 from public.office_holidays h where h.holiday_date = p_date) then
    return jsonb_build_object('ok', false, 'error', 'OFFICE_CLOSED');
  end if;

  select * into v_slot from public.time_slots where label = p_slot and is_active;
  if not found or v_slot.start_time < v_opens or v_slot.end_time > v_closes then
    return jsonb_build_object('ok', false, 'error', 'INVALID_SLOT');
  end if;

  perform pg_advisory_xact_lock(hashtext(p_date::text || '|' || p_slot)::bigint);

  select slot_capacity into v_capacity from public.office_settings where id = 1;
  select count(*) into v_taken from public.bookings
  where appointment_date = p_date and slot = p_slot
    and status <> 'cancelled' and id <> p_booking_id;

  if v_taken >= coalesce(v_capacity, 3) then
    return jsonb_build_object('ok', false, 'error', 'SLOT_FULL');
  end if;

  select id into v_old_app from public.appointments
  where booking_id = p_booking_id and status = 'scheduled' limit 1;

  if v_old_app is not null then
    update public.appointments set status = 'cancelled' where id = v_old_app;
  end if;

  update public.bookings
  set appointment_date = p_date, slot = p_slot
  where id = p_booking_id;

  insert into public.appointments (booking_id, scheduled_date, slot, rescheduled_from, created_by)
  values (p_booking_id, p_date, p_slot, v_old_app, auth.uid());

  insert into public.booking_status_history (booking_id, from_status, to_status, note, changed_by)
  values (p_booking_id, v_booking.status, v_booking.status,
          format('Rescheduled from %s %s to %s %s',
                 v_booking.appointment_date, v_booking.slot, p_date, p_slot),
          auth.uid());

  insert into public.audit_logs (actor_id, actor_kind, action, entity, entity_id, details)
  values (auth.uid(), 'admin', 'booking.reschedule', 'booking', p_booking_id::text,
          jsonb_build_object('from', v_booking.appointment_date, 'to', p_date, 'slot', p_slot));

  return jsonb_build_object('ok', true, 'date', p_date, 'slot', p_slot);
end;
$$;

-- -----------------------------------------------------------------------------
-- 11. Row-level security
--     Start from nothing: revoke the default grants, then allow only what is
--     needed. Public writes happen only through the functions above.
-- -----------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

-- The server-only service key bypasses RLS, but it still needs SQL grants.
-- It is never sent to a browser.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

alter table public.office_settings      enable row level security;
alter table public.office_hours         enable row level security;
alter table public.office_holidays      enable row level security;
alter table public.time_slots           enable row level security;
alter table public.admins               enable row level security;
alter table public.customers            enable row level security;
alter table public.services             enable row level security;
alter table public.bookings             enable row level security;
alter table public.appointments         enable row level security;
alter table public.tokens               enable row level security;
alter table public.booking_status_history enable row level security;
alter table public.grievances           enable row level security;
alter table public.audit_logs           enable row level security;

-- Public read of the service catalogue: active services only, no private fee.
grant select (id, code, category, name_ta, name_en, description_ta, description_en,
              government_fee_ta, government_fee_en, processing_ta, processing_en,
              documents_ta, documents_en, is_active, sort_order)
  on public.services to anon, authenticated;

create policy services_public_read on public.services
  for select to anon
  using (is_active);

create policy services_admin_read on public.services
  for select to authenticated
  using (public.is_admin());

create policy services_admin_write on public.services
  for insert to authenticated
  with check (public.is_admin());

create policy services_admin_update on public.services
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy services_admin_delete on public.services
  for delete to authenticated
  using (public.is_owner());

-- Admin screens also need the private fee and the write actions. Row Level
-- Security still limits these to admins (and delete to owners).
grant select (private_fee, created_at, updated_at) on public.services to authenticated;
grant insert, update, delete on public.services to authenticated;

-- Slot labels and office hours are needed to draw the booking form.
grant select on public.time_slots to anon, authenticated;
grant select on public.office_hours to anon, authenticated;
grant select on public.office_holidays to anon, authenticated;
grant select (id, office_name_ta, office_name_en, address_ta, address_en, phone, email,
              booking_notice_days, max_days_ahead, updated_at)
  on public.office_settings to anon, authenticated;
grant select (slot_capacity) on public.office_settings to authenticated;
grant update on public.office_settings to authenticated;

create policy time_slots_public_read on public.time_slots
  for select to anon using (is_active);
create policy time_slots_admin_all on public.time_slots
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy office_hours_public_read on public.office_hours
  for select to anon using (true);
create policy office_hours_admin_all on public.office_hours
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy office_holidays_public_read on public.office_holidays
  for select to anon using (true);
create policy office_holidays_admin_all on public.office_holidays
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy office_settings_public_read on public.office_settings
  for select to anon using (id = 1);
create policy office_settings_admin_read on public.office_settings
  for select to authenticated using (public.is_admin());
create policy office_settings_owner_write on public.office_settings
  for update to authenticated using (public.is_owner()) with check (public.is_owner());

-- Admin identity: an admin sees their own row; only an owner manages admins.
grant select on public.admins to authenticated;
grant insert, update, delete on public.admins to authenticated;

create policy admins_self_read on public.admins
  for select to authenticated
  using (id = auth.uid() or public.is_owner());

create policy admins_owner_write on public.admins
  for insert to authenticated with check (public.is_owner());
create policy admins_owner_update on public.admins
  for update to authenticated using (public.is_owner()) with check (public.is_owner());
create policy admins_owner_delete on public.admins
  for delete to authenticated using (public.is_owner() and id <> auth.uid());

-- Office records: admins only.
grant select, insert, update, delete on public.customers to authenticated;
grant select, insert, update, delete on public.bookings to authenticated;
grant select, insert, update, delete on public.appointments to authenticated;
grant select, insert, update, delete on public.tokens to authenticated;
grant select on public.booking_status_history to authenticated;
grant select, insert, update, delete on public.grievances to authenticated;
grant select on public.audit_logs to authenticated;
grant usage on sequence public.booking_status_history_id_seq to authenticated;
grant usage on sequence public.audit_logs_id_seq to authenticated;

create policy customers_admin_all on public.customers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy bookings_admin_all on public.bookings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy appointments_admin_all on public.appointments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy tokens_admin_all on public.tokens
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy booking_status_history_admin_read on public.booking_status_history
  for select to authenticated using (public.is_admin());

create policy grievances_admin_all on public.grievances
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy audit_logs_admin_read on public.audit_logs
  for select to authenticated using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 12. Function permissions
-- -----------------------------------------------------------------------------
revoke all on function public.api_create_booking(text, text, text, date, text, text, text) from public;
revoke all on function public.api_track_booking(text, text) from public;
revoke all on function public.api_submit_grievance(text, text, text, text, text) from public;
revoke all on function public.api_available_slots(date) from public;
revoke all on function public.api_set_booking_status(uuid, public.booking_status, text) from public;
revoke all on function public.api_issue_token(uuid) from public;
revoke all on function public.api_reschedule_booking(uuid, date, text) from public;

grant execute on function public.api_create_booking(text, text, text, date, text, text, text) to anon, authenticated;
grant execute on function public.api_track_booking(text, text) to anon, authenticated;
grant execute on function public.api_submit_grievance(text, text, text, text, text) to anon, authenticated;
grant execute on function public.api_available_slots(date) to anon, authenticated;
grant execute on all functions in schema public to service_role;
grant execute on function public.api_set_booking_status(uuid, public.booking_status, text) to authenticated;
grant execute on function public.api_issue_token(uuid) to authenticated;
grant execute on function public.api_reschedule_booking(uuid, date, text) to authenticated;

-- -----------------------------------------------------------------------------
-- 13. Starter configuration
-- -----------------------------------------------------------------------------
insert into public.office_settings (id, phone) values (1, '9751307063');

insert into public.office_hours (weekday, is_open, opens_at, closes_at) values
  (0, false, '10:00', '13:00'),
  (1, true,  '10:00', '17:45'),
  (2, true,  '10:00', '17:45'),
  (3, true,  '10:00', '17:45'),
  (4, true,  '10:00', '17:45'),
  (5, true,  '10:00', '17:45'),
  (6, true,  '10:00', '13:00');

insert into public.time_slots (label, start_time, end_time, sort_order) values
  ('10:00 – 11:00', '10:00', '11:00', 10),
  ('11:00 – 12:00', '11:00', '12:00', 20),
  ('12:00 – 13:00', '12:00', '13:00', 30),
  ('14:00 – 15:00', '14:00', '15:00', 40),
  ('15:00 – 16:00', '15:00', '16:00', 50),
  ('16:00 – 17:00', '16:00', '17:00', 60);

commit;
