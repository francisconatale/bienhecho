"use client";

import React, { useState } from "react";
import { ChevronLeft, Pencil, Check, Loader2, Trash2 } from "lucide-react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { tasksService_update, tasksService_delete } from "@/features/tareas/actions/tasks.actions";
import { apiGet } from "@/lib/api-client";
import type { Job, Task } from "@/types";
import { cn } from "@/lib/utils";
import { MobileHeaderActions } from "@/components/ui/mobile-header-actions";
import { NavBar } from "@/components/ui/nav-bar";
import { SummaryCard } from "@/components/ui/summary-card";
import { Modal } from "@/components/ui/modal";
import { TaskForm } from "./task-form";
import { TaskPhotos } from "./task-photos";
import { useConfirm } from "@/hooks/use-confirm";
import { TareaDetailSkeleton } from "@/features/tareas/components/tarea-detail-skeleton";

interface TaskDetailPanelProps {
  jobId: string;
  taskId: string;
  onBack: () => void;
  backLabel?: string;
  onDelete?: () => void;
  skeleton?: React.ReactNode;
  embedded?: boolean;
}

export function TaskDetailPanel({
  jobId,
  taskId,
  onBack,
  backLabel,
  onDelete,
  skeleton,
  embedded = false,
}: TaskDetailPanelProps) {
  const { data: job, isLoading: isJobsLoading } = useQuery({
    queryKey: ["jobs", jobId],
    queryFn: ({ signal }) => apiGet<Job | null>(`/api/trabajos/${jobId}`, signal),
  });
  const { data: tasks = [], isLoading: isTasksLoading } = useQuery({
    queryKey: ["tasks", jobId],
    queryFn: ({ signal }) => apiGet<Task[]>(`/api/trabajos/${jobId}/tareas`, signal),
  });
  const isLoading = isJobsLoading || isTasksLoading;

  const queryClient = useQueryClient();
  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<any> }) => tasksService_update(id, data),
    onSuccess: (updatedTask) => {
      queryClient.setQueryData(["tasks", jobId], (old: any[] | undefined) => {
        if (!old) return old;
        return old.map((t) => (t.id === updatedTask.id ? updatedTask : t));
      });
      queryClient.setQueryData(["tasks"], (old: any[] | undefined) => {
        if (!old) return old;
        return old.map((t) => (t.id === updatedTask.id ? updatedTask : t));
      });
      queryClient.setQueryData(["tasks", updatedTask.id], updatedTask);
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
  const [isEditing, setIsEditing] = useState(false);

  const task = tasks.find((t) => t.id === taskId);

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

  const handleSave = async (data: {
    descripcion: string;
    cantidad?: number;
    precio_unitario?: number;
    precio: number | null;
    fecha_vencimiento?: string;
  }) => {
    if (!task) return;
    await updateTaskMutation.mutateAsync({ id: task.id, data });
    setIsEditing(false);
  };

  const isTogglingComplete =
    updateTaskMutation.isPending && updateTaskMutation.variables?.data?.completada !== undefined;

  if (isLoading) return <>{skeleton ?? <TareaDetailSkeleton />}</>;
  if (!job || !task) return null;

  const unitBreakdown =
    task.cantidad && task.precio_unitario
      ? `${task.cantidad} x $${task.precio_unitario.toLocaleString("es-AR", { minimumFractionDigits: 2 })}`
      : undefined;

  const content = (
    <div
      className={
        embedded
          ? "relative flex-1 w-full space-y-4 pb-12"
          : "relative flex-1 px-4 py-4 pb-28 md:px-8 md:py-6 md:pb-12 max-w-4xl mx-auto w-full space-y-4"
      }
    >
      {embedded && (
        <div className="hidden md:flex items-center mb-2">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1 text-sm font-medium text-on-surface-variant/60 hover:text-primary transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Volver a {backLabel ?? job.titulo}
          </button>
        </div>
      )}

      <div className="group flex items-start justify-between gap-4">
        <h1 className="text-display text-on-surface cursor-default select-none flex-1">
          {task.descripcion}
        </h1>
        <div className="hidden md:flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="p-2 rounded-xl bg-on-surface/5 text-on-surface-variant/60 hover:text-primary hover:bg-primary/10 tap-press focus-ring cursor-pointer"
            title="Editar tarea"
            aria-label="Editar tarea"
          >
            <Pencil className="w-4 h-4" />
          </button>
          {onDelete && (
            <button
              type="button"
              onClick={handleDelete}
              className="p-2 rounded-xl bg-on-surface/5 text-on-surface-variant/60 hover:text-error hover:bg-error/10 tap-press focus-ring cursor-pointer"
              title="Eliminar tarea"
              aria-label="Eliminar tarea"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <SummaryCard
        label={task.precio !== null ? "Total de la tarea" : "Costo de la tarea"}
        value={
          task.precio !== null
            ? `$${task.precio.toLocaleString("es-AR", { minimumFractionDigits: 2 })}`
            : "Sin costo"
        }
        hint={unitBreakdown}
        action={
          <button
            type="button"
            onClick={() =>
              !isTogglingComplete &&
              updateTaskMutation.mutateAsync({
                id: task.id,
                data: { completada: !task.completada },
              })
            }
            disabled={isTogglingComplete}
            aria-pressed={task.completada}
            className={cn(
              "inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm font-bold tap-press focus-ring cursor-pointer select-none transition-colors",
              task.completada
                ? "bg-primary/10 border-primary/25 text-primary hover:bg-primary/15"
                : "bg-surface-variant/40 border-outline-variant/30 text-on-surface hover:border-primary/40",
              isTogglingComplete && "opacity-70 cursor-wait"
            )}
          >
            <span
              className={cn(
                "w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors",
                task.completada
                  ? "bg-primary border-primary text-on-primary"
                  : "border-outline-variant/50 bg-surface"
              )}
            >
              {isTogglingComplete ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={3} />
              ) : task.completada ? (
                <Check className="w-3.5 h-3.5" strokeWidth={3.5} />
              ) : null}
            </span>
            <span>{task.completada ? "Completada" : "En progreso"}</span>
          </button>
        }
      />

      <div className="surface-section p-4 md:p-5">
        <TaskPhotos tareaId={task.id} />
      </div>
    </div>
  );

  return (
    <>
      {embedded ? (
        content
      ) : (
        <div className="relative w-full min-h-screen bg-background">
          <NavBar
            title="Tarea"
            subtitle={job.titulo}
            backLabel={backLabel ?? "Volver"}
            onBack={onBack}
            rightContent={
              <MobileHeaderActions
                isEditing={false}
                hasChanges={false}
                onEditStart={() => setIsEditing(true)}
                onCancel={() => setIsEditing(false)}
                onSave={() => {}}
                onDelete={onDelete ? handleDelete : undefined}
              />
            }
          />
          {content}
        </div>
      )}

      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Editar tarea"
      >
        <TaskForm
          initialData={{
            descripcion: task.descripcion,
            cantidad: task.cantidad,
            precio_unitario: task.precio_unitario,
            precio: task.precio,
            fecha_vencimiento: task.fecha_vencimiento,
          }}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
          isSaving={updateTaskMutation.isPending}
        />
      </Modal>

      <ConfirmDialog />
    </>
  );
}
