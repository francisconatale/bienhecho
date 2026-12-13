import { useState, useMemo, useCallback } from "react";
import { Pencil, Trash2, Plus, Phone, MapPin, Mail, CalendarDays } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Client, Job } from "@/types";
import { useClientForm } from "./use-client-form";
import { fetchClientDetailData } from "@/features/clientes/queries/client-detail.query";
import { transaccionesService_getByClientId } from "@/features/finanzas/actions/transacciones.actions";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn, formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AuroraBackground } from "@/components/ui/aurora-background";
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
  onDelete,
  onBack,
  isEditing,
  setIsEditing,
}: {
  client: Client;
  onDelete: (c: Client) => void;
  onBack: () => void;
  isEditing: boolean;
  setIsEditing: (v: boolean) => void;
}) {
  const [showAjuste, setShowAjuste] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setOrigin } = useNavigationOrigin();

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

  const handleSuccess = () => setIsEditing(false);
  const { form, onSubmit, submitError, isLoading: isFormLoading } = useClientForm(client, handleSuccess);
  const { register, formState: { errors } } = form;

  return (
    <div className="flex-1 relative w-full flex flex-col">
      <form onSubmit={onSubmit} className="relative z-10 w-full flex flex-col gap-4">
        
        {/* 1. Header Card (solo en modo edición) */}
        {isEditing && (
        <div className="bg-surface/70 dark:bg-surface/40 backdrop-blur-xl rounded-2xl p-5 md:p-6 shadow-card flex flex-col md:flex-row md:items-start justify-between gap-6 overflow-hidden w-full">
          <div className="flex flex-row items-start gap-4 md:gap-6 w-full min-w-0">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-3xl shrink-0 mt-0.5">
              {client.nombre.charAt(0)}
            </div>
            
            <div className="flex-1 min-w-0 flex flex-col gap-1 md:gap-2">
              {isEditing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                  {submitError && (
                    <p role="alert" className="md:col-span-2 text-xs font-semibold text-error bg-error-container/60 px-3 py-2 rounded-xl">
                      {submitError}
                    </p>
                  )}
                  <div className="md:col-span-2 space-y-1 min-w-0">
                    <label htmlFor="client-nombre" className="text-xs font-semibold text-on-surface-variant">Nombre</label>
                    <input id="client-nombre" type="text" {...register("nombre")} onFocus={(e) => { setTimeout(() => e.target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300); }} aria-invalid={!!errors.nombre} aria-describedby={errors.nombre ? "client-nombre-error" : undefined} className="w-full bg-transparent border-b border-outline-variant/30 py-1 text-lg font-bold focus:border-primary focus:outline-none transition-colors min-w-0" autoFocus />
                    {errors.nombre && <p id="client-nombre-error" role="alert" className="text-xs font-semibold text-error mt-1">{errors.nombre.message}</p>}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <label htmlFor="client-email" className="text-xs font-semibold text-on-surface-variant">Email</label>
                    <input id="client-email" type="email" {...register("email")} onFocus={(e) => { setTimeout(() => e.target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300); }} aria-invalid={!!errors.email} aria-describedby={errors.email ? "client-email-error" : undefined} className="w-full bg-transparent border-b border-outline-variant/30 py-1 text-base focus:border-primary focus:outline-none transition-colors min-w-0" />
                    {errors.email && <p id="client-email-error" role="alert" className="text-xs font-semibold text-error mt-1">{errors.email.message}</p>}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <label htmlFor="client-telefono" className="text-xs font-semibold text-on-surface-variant">Teléfono</label>
                    <input id="client-telefono" type="tel" {...register("telefono")} onFocus={(e) => { setTimeout(() => e.target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300); }} aria-invalid={!!errors.telefono} aria-describedby={errors.telefono ? "client-telefono-error" : undefined} className="w-full bg-transparent border-b border-outline-variant/30 py-1 text-base focus:border-primary focus:outline-none transition-colors min-w-0" />
                    {errors.telefono && <p id="client-telefono-error" role="alert" className="text-xs font-semibold text-error mt-1">{errors.telefono.message}</p>}
                  </div>
                  <div className="md:col-span-2 space-y-1 min-w-0">
                    <label htmlFor="client-direccion" className="text-xs font-semibold text-on-surface-variant">Dirección</label>
                    <input id="client-direccion" type="text" {...register("direccion")} onFocus={(e) => { setTimeout(() => e.target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300); }} aria-invalid={!!errors.direccion} aria-describedby={errors.direccion ? "client-direccion-error" : undefined} className="w-full bg-transparent border-b border-outline-variant/30 py-1 text-base focus:border-primary focus:outline-none transition-colors min-w-0" />
                    {errors.direccion && <p id="client-direccion-error" role="alert" className="text-xs font-semibold text-error mt-1">{errors.direccion.message}</p>}
                  </div>
                  <div className="md:col-span-2 flex md:hidden gap-2 pt-2">
                    <Button type="button" variant="secondary" onClick={() => setIsEditing(false)} disabled={isFormLoading} className="flex-1">
                      Cancelar
                    </Button>
                    <Button type="submit" variant="primary" isLoading={isFormLoading} data-client-save className="flex-1">
                      Guardar
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <h1 className="text-2xl md:text-[28px] font-bold text-on-surface tracking-tight leading-none break-words whitespace-normal break-all sm:break-normal">{client.nombre}</h1>
                  <span className="text-[13px] text-on-surface-variant/70 cursor-default select-none truncate">
                    Cliente desde {new Date(client.created_at).toLocaleDateString("es-AR", { month: "short", year: "numeric" })}
                  </span>
                  <div className="flex flex-col sm:flex-row flex-wrap sm:items-center gap-x-6 gap-y-2 mt-3 md:mt-2 min-w-0">
                    {client.email && (
                      <span className="flex items-center gap-2 text-[13px] text-on-surface-variant cursor-default select-none min-w-0 max-w-full">
                        <Mail className="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
                        <span className="truncate flex-1 min-w-0">{client.email}</span>
                      </span>
                    )}
                    {client.telefono && (
                      <span className="flex items-center gap-2 text-[13px] text-on-surface-variant cursor-default select-none min-w-0 max-w-full">
                        <Phone className="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
                        <span className="truncate flex-1 min-w-0">{client.telefono}</span>
                      </span>
                    )}
                    {client.direccion && (
                      <span className="flex items-center gap-2 text-[13px] text-on-surface-variant cursor-default select-none min-w-0 max-w-full">
                        <MapPin className="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
                        <span className="truncate flex-1 min-w-0">{client.direccion}</span>
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
          
          <div className="hidden md:flex gap-2 shrink-0">
            {isEditing ? (
              <>
                <Button type="button" variant="secondary" onClick={() => setIsEditing(false)} disabled={isFormLoading} className="shrink-0">
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" isLoading={isFormLoading} data-client-save className="shrink-0">
                  Guardar
                </Button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => setIsEditing(true)} className="w-10 h-10 flex items-center justify-center rounded-[12px] border border-outline-variant/20 dark:border-white/10 text-on-surface-variant hover:text-primary hover:bg-primary/5 transition-colors group shrink-0 hit-padding">
                  <Pencil className="w-4 h-4 group-hover:scale-110 transition-transform" />
                </button>
                <button type="button" onClick={() => onDelete(client)} className="w-10 h-10 flex items-center justify-center rounded-[12px] border border-outline-variant/20 dark:border-white/10 text-on-surface-variant hover:text-error hover:bg-error/5 transition-colors group shrink-0 hit-padding">
                  <Trash2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                </button>
              </>
            )}
          </div>
        </div>
        )}

        {/* 2. Cuenta Corriente Card */}
        <Link
          href={`/clientes/${client.id}/cuenta-corriente`}
          onPointerEnter={prefetchCuentaCorriente}
          onTouchStart={prefetchCuentaCorriente}
          className={cn(
            "block rounded-xl p-4 md:p-5 border shadow-sm tap-surface focus-ring md:tap-press-subtle overflow-hidden w-full",
            "bg-surface/60 dark:bg-surface/40 border-outline-variant/15 md:hover:bg-surface/80"
          )}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5 min-w-0 flex-1">
              <span className="text-[11px] font-bold text-on-surface-variant/50 truncate">Cuenta Corriente</span>
              <span className={cn(
                "text-[22px] md:text-2xl font-bold tabular-nums truncate",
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
          <span className="text-[11px] text-on-surface-variant/60 mt-2 block">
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
                      <span className="text-[15px] font-bold text-on-surface truncate group-hover:text-primary transition-colors">
                        {job.titulo}
                      </span>
                      <span className="flex items-center gap-3 text-[11px] text-on-surface-variant/70">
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
                        <span className={cn("text-[11px] font-bold px-1.5 py-0.5 rounded", getStatusColor(job.estado))}>
                          {job.estado.replace(/_/g, " ")}
                        </span>
                      </div>
                      {metrics.totalTasks > 0 && (
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-on-surface/5 dark:bg-white/[0.06] rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }} />
                          </div>
                          <span className="text-[10px] font-medium text-on-surface-variant/70 w-7 text-right">{progress}%</span>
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
                        <span className="text-[10px] font-semibold text-warning mt-0.5">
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
                  router.push(`/trabajos?id=${job.id}&from=/clientes`, { scroll: false });
                }}
                title="Trabajos Activos"
                emptyMessage="No hay trabajos activos."
                actions={
                  <Link
                    href={`/trabajos/nuevo?clienteId=${client.id}`}
                    className="text-[13px] font-bold text-primary hover:bg-primary/15 transition-colors flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-full shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Nuevo trabajo
                  </Link>
                }
              />
            );
          })()}
        </div>
      </form>
    </div>
  );
}
