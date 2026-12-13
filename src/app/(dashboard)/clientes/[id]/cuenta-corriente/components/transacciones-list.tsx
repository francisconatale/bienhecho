"use client";

import { useCuentaCorriente } from "@/features/finanzas/hooks/use-cuenta-corriente";
import { DataTable, type Column } from "@/components/ui/data-table";
import { cn, formatCurrency } from "@/lib/utils";
import type { TransaccionCuentaCorriente } from "@/types";

type TransaccionRow = TransaccionCuentaCorriente & { saldo_despues?: number };

const columns: Column<TransaccionRow>[] = [
  { label: "Movimiento" },
  { label: "Monto", headerClassName: "text-right" },
];

export function TransaccionesList({ clienteId }: { clienteId: string }) {
  const { transacciones } = useCuentaCorriente(clienteId);

  if (transacciones.length === 0) {
    return (
      <div className="surface-section p-6 text-center">
        <p className="text-sm font-medium text-on-surface-variant/60">
          No hay movimientos registrados
        </p>
      </div>
    );
  }

  return (
    <DataTable
      columns={columns}
      items={transacciones}
      keyExtractor={(tx) => tx.id}
      title="Historial Detallado"
      renderRow={(tx) => (
        <div className="px-3 py-2.5 md:px-4 md:py-3 flex items-center justify-between gap-3 tap-surface md:hover:bg-primary/5 transition-colors">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span
              className={cn(
                "w-2 h-2 rounded-full shrink-0",
                tx.tipo === "cargo" ? "bg-error" : "bg-success"
              )}
              aria-hidden="true"
            />
            <div className="flex flex-col min-w-0">
              <p className="text-body font-bold text-on-surface truncate">
                {tx.concepto}
              </p>
              <span className="text-caption text-on-surface-variant">
                {new Date(tx.fecha + "T00:00:00").toLocaleDateString("es-AR", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end shrink-0">
            <span
              className={cn(
                "text-body font-semibold tabular-nums",
                tx.tipo === "cargo" ? "text-error" : "text-success"
              )}
            >
              {tx.tipo === "cargo" ? "+" : "-"}
              {formatCurrency(tx.monto)}
            </span>
            {typeof tx.saldo_despues === "number" && (
              <span className="text-label font-medium text-on-surface-variant/70 tabular-nums">
                Saldo {formatCurrency(tx.saldo_despues)}
              </span>
            )}
          </div>
        </div>
      )}
    />
  );
}
