"use client";
import { formatCurrency } from "@/lib/utils";
import { SummaryCard } from "@/components/ui/summary-card";

interface StatCardsProps {
  stats: { totalJobs: number; totalToInvoice: number };
  row?: boolean;
}

export function StatCards({ stats, row = false }: StatCardsProps) {
  const { totalJobs, totalToInvoice } = stats;

  return (
    <div className={row ? "grid grid-cols-2 gap-4" : "grid grid-cols-2 gap-3"} aria-label="Resumen de estadísticas">
      <SummaryCard label="Presupuestos" value={totalJobs} />
      <SummaryCard
        label="Por facturar"
        value={formatCurrency(totalToInvoice)}
        valueClassName="text-primary"
      />
    </div>
  );
}
