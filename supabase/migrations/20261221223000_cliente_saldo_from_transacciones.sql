-- Unify clientes.saldo_cuenta_corriente to be computed strictly from public.transacciones
-- (cargo - abono) so the client list/detail card and Cuenta Corriente always match to the cent.

DROP TRIGGER IF EXISTS on_trabajo_recalcular_cliente_saldo ON public.trabajos;

CREATE OR REPLACE FUNCTION public.recalcular_cliente_saldo()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_cliente_id uuid;
BEGIN
  IF TG_OP = 'DELETE' THEN
    v_cliente_id := OLD.cliente_id;
  ELSE
    v_cliente_id := NEW.cliente_id;
  END IF;

  IF v_cliente_id IS NOT NULL THEN
    UPDATE public.clientes c
       SET saldo_cuenta_corriente = COALESCE((
         SELECT SUM(CASE WHEN t.tipo = 'cargo' THEN t.monto ELSE -t.monto END)
           FROM public.transacciones t
          WHERE t.cliente_id = c.id
       ), 0)
     WHERE c.id = v_cliente_id;
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.cliente_id IS DISTINCT FROM NEW.cliente_id AND OLD.cliente_id IS NOT NULL THEN
    UPDATE public.clientes c
       SET saldo_cuenta_corriente = COALESCE((
         SELECT SUM(CASE WHEN t.tipo = 'cargo' THEN t.monto ELSE -t.monto END)
           FROM public.transacciones t
          WHERE t.cliente_id = c.id
       ), 0)
     WHERE c.id = OLD.cliente_id;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS on_transaccion_recalcular_cliente_saldo ON public.transacciones;
CREATE TRIGGER on_transaccion_recalcular_cliente_saldo
  AFTER INSERT OR DELETE OR UPDATE OF tipo, monto, cliente_id
  ON public.transacciones
  FOR EACH ROW
  EXECUTE FUNCTION public.recalcular_cliente_saldo();

-- Backfill all existing clients so outer balance matches Cuenta Corriente immediately.
UPDATE public.clientes c
   SET saldo_cuenta_corriente = COALESCE((
     SELECT SUM(CASE WHEN t.tipo = 'cargo' THEN t.monto ELSE -t.monto END)
       FROM public.transacciones t
      WHERE t.cliente_id = c.id
   ), 0);
