"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useCuentaCorriente } from "@/features/finanzas/hooks/use-cuenta-corriente";
import { formatCurrency } from "@/lib/utils";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { AjusteManualForm } from "@/features/clientes/components/ajuste-manual-form";

export function MetricasCuenta({ clienteId }: { clienteId: string }) {
  const { saldo: deudaTotal, transacciones } = useCuentaCorriente(clienteId);
  const [showAjuste, setShowAjuste] = useState(false);

  const totalCargos = transacciones
    .filter((t) => t.tipo === "cargo")
    .reduce((acc, t) => acc + t.monto, 0);
  const totalAbonos = transacciones
    .filter((t) => t.tipo === "abono")
    .reduce((acc, t) => acc + t.monto, 0);

  const statusText =
    deudaTotal > 0 ? "En deuda" : deudaTotal < 0 ? "A favor" : "Al día";

  const summaryHint = `${statusText} · Facturado ${formatCurrency(totalCargos)} · Cobrado ${formatCurrency(totalAbonos)}`;

  return (
    <>
      <SummaryCard
        label="Balance"
        value={
          deudaTotal === 0
            ? "$0"
            : `${deudaTotal > 0 ? "-" : ""}${formatCurrency(Math.abs(deudaTotal))}`
        }
        valueClassName={
          deudaTotal > 0
            ? "text-error"
            : deudaTotal < 0
              ? "text-success"
              : "text-on-surface"
        }
        hint={summaryHint}
      />

      <Button
        type="button"
        variant="primary"
        size="lg"
        className="w-full"
        onClick={() => setShowAjuste(true)}
      >
        <Plus className="w-4 h-4" aria-hidden="true" />
        Registrar ajuste manual
      </Button>

      {showAjuste && (
        <AjusteManualForm clienteId={clienteId} onClose={() => setShowAjuste(false)} />
      )}
    </>
  );
}
