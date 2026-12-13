import { useState, useMemo, useCallback } from "react";
import { Plus, ChevronRight, Phone, Mail, MapPin } from "lucide-react";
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
        {(client.telefono || client.email || client.direccion) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-caption text-on-surface-variant">
            {client.telefono && (
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <Phone className="w-3.5 h-3.5 text-on-surface-variant/60 shrink-0" aria-hidden="true" />
                <span className="truncate">{client.telefono}</span>
              </span>
            )}
            {client.email && (
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <Mail className="w-3.5 h-3.5 text-on-surface-variant/60 shrink-0" aria-hidden="true" />
                <span className="truncate">{client.email}</span>
              </span>
            )}
            {client.direccion && (
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-on-surface-variant/60 shrink-0" aria-hidden="true" />
                <span className="truncate">{client.direccion}</span>
              </span>
            )}
          </div>
        )}

        {/* 1. Cuenta Corriente Card */}
        <Link
          href={`/clientes/${client.id}/cuenta-corriente`}
          onPointerEnter={prefetchCuentaCorriente}
          onTouchStart={prefetchCuentaCorriente}
          className={cn(
            "block p-4 md:p-5 surface-section tap-surface focus-ring md:tap-press-subtle overflow-hidden w-full group",
            "dark:bg-surface/40 md:hover:bg-surface/80"
          )}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-xs font-medium text-on-surface-variant/70 truncate">
                Cuenta Corriente
              </span>
              <span
                className={cn(
                  "text-display leading-none font-bold tracking-tight mt-1 tabular-nums truncate",
                  deudaTotal > 0
                    ? "text-error"
                    : deudaTotal < 0
                      ? "text-success"
                      : "text-on-surface"
                )}
              >
                {deudaTotal === 0
                  ? "$0"
                  : `${deudaTotal > 0 ? "-" : ""}${formatCurrency(Math.abs(deudaTotal))}`}
              </span>
              <span className="text-xs font-medium text-on-surface-variant/60 mt-2">
                {deudaTotal > 0
                  ? "El cliente te debe plata"
                  : deudaTotal < 0
                    ? "Le debés plata al cliente"
                    : "Todo al día"}
              </span>
            </div>
            <ChevronRight
              className="w-5 h-5 text-on-surface-variant/40 md:group-hover:text-primary transition-colors shrink-0"
              aria-hidden="true"
            />
          </div>
        </Link>

        <div className="space-y-6">
          {(() => {
            const jobColumns: Column<Job>[] = [
              { label: "Trabajo" },
              { label: "Importe", headerClassName: "text-right" },
            ];

            return (
              <DataTable
                columns={jobColumns}
                items={clientJobs}
                keyExtractor={(job) => job.id}
                title="Trabajos Activos"
                emptyMessage="No hay trabajos activos."
                actions={
                  <button
                    type="button"
                    onClick={() => setIsAddingJob(true)}
                    className="text-body-sm font-bold text-primary md:hover:bg-primary/15 tap-press focus-ring flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-full shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Nuevo trabajo
                  </button>
                }
                renderRow={(job) => {
                  const metrics = jobMetrics[job.id] || { totalTasks: 0, completedTasks: 0 };
                  const progress =
                    metrics.totalTasks > 0
                      ? Math.round((metrics.completedTasks / metrics.totalTasks) * 100)
                      : 0;
                  const saldoPendiente = job.saldo_pendiente ?? 0;

                  return (
                    <button
                      type="button"
                      onClick={() => {
                        setOrigin({ section: "clientes", clienteId: client.id });
                        router.push(`/trabajos/${job.id}?from=/clientes`);
                      }}
                      className="w-full text-left px-3 py-2.5 md:px-4 md:py-3 flex items-center justify-between gap-3 tap-surface md:hover:bg-primary/5 transition-colors cursor-pointer"
                    >
                      <div className="flex flex-col min-w-0 flex-1">
                        <span className="text-body font-bold text-on-surface truncate">
                          {job.titulo}
                        </span>
                        <span className="flex items-center gap-1.5 text-caption text-on-surface-variant mt-0.5 truncate">
                          <span
                            className={cn(
                              "w-1.5 h-1.5 rounded-full shrink-0",
                              getStatusDotColor(job.estado)
                            )}
                            aria-hidden="true"
                          />
                          <span className="capitalize">{job.estado.replace(/_/g, " ")}</span>
                          {metrics.totalTasks > 0 && (
                            <span className="tabular-nums">· {progress}%</span>
                          )}
                        </span>
                      </div>

                      <div className="flex flex-col items-end shrink-0">
                        <span className="text-body font-semibold text-on-surface tabular-nums">
                          {job.presupuesto > 0 ? formatCurrency(job.presupuesto) : "S/P"}
                        </span>
                        {job.estado === "presupuestado" &&
                          (job.total_estimado ?? 0) > 0 &&
                          saldoPendiente > 0 && (
                            <span className="text-label font-semibold text-warning tabular-nums">
                              Debe {formatCurrency(saldoPendiente)}
                            </span>
                          )}
                      </div>
                    </button>
                  );
                }}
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
