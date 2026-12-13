"use client";

import Link from "next/link";
import { DataTable, type Column } from "@/components/ui/data-table";
import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { formatNumberAR } from "@/lib/utils";

interface ActivityListProps {
  jobs: any[];
}

export function ActivityList({ jobs }: ActivityListProps) {
  const router = useRouter();

  const activityColumns: Column<any>[] = [
    {
      label: "Trabajo",
      render: (job) => {
        const clientName = job.clientes?.nombre || "Sin cliente";
        return (
          <div className="flex flex-col gap-0.5">
            <span className="text-body font-bold text-on-surface truncate group-hover:text-primary transition-colors">
              {job.titulo}
            </span>
            <span className="md:hidden text-caption text-on-surface-variant truncate">
              {clientName}
            </span>
          </div>
        );
      },
    },
    {
      label: "Cliente",
      className: "hidden md:table-cell md:w-40",
      render: (job) => {
        const clientName = job.clientes?.nombre || "Sin cliente";
        return (
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-on-surface/5 flex items-center justify-center text-on-surface-variant font-bold text-label shrink-0">
              {clientName.charAt(0)}
            </span>
            <span className="text-body-sm text-on-surface-variant truncate">{clientName}</span>
          </div>
        );
      },
    },
    {
      label: "Importe",
      className: "md:w-32 text-right",
      headerClassName: "text-right",
      render: (job) => (
        <div className="flex items-center justify-end gap-2">
          <span className="text-body font-semibold text-on-surface tabular-nums">
            ${formatNumberAR(job.total_estimado || job.presupuesto || 0)}
          </span>
          <ChevronRight size={16} className="text-on-surface-variant/50 group-hover:text-primary transition-colors" aria-hidden="true" />
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={activityColumns}
      items={jobs.slice(0, 5)}
      keyExtractor={(job) => job.id}
      onRowClick={(job) => router.push(`/trabajos/${job.id}`)}
      title="Actividad Reciente"
      emptyMessage="No hay actividad reciente."
      actions={
        <Link
          href="/trabajos"
          className="text-body-sm font-bold text-primary hover:opacity-80 transition-opacity"
        >
          Ver todos
        </Link>
      }
    />
  );
}
