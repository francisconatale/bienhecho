"use client";

import React, { useState, useRef } from "react";
import { ChevronLeft, Pencil, Check, CalendarDays, ClipboardList, Flame, Loader2, Trash2 } from "lucide-react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { jobsService_getById } from "@/features/trabajos/actions/jobs.actions";
import { tasksService_getByJobId, tasksService_update, tasksService_delete } from "@/features/tareas/actions/tasks.actions";
import { useClickOutside } from "@/hooks/use-click-outside";
import { cn } from "@/lib/utils";
import { MobileHeaderActions } from "@/components/ui/mobile-header-actions";
import { NavBar } from "@/components/ui/nav-bar";
import { TaskPhotos } from "./task-photos";
import { useConfirm } from "@/hooks/use-confirm";

interface TaskDetailPanelProps {
  jobId: string;
  taskId: string;
  onBack: () => void;
  backLabel?: string;
  onDelete?: () => void;
}

export function TaskDetailPanel({ jobId, taskId, onBack, backLabel, onDelete }: TaskDetailPanelProps) {
  const { data: job, isLoading: isJobsLoading } = useQuery({ queryKey: ["jobs", jobId], queryFn: () => jobsService_getById(jobId) });
  const { data: tasks = [], isLoading: isTasksLoading } = useQuery({ queryKey: ["tasks", jobId], queryFn: () => tasksService_getByJobId(jobId) });
  const isLoading = isJobsLoading || isTasksLoading;

  const queryClient = useQueryClient();
  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<any> }) => tasksService_update(id, data),
    onSuccess: (updatedTask) => {
      queryClient.setQueryData(["tasks", jobId], (old: any[] | undefined) => {
        if (!old) return old;
        return old.map(t => t.id === updatedTask.id ? updatedTask : t);
      });
      queryClient.setQueryData(["tasks"], (old: any[] | undefined) => {
        if (!old) return old;
        return old.map(t => t.id === updatedTask.id ? updatedTask : t);
      });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });

  const removeTaskMutation = useMutation({
    mutationFn: tasksService_delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      onDelete?.();
    },
  });

  const [ConfirmDialog, confirm] = useConfirm();

  const handleDelete = () => {
    if (!task) return;
    confirm({
      title: "Eliminar tarea",
      description: `¿Estás seguro de eliminar "${task.descripcion}"? Esta acción no se puede deshacer.`,
      confirmText: "Eliminar",
      variant: "danger",
      action: async () => {
        await removeTaskMutation.mutateAsync(task.id);
      },
    });
  };

  const isTogglingComplete = updateTaskMutation.isPending && updateTaskMutation.variables?.data?.completada !== undefined;

  const task = tasks.find((t) => t.id === taskId);

  const [isEditing, setIsEditing] = useState(false);
  const [descripcion, setDescripcion] = useState(task?.descripcion ?? "");
  const [cantidad, setCantidad] = useState(task?.cantidad ? String(task.cantidad) : "1");
  const [precioUnitario, setPrecioUnitario] = useState(
    task?.precio_unitario !== undefined && task?.precio_unitario !== null ? String(task.precio_unitario) : task?.precio !== null && task?.precio !== undefined ? String(task.precio) : ""
  );

  const cant = Number(cantidad) || 1;
  const pUnit = precioUnitario !== "" ? Number(precioUnitario) : null;
  const precioCalculado = pUnit !== null ? cant * pUnit : null;

  const hasChanges =
    descripcion !== (task?.descripcion ?? "") ||
    (task?.cantidad ? String(task.cantidad) : "1") !== cantidad ||
    (task?.precio_unitario !== undefined && task?.precio_unitario !== null ? String(task.precio_unitario) : task?.precio !== null && task?.precio !== undefined ? String(task.precio) : "") !== precioUnitario;

  const handleSave = async () => {
    if (!task) return;
    await updateTaskMutation.mutateAsync({
      id: task.id,
      data: {
        descripcion: descripcion.trim(),
        cantidad: cant,
        precio_unitario: pUnit !== null ? pUnit : undefined,
        precio: precioCalculado,
      }
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    if (!task) return;
    setDescripcion(task.descripcion);
    setCantidad(task.cantidad ? String(task.cantidad) : "1");
    setPrecioUnitario(task.precio_unitario !== undefined && task.precio_unitario !== null ? String(task.precio_unitario) : task.precio !== null ? String(task.precio) : "");
    setIsEditing(false);
  };

  const editRef = useRef<HTMLDivElement>(null);
  useClickOutside(editRef, () => {
    if (isEditing) {
      if (hasChanges) {
        handleSave();
      } else {
        handleCancel();
      }
    }
  });

  if (isLoading) return null;
  if (!job || !task) return null;

  return (
    <>
      {/* Mobile: header with back */}
      <div className="md:hidden">
        <NavBar
          title="Tarea"
          subtitle={task.descripcion}
          backLabel={backLabel ?? job.titulo}
          onBack={onBack}
          rightContent={
            <MobileHeaderActions
              isEditing={isEditing}
              hasChanges={hasChanges}
              onEditStart={() => setIsEditing(true)}
              onCancel={handleCancel}
              onSave={handleSave}
              onDelete={onDelete ? handleDelete : undefined}
            />
          }
        />
      </div>

      <main className="relative flex-1 px-4 pt-4 pb-24 space-y-6 max-w-4xl mx-auto w-full md:pt-6 md:pb-12">
        {/* Desktop Breadcrumb */}
        <div className="hidden md:flex items-center mb-4">
          <div className="flex items-center gap-2 text-sm font-medium text-on-surface-variant/60">
            <button
              onClick={onBack}
              className="flex items-center gap-1 hover:text-primary transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Volver a {backLabel ?? job.titulo}
            </button>
          </div>
        </div>

        <div ref={editRef} className="space-y-4">
          {!isEditing ? (
            <div className="group flex items-start justify-between gap-4">
              <h1 className="text-display text-on-surface cursor-default select-none flex-1">
                {task.descripcion}
              </h1>
              <div className="hidden md:flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-2 rounded-xl bg-on-surface/5 text-on-surface-variant/40 hover:text-primary hover:bg-primary/10 transition-colors active:scale-95"
                  title="Editar tarea"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                {onDelete && (
                  <button
                    onClick={handleDelete}
                    className="p-2 rounded-xl bg-on-surface/5 text-on-surface-variant/40 hover:text-red-500 hover:bg-red-500/10 transition-colors active:scale-95"
                    title="Eliminar tarea"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Descripción de la tarea"
              rows={2}
              className="w-full bg-transparent border-b border-outline-variant/30 text-display text-on-surface placeholder:text-on-surface-variant/25 outline-none focus:border-primary transition-colors resize-none py-1"
              autoFocus
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 mt-4 md:mt-8">
            <button
              onClick={() => !isEditing && !isTogglingComplete && updateTaskMutation.mutateAsync({ id: task.id, data: { completada: !task.completada }})}
              disabled={isTogglingComplete}
              className={cn(
                "relative overflow-hidden p-4 md:p-5 rounded-xl text-left transition-[background-color,border-color,box-shadow] duration-300 flex flex-col gap-2 group select-none",
                task.completada
                  ? "bg-primary/10 hover:bg-primary/15 border border-primary/20 shadow-inner"
                  : "bg-surface/40 dark:bg-surface/10 hover:bg-surface/60 border border-white/20 dark:border-white/5 shadow-[0_4px_16px_rgba(0,0,0,0.02)] hover:shadow-lg",
                isTogglingComplete && "opacity-70 cursor-wait"
              )}
            >
              <span className="relative z-10 text-[11px] font-bold text-on-surface-variant/50">
                Estado Actual
              </span>
              <div className="relative z-10 flex items-center gap-3 mt-1">
                <div
                  className={cn(
                    "w-7 h-7 rounded-[10px] border-[2.5px] flex items-center justify-center shrink-0 transition-[background-color,border-color,box-shadow] duration-300 group-active:scale-75",
                    task.completada
                      ? "bg-primary border-primary shadow-[0_0_16px_rgba(61,139,110,0.4)]"
                      : "border-outline-variant/30 group-hover:border-primary/50 bg-surface/50"
                  )}
                >
                  {isTogglingComplete
                    ? <Loader2 className={cn("w-4 h-4 animate-spin", task.completada ? "text-white" : "text-primary")} strokeWidth={3} />
                    : task.completada
                      ? <Check className="w-4 h-4 text-white" strokeWidth={4} />
                      : null
                  }
                </div>
                <span className={cn(
                  "text-sm md:text-xl font-bold tracking-tight transition-colors duration-300",
                  task.completada ? "text-primary" : "text-on-surface group-hover:text-primary"
                )}>
                  {task.completada ? "Completada" : "En progreso"}
                </span>
              </div>
            </button>

            <div className="relative overflow-hidden p-4 md:p-5 rounded-xl bg-surface dark:bg-surface/10 border border-white/20 dark:border-white/5 shadow-[0_4px_16px_rgba(0,0,0,0.02)] flex flex-col gap-2">
              <span className={cn(
                "relative z-10 text-[11px] font-bold",
                task.precio !== null ? "text-primary/70" : "text-on-surface-variant/50"
              )}>
                {task.precio !== null ? "Línea Facturable" : "Costo / Nota"}
              </span>
              <div className="relative z-10 mt-1">
                {!isEditing ? (
                  <div className="flex flex-col">
                    {task.cantidad && task.precio_unitario && (
                      <span className="text-xs font-medium text-on-surface-variant/70">
                        {task.cantidad} x ${task.precio_unitario.toLocaleString("es-AR", { minimumFractionDigits: 2 })}
                      </span>
                    )}
                    <span className="text-base md:text-2xl font-bold tracking-tight text-on-surface flex items-center gap-1.5 cursor-default select-none">
                      {task.precio !== null ? `$${task.precio.toLocaleString("es-AR", { minimumFractionDigits: 2 })}` : "Sin costo"}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-[11px] font-bold text-on-surface-variant/50 block mb-1">Cant.</label>
                        <input
                          type="number"
                          inputMode="decimal"
                          aria-label="Cantidad"
                          value={cantidad}
                          onChange={(e) => setCantidad(e.target.value)}
                          className="w-full bg-transparent border-b-2 border-outline-variant/30 py-1 text-lg font-bold text-on-surface outline-none focus:border-primary transition-colors"
                        />
                      </div>
                      <div className="flex-1 relative">
                        <label className="text-[11px] font-bold text-on-surface-variant/50 block mb-1">P. Unit.</label>
                        <span className="absolute left-0 bottom-2 text-sm font-bold text-on-surface-variant/40 pointer-events-none">$</span>
                        <input
                          type="number"
                          inputMode="decimal"
                          aria-label="Precio unitario"
                          value={precioUnitario}
                          onChange={(e) => setPrecioUnitario(e.target.value)}
                          className="w-full bg-transparent border-b-2 border-outline-variant/30 pl-4 py-1 text-lg font-bold text-on-surface outline-none focus:border-primary transition-colors"
                        />
                      </div>
                    </div>
                    {precioCalculado !== null && (
                      <div className="text-right text-xs font-bold text-primary mt-1">
                        Total: ${precioCalculado.toLocaleString("es-AR", { minimumFractionDigits: 2 })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="relative bg-surface/80 rounded-xl p-6 border border-white/20 dark:border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)] space-y-6 transition-shadow duration-300 hover:shadow-[0_16px_48px_rgba(0,0,0,0.1)]">

          <div className="relative z-10">
            <TaskPhotos tareaId={task.id} />
          </div>
        </div>
      </main>
      <ConfirmDialog />
    </>
  );
}
