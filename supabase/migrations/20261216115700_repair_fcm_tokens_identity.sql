-- Repair the identity sequence if fcm_tokens rows were inserted while the
-- sequence was out of sync. This is safe when the table is empty as well.
do $$
declare
  sequence_name text;
  highest_id bigint;
begin
  sequence_name := pg_get_serial_sequence('public.fcm_tokens', 'id');
  if sequence_name is null then
    raise notice 'fcm_tokens.id has no sequence; skipping identity repair';
    return;
  end if;

  select coalesce(max(id), 0) into highest_id from public.fcm_tokens;
  perform setval(sequence_name::regclass, highest_id + 1, false);
end $$;
