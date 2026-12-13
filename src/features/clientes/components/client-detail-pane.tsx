import { useState, useMemo, useCallback } from "react";
import { Plus, MapPin, CalendarDays } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Client, Job } from "@/types";
import { ClientForm } from "./client-form";
import { JobForm } from "@/features/trabajos/components/job-form";
import { Modal } from "@/components/ui/modal";
import { fetchClientDetailData } from "@/features/clientes/queries/client-detail.query";
import { transaccionesService_getByClientId } from "@/features/finanzas/actions/transacciones.actions";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn, formatCurrency } from "@/lib/utils";
import { DataTable, type Column } from "@/components/ui/data-table";
import { useNavigationOrigin } from "@/contexts/navigation-origin-context";

function getStatusColor(estado: string): string {
  switch (estado) {
    case "pagado":
      return "bg-primary-container text-on-primary-container";
    case "presupuestado":
      return "bg-warning-container text-on-warning-container";
    case "borrador":
      return "bg-info-container text-on-info-container";
    default:
      return "bg-surface text-on-surface-variant";
  }
}

function getStatusDotColor(estado: string): string {
  switch (estado) {
    case "pagado":
      return "bg-success";
    case "presupuestado":
      return "bg-warning";
    case "borrador":
      return "bg-info";
    default:
      return "bg-outline";
  }
}

export function ClientDetailPane({
  client,
  isEditing,
  setIsEditing,
}: {
  client: Client;
  onDelete?: (c: Client) => void;
  onBack?: () => void;
  isEditing: boolean;
  setIsEditing: (v: boolean) => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setOrigin } = useNavigationOrigin();
  const [isAddingJob, setIsAddingJob] = useState(false);

  const prefetchCuentaCorriente = useCallback(() => {
    void queryClient.prefetchQuery({
      queryKey: ["transactions", "client", client.id],
      queryFn: () => transaccionesService_getByClientId(client.id),
    });
  }, [queryClient, client.id]);

  const { data } = useQuery({
    queryKey: ["client-data", client.id],
    queryFn: () => fetchClientDetailData(client.id),
  });

  const clientJobs = data?.jobs || [];

  const jobMetrics = useMemo(() => {
    const tasks = data?.tasks || [];

    const metrics: Record<string, {
      completedTasks: number,
      totalTasks: number,
    }> = {};

    clientJobs.forEach(job => {
      const jobTasks = tasks.filter((t: any) => t.trabajo_id === job.id);

      metrics[job.id] = {
        completedTasks: jobTasks.filter((t: any) => t.completada).length,
        totalTasks: jobTasks.length,
      };
    });

    return metrics;
  }, [clientJobs, data]);
  const deudaTotal = client.saldo_cuenta_corriente ?? 0;

  return (
    <div className="flex-1 relative w-full flex flex-col">
      <div className="relative z-10 w-full flex flex-col gap-4">
        {/* 1. Cuenta Corriente Card */}
        <Link
          href={`/clientes/${client.id}/cuenta-corriente`}
          onPointerEnter={prefetchCuentaCorriente}
          onTouchStart={prefetchCuentaCorriente}
          className={cn(
            "block p-4 md:p-5 surface-section tap-surface focus-ring md:tap-press-subtle overflow-hidden w-full",
            "dark:bg-surface/40 md:hover:bg-surface/80"
          )}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5 min-w-0 flex-1">
              <span className="text-label font-bold text-on-surface-variant/50 truncate">Cuenta Corriente</span>
              <span className={cn(
                "text-xl md:text-2xl font-bold tabular-nums truncate",
                deudaTotal > 0
                  ? "text-error"
                  : deudaTotal < 0
                    ? "text-success"
                    : "text-on-surface"
              )}>
                {deudaTotal === 0 ? "$0" : `${deudaTotal > 0 ? "-" : ""}${formatCurrency(Math.abs(deudaTotal))}`}
              </span>
            </div>
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
              deudaTotal > 0
                ? "bg-error-container text-on-error-container"
                : deudaTotal < 0
                  ? "bg-primary-container text-on-primary-container"
                  : "bg-on-surface/5 text-on-surface-variant"
            )}>
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
            </div>
          </div>
          <span className="text-label text-on-surface-variant/60 mt-2 block">
            {deudaTotal > 0 ? "El cliente te debe plata" : deudaTotal < 0 ? "Le debés plata al cliente" : "Todo al día"}
          </span>
        </Link>

        <div className="space-y-6">
          {(() => {
            const jobColumns: Column<Job>[] = [
              {
                label: "Trabajo",
                className: "max-w-[130px] sm:max-w-[200px] md:max-w-none w-full",
                render: (job) => {
                  const daysSinceCreation = Math.floor((Date.now() - new Date(job.created_at).getTime()) / (1000 * 60 * 60 * 24));
                  return (
                    <div className="flex flex-col gap-1">
                      <span className="text-row-title font-bold text-on-surface truncate group-hover:text-primary transition-colors">
                        {job.titulo}
                      </span>
                      <span className="flex items-center gap-3 text-label text-on-surface-variant/70">
                        <span className="flex items-center gap-1">
                          <CalendarDays className="w-3 h-3" />
                          {daysSinceCreation === 0 ? "Hoy" : `Hace ${daysSinceCreation}d`}
                        </span>
                        {job.direccion && (
                          <span className="flex items-center gap-1 truncate max-w-[200px]">
                            <MapPin className="w-3 h-3" />
                            {job.direccion}
                          </span>
                        )}
                      </span>
                    </div>
                  );
                },
              },
              {
                label: "Estado",
                className: "md:w-40",
                render: (job) => {
                  const metrics = jobMetrics[job.id] || { totalTasks: 0, completedTasks: 0 };
                  const progress = metrics.totalTasks > 0 ? Math.round((metrics.completedTasks / metrics.totalTasks) * 100) : 0;
                  return (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2">
                        <div className={cn("w-2 h-2 rounded-full shrink-0", getStatusDotColor(job.estado))} />
                        <span className={cn("text-label font-bold px-1.5 py-0.5 rounded", getStatusColor(job.estado))}>
                          {job.estado.replace(/_/g, " ")}
                        </span>
                      </div>
                      {metrics.totalTasks > 0 && (
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-on-surface/5 dark:bg-white/[0.06] rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }} />
                          </div>
                          <span className="text-label font-medium text-on-surface-variant/70 w-8 text-right tabular-nums">{progress}%</span>
                        </div>
                      )}
                    </div>
                  );
                },
              },
              {
                label: "Importe",
                className: "md:w-32 text-right",
                headerClassName: "text-right",
                render: (job) => {
                  const saldoPendiente = job.saldo_pendiente ?? 0;
                  return (
                    <div className="flex flex-col items-end justify-center">
                      <span className="text-base font-bold text-on-surface tabular-nums">
                        {job.presupuesto > 0 ? formatCurrency(job.presupuesto) : "S/P"}
                      </span>
                      {job.estado === "presupuestado" && (job.total_estimado ?? 0) > 0 && saldoPendiente > 0 && (
                        <span className="text-label font-semibold text-warning mt-0.5 tabular-nums">
                          Debe {formatCurrency(saldoPendiente)}
                        </span>
                      )}
                    </div>
                  );
                },
              },
            ];

            return (
              <DataTable
                columns={jobColumns}
                items={clientJobs}
                keyExtractor={(job) => job.id}
                onRowClick={(job) => {
                  setOrigin({ section: "clientes", clienteId: client.id });
                  router.push(`/trabajos/${job.id}?from=/clientes`);
                }}
                title="Trabajos Activos"
                emptyMessage="No hay trabajos activos."
                actions={
                  <button
                    type="button"
                    onClick={() => setIsAddingJob(true)}
                    className="text-body-sm font-bold text-primary hover:bg-primary/15 tap-press focus-ring flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-full shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Nuevo trabajo
                  </button>
                }
              />
            );
          })()}
        </div>
      </div>

      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Editar cliente"
      >
        <ClientForm
          initialClient={client}
          onSuccess={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
        />
      </Modal>

      <Modal
        isOpen={isAddingJob}
        onClose={() => setIsAddingJob(false)}
        title="Nuevo trabajo"
      >
        <JobForm
          initialClienteId={client.id}
          onCancel={() => setIsAddingJob(false)}
          onSuccess={(jobId) => {
            setIsAddingJob(false);
            router.push(`/trabajos/${jobId}`);
          }}
        />
      </Modal>
    </div>
  );
}
