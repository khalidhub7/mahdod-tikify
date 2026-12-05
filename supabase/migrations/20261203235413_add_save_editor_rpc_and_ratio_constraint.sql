/* WIDGETS */
-- allow insert id on widgets
grant insert (id) on public.widgets to authenticated;

-- save_editor function
create function public.save_editor (
  p_overlay_id uuid,
  p_ratio text,
  p_inserted jsonb,
  p_updated jsonb,
  p_deleted jsonb
) returns void language plpgsql security invoker
set
  search_path = '' as $$
begin
  -- Delete widgets
  if jsonb_array_length(p_deleted) > 0 then
    delete from public.widgets
    where overlay_id = p_overlay_id
      and id in (
        select value::uuid
        from jsonb_array_elements_text(p_deleted)
      );
  end if;

  -- Insert widgets
  if jsonb_array_length(p_inserted) > 0 then
    insert into public.widgets (
      id, overlay_id, widget_type, x, y, w, h
    )
    select
      (value->>'id')::uuid,
      p_overlay_id,
      value->>'widget_type',
      (value->>'x')::int,
      (value->>'y')::int,
      (value->>'w')::int,
      (value->>'h')::int
    from jsonb_array_elements(p_inserted);
  end if;

  -- Update widgets
  if jsonb_array_length(p_updated) > 0 then
    update public.widgets w
    set
      x = (u.value->>'x')::int,
      y = (u.value->>'y')::int,
      w = (u.value->>'w')::int,
      h = (u.value->>'h')::int
    from jsonb_array_elements(p_updated) as u(value)
    where w.id = (u.value->>'id')::uuid
      and w.overlay_id = p_overlay_id;
  end if;

  -- Update overlay
  update public.overlays
  set ratio = p_ratio
  where id = p_overlay_id;
end;
$$;

-- Only authenticated users can execute it
revoke all on function public.save_editor (uuid, text, jsonb, jsonb, jsonb)
from
  public;

grant
execute on function public.save_editor (uuid, text, jsonb, jsonb, jsonb) to authenticated;

/* OVERLAYS */
-- Ensure overlay ratio is one of the supported canvas resolutions.
alter table public.overlays
add constraint overlays_ratio_check check (ratio in ('16/9', '9/16', '1/1'));
