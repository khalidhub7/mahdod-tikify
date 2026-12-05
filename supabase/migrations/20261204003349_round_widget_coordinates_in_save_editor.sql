-- Round decimal widget coordinates before storing them as integers.
create or replace function public.save_editor (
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
      round((value->>'x')::numeric)::int,
      round((value->>'y')::numeric)::int,
      round((value->>'w')::numeric)::int,
      round((value->>'h')::numeric)::int
    from jsonb_array_elements(p_inserted);
  end if;

  -- Update widgets
  if jsonb_array_length(p_updated) > 0 then
    update public.widgets as w
    set
      x = round((u.value->>'x')::numeric)::int,
      y = round((u.value->>'y')::numeric)::int,
      w = round((u.value->>'w')::numeric)::int,
      h = round((u.value->>'h')::numeric)::int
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
