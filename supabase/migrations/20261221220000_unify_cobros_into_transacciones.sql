-- Phase 2: Unify cobros into public.transacciones as a single source of truth.
-- Adds es_cobro discriminator + forma_pago/notas columns, backfills from active cobros,
-- drops the 4 mirror/recalc triggers on public.cobros, and updates recalcular_trabajo_totales
-- + revertir_trabajo_a_borrador to read from public.transacciones.
-- public.cobros is kept intact as a dormant historical backup for safe rollback.

ALTER TABLE public.transacciones
  ADD COLUMN IF NOT EXISTS forma_pago text,
  ADD COLUMN IF NOT EXISTS notas text,
  ADD COLUMN IF NOT EXISTS es_cobro boolean NOT NULL DEFAULT false;

-- Backfill ONLY the rows that correspond to active cobros (excludes task/material
-- adjustment abonos and orphaned abonos from previously deleted cobros).
UPDATE public.transacciones t
   SET es_cobro = true,
       forma_pago = c.forma_pago,
       notas = c.notas
  FROM public.cobros c
 WHERE t.referencia_cobro_id = c.id;

CREATE INDEX IF NOT EXISTS idx_transacciones_es_cobro_trabajo
  ON public.transacciones (referencia_trabajo_id)
  WHERE tipo = 'abono' AND es_cobro = true;

-- Replace the 4 triggers on public.cobros with 1 recalc trigger on public.transacciones.
DROP TRIGGER IF EXISTS on_cobro_insert ON public.cobros;
DROP TRIGGER IF EXISTS on_cobro_update_sync_abono ON public.cobros;
DROP TRIGGER IF EXISTS on_cobro_delete_revert ON public.cobros;
DROP TRIGGER IF EXISTS on_cobro_change_recalcular ON public.cobros;

CREATE OR REPLACE FUNCTION public.recalcular_trabajo_totales()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_id uuid;
  v_presupuesto numeric(10,2);
  v_materiales numeric(10,2);
  v_cobrado numeric(10,2);
  v_estado public.job_status;
BEGIN
  IF TG_TABLE_NAME = 'transacciones' THEN
    IF TG_OP = 'INSERT' AND NOT (NEW.tipo = 'abono' AND NEW.es_cobro = true) THEN
      RETURN NEW;
    END IF;
    IF TG_OP = 'DELETE' AND NOT (OLD.tipo = 'abono' AND OLD.es_cobro = true) THEN
      RETURN OLD;
    END IF;
    IF TG_OP = 'UPDATE'
       AND NOT (NEW.tipo = 'abono' AND NEW.es_cobro = true)
       AND NOT (OLD.tipo = 'abono' AND OLD.es_cobro = true) THEN
      RETURN NEW;
    END IF;
    v_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.referencia_trabajo_id ELSE NEW.referencia_trabajo_id END;
  ELSE
    v_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.trabajo_id ELSE NEW.trabajo_id END;
  END IF;

  IF v_id IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  SELECT COALESCE(SUM(precio), 0) INTO v_presupuesto FROM public.tareas WHERE trabajo_id = v_id;
  SELECT COALESCE(SUM(subtotal), 0) INTO v_materiales FROM public.materiales WHERE trabajo_id = v_id;
  SELECT COALESCE(SUM(monto), 0)
    INTO v_cobrado
    FROM public.transacciones
   WHERE referencia_trabajo_id = v_id
     AND tipo = 'abono'
     AND es_cobro = true;

  SELECT estado INTO v_estado FROM public.trabajos WHERE id = v_id;

  UPDATE public.trabajos SET
    presupuesto = v_presupuesto,
    total_estimado = v_presupuesto + v_materiales,
    total_cobrado = v_cobrado,
    saldo_pendiente = (v_presupuesto + v_materiales) - v_cobrado,
    estado = CASE
      WHEN v_estado = 'presupuestado'
       AND (v_presupuesto + v_materiales) - v_cobrado <= 0
      THEN 'pagado'
      ELSE estado
    END
  WHERE id = v_id;

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS on_transaccion_abono_recalcular ON public.transacciones;
CREATE TRIGGER on_transaccion_abono_recalcular
  AFTER INSERT OR DELETE OR UPDATE OF monto, es_cobro, tipo
  ON public.transacciones
  FOR EACH ROW
  EXECUTE FUNCTION public.recalcular_trabajo_totales();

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
    SELECT 1
      FROM public.transacciones
     WHERE referencia_trabajo_id = p_trabajo_id
       AND tipo = 'abono'
       AND es_cobro = true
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
