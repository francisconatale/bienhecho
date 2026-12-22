-- Cleanup unused agent test tables (0 rows, no references in src/)
-- and orphaned trigger functions whose triggers were replaced in Phases 1 & 2.

DROP TABLE IF EXISTS public.pending_steps CASCADE;
DROP TABLE IF EXISTS public.tasks_snapshot CASCADE;
DROP TABLE IF EXISTS public.conversations CASCADE;

DROP FUNCTION IF EXISTS public.emitir_transaccion_presupuesto();
DROP FUNCTION IF EXISTS public.emitir_transaccion_cobro();
DROP FUNCTION IF EXISTS public.sync_abono_cobro_update();
DROP FUNCTION IF EXISTS public.revertir_abono_cobro_delete();
