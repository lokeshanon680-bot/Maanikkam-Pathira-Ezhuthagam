-- =============================================================================
-- Migration 0005: audited grievance update for signed-in admins
--
-- Why: the dashboard grievance edit used a direct PATCH on public.grievances.
-- Row Level Security allowed it for admins, but `authenticated` has no INSERT
-- policy/grant on public.audit_logs, so grievance updates were not written to
-- the audit log (see docs/API.md "Notes and limits").
--
-- What it does: creates public.api_update_grievance(), a security definer
-- function that:
--   1. requires an active admin (public.is_admin()),
--   2. locks and updates the grievance (status and/or admin note),
--   3. sets resolved_at for resolved / closed / rejected and clears it otherwise,
--   4. writes one audit_logs row with actor auth.uid() and the changed fields,
--   5. returns {ok:true, grievance:{...}} or {ok:false, error:'CODE'}.
--
-- Safe to run more than once (create or replace). No table data is changed.
-- NOT APPLIED YET. Run only after owner approval, in the Supabase SQL Editor.
-- =============================================================================

begin;

create or replace function public.api_update_grievance(
  p_grievance_id uuid,
  p_status       text    default null,
  p_admin_note   text    default null,
  p_set_note     boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_old     public.grievances;
  v_row     public.grievances;
  v_status  public.grievance_status;
  v_note    text;
  v_changes jsonb := '{}'::jsonb;
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'error', 'NOT_AUTHORIZED');
  end if;

  if p_grievance_id is null then
    return jsonb_build_object('ok', false, 'error', 'GRIEVANCE_NOT_FOUND');
  end if;

  if p_status is null and not coalesce(p_set_note, false) then
    return jsonb_build_object('ok', false, 'error', 'NO_FIELDS');
  end if;

  if p_status is not null then
    if p_status not in ('open', 'under_review', 'resolved', 'closed', 'rejected') then
      return jsonb_build_object('ok', false, 'error', 'INVALID_STATUS');
    end if;
    v_status := p_status::public.grievance_status;
  end if;

  if coalesce(p_set_note, false) then
    v_note := nullif(btrim(coalesce(p_admin_note, '')), '');
    if v_note is not null and char_length(v_note) > 2000 then
      return jsonb_build_object('ok', false, 'error', 'NOTE_TOO_LONG');
    end if;
  end if;

  select * into v_old from public.grievances where id = p_grievance_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'GRIEVANCE_NOT_FOUND');
  end if;

  if p_status is not null then
    update public.grievances
      set status = v_status,
          resolved_at = case when v_status in ('resolved', 'closed', 'rejected') then now() else null end,
          updated_at = now()
      where id = p_grievance_id;
    if v_old.status is distinct from v_status then
      v_changes := v_changes || jsonb_build_object(
        'status', jsonb_build_object('from', v_old.status::text, 'to', v_status::text)
      );
    end if;
  end if;

  if coalesce(p_set_note, false) then
    update public.grievances
      set admin_note = v_note, updated_at = now()
      where id = p_grievance_id;
    if v_old.admin_note is distinct from v_note then
      v_changes := v_changes || jsonb_build_object('admin_note', true);
    end if;
  end if;

  select * into v_row from public.grievances where id = p_grievance_id;

  insert into public.audit_logs (actor_id, actor_kind, action, entity, entity_id, details)
  values (
    auth.uid(), 'admin', 'grievance.update', 'grievance', p_grievance_id::text,
    jsonb_build_object('reference', v_row.reference, 'changes', v_changes)
  );

  return jsonb_build_object('ok', true, 'grievance', to_jsonb(v_row));
end;
$$;

revoke all on function public.api_update_grievance(uuid, text, text, boolean) from public;
grant execute on function public.api_update_grievance(uuid, text, text, boolean) to authenticated;

commit;
