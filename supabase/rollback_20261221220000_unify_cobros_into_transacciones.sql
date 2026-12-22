-- Rollback for 20261221220000_unify_cobros_into_transacciones.sql
-- Restores the 4 triggers on public.cobros, original recalcular_trabajo_totales(),
-- and original revertir_trabajo_a_borrador(). Requires public.cobros to still exist.

DROP TRIGGER IF EXISTS on_transaccion_abono_recalcular ON public.transacciones;
DROP INDEX IF EXISTS public.idx_transacciones_es_cobro_trabajo;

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
  v_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.trabajo_id ELSE NEW.trabajo_id END;
  IF v_id IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  SELECT COALESCE(SUM(precio), 0) INTO v_presupuesto FROM public.tareas WHERE trabajo_id = v_id;
  SELECT COALESCE(SUM(subtotal), 0) INTO v_materiales FROM public.materiales WHERE trabajo_id = v_id;
  SELECT COALESCE(SUM(monto_cobrado), 0) INTO v_cobrado FROM public.cobros WHERE trabajo_id = v_id;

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

CREATE TRIGGER on_cobro_change_recalcular
  AFTER INSERT OR DELETE OR UPDATE OF monto_cobrado
  ON public.cobros FOR EACH ROW
  EXECUTE FUNCTION public.recalcular_trabajo_totales();

CREATE TRIGGER on_cobro_delete_revert
  AFTER DELETE ON public.cobros FOR EACH ROW
  EXECUTE FUNCTION public.revertir_abono_cobro_delete();

CREATE TRIGGER on_cobro_insert
  AFTER INSERT ON public.cobros FOR EACH ROW
  EXECUTE FUNCTION public.emitir_transaccion_cobro();

CREATE TRIGGER on_cobro_update_sync_abono
  AFTER UPDATE OF monto_cobrado, fecha_cobro
  ON public.cobros FOR EACH ROW
  EXECUTE FUNCTION public.sync_abono_cobro_update();

CREATE OR REPLACE FUNCTION public.revertir_trabajo_a_borrador(p_trabajo_id uuid)
RETURNS public.trabajos
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_trabajo public.trabajos;
BEGIN
  SELECT * INTO v_trabajo FROM public.trabajos WHERE id = p_trabajo_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Trabajo no encontrado'; END IF;
  IF v_trabajo.estado <> 'presupuestado' THEN
    RAISE EXCEPTION 'Solo se puede volver a borrador desde el estado presupuestado';
  END IF;
  IF EXISTS (SELECT 1 FROM public.cobros WHERE trabajo_id = p_trabajo_id) THEN
    RAISE EXCEPTION 'No se puede volver a borrador: el trabajo tiene cobros registrados';
  END IF;

  DELETE FROM public.transacciones
   WHERE referencia_trabajo_id = p_trabajo_id
     AND tipo = 'cargo'
     AND origen = 'automático';

  UPDATE public.trabajos SET estado = 'borrador' WHERE id = p_trabajo_id RETURNING * INTO v_trabajo;
  RETURN v_trabajo;
END;
$$;

-- Optional cleanup only if rolling back completely:
-- ALTER TABLE public.transacciones DROP COLUMN IF EXISTS es_cobro, DROP COLUMN IF EXISTS forma_pago, DROP COLUMN IF EXISTS notas;
