-- Phase 1: Replace on_trabajo_estado_presupuestado trigger with explicit
-- transactional RPC functions (SECURITY INVOKER preserves all RLS policies).

DROP TRIGGER IF EXISTS on_trabajo_estado_presupuestado ON public.trabajos;

CREATE OR REPLACE FUNCTION public.emitir_presupuesto(p_trabajo_id uuid)
RETURNS public.trabajos
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
    v_trabajo public.trabajos;
    v_has_items boolean;
BEGIN
    SELECT *
      INTO v_trabajo
      FROM public.trabajos
     WHERE id = p_trabajo_id
       FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Trabajo no encontrado';
    END IF;

    IF v_trabajo.estado <> 'borrador' THEN
        RAISE EXCEPTION 'Solo se puede emitir un presupuesto en estado borrador';
    END IF;

    SELECT EXISTS (
        SELECT 1 FROM public.tareas
         WHERE trabajo_id = p_trabajo_id AND COALESCE(precio, 0) > 0
    ) OR EXISTS (
        SELECT 1 FROM public.materiales
         WHERE trabajo_id = p_trabajo_id AND COALESCE(subtotal, 0) > 0
    ) INTO v_has_items;

    IF NOT v_has_items THEN
        RAISE EXCEPTION 'No hay tareas con precio ni materiales para emitir el presupuesto';
    END IF;

    -- Defensive cleanup to guarantee idempotency (never duplicate automatic charges).
    DELETE FROM public.transacciones
     WHERE referencia_trabajo_id = p_trabajo_id
       AND tipo = 'cargo'
       AND origen = 'automático';

    INSERT INTO public.transacciones (
        user_id,
        cliente_id,
        tipo,
        monto,
        concepto,
        fecha,
        referencia_trabajo_id,
        referencia_tarea_id,
        origen
    )
    SELECT
        v_trabajo.user_id,
        v_trabajo.cliente_id,
        'cargo',
        t.precio,
        'Tarea (Presupuesto): ' || t.descripcion,
        CURRENT_DATE,
        v_trabajo.id,
        t.id,
        'automático'
      FROM public.tareas t
     WHERE t.trabajo_id = v_trabajo.id
       AND COALESCE(t.precio, 0) > 0;

    INSERT INTO public.transacciones (
        user_id,
        cliente_id,
        tipo,
        monto,
        concepto,
        fecha,
        referencia_trabajo_id,
        referencia_material_id,
        origen
    )
    SELECT
        v_trabajo.user_id,
        v_trabajo.cliente_id,
        'cargo',
        m.subtotal,
        'Material (Presupuesto): ' || m.nombre_material,
        CURRENT_DATE,
        v_trabajo.id,
        m.id,
        'automático'
      FROM public.materiales m
     WHERE m.trabajo_id = v_trabajo.id
       AND COALESCE(m.subtotal, 0) > 0;

    UPDATE public.trabajos
       SET estado = 'presupuestado'
     WHERE id = p_trabajo_id
     RETURNING * INTO v_trabajo;

    RETURN v_trabajo;
END;
$$;

CREATE OR REPLACE FUNCTION public.revertir_trabajo_a_borrador(p_trabajo_id uuid)
RETURNS public.trabajos
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
    v_trabajo public.trabajos;
BEGIN
    SELECT *
      INTO v_trabajo
      FROM public.trabajos
     WHERE id = p_trabajo_id
       FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Trabajo no encontrado';
    END IF;

    IF v_trabajo.estado <> 'presupuestado' THEN
        RAISE EXCEPTION 'Solo se puede volver a borrador desde el estado presupuestado';
    END IF;

    IF EXISTS (
        SELECT 1 FROM public.cobros WHERE trabajo_id = p_trabajo_id
    ) THEN
        RAISE EXCEPTION 'No se puede volver a borrador: el trabajo tiene cobros registrados';
    END IF;

    DELETE FROM public.transacciones
     WHERE referencia_trabajo_id = p_trabajo_id
       AND tipo = 'cargo'
       AND origen = 'automático';

    UPDATE public.trabajos
       SET estado = 'borrador'
     WHERE id = p_trabajo_id
     RETURNING * INTO v_trabajo;

    RETURN v_trabajo;
END;
$$;

REVOKE ALL ON FUNCTION public.emitir_presupuesto(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.revertir_trabajo_a_borrador(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.emitir_presupuesto(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.revertir_trabajo_a_borrador(uuid) TO authenticated;
