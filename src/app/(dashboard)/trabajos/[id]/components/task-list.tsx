"use client";

import { useState } from "react";
import { Plus, ChevronDown, CheckCheck } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  tasksService_create,
  tasksService_markAllCompletedByJobId,
} from "@/features/tareas/actions/tasks.actions";
import { apiGet } from "@/lib/api-client";
import { TaskItem } from "./task-item";
import { TaskForm } from "./task-form";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { Task } from "@/types";

interface TaskListProps {
  jobId: string;
  isJobPaid?: boolean;
  onSelectTask?: (taskId: string) => void;
}

export function TaskList({ jobId, isJobPaid, onSelectTask }: TaskListProps) {
  const queryClient = useQueryClient();
  const { data: jobTasksUnsorted = [], isLoading } = useQuery({ 
    queryKey: ["tasks", jobId], 
    queryFn: ({ signal }) => apiGet<Task[]>(`/api/trabajos/${jobId}/tareas`, signal) 
  });
  const createTaskMutation = useMutation({
    mutationFn: tasksService_create,
    onSuccess: (newTask) => {
      queryClient.setQueryData(["tasks", jobId], (old: Task[] | undefined) => {
        if (!old) return [newTask];
        return [...old, newTask];
      });
      queryClient.invalidateQueries({ queryKey: ["tasks", jobId] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] }); // For global tasks list
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });
  const markAllCompletedMutation = useMutation({
    mutationFn: () => tasksService_markAllCompletedByJobId(jobId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["tasks", jobId] });
      const previousTasks = queryClient.getQueryData<Task[]>(["tasks", jobId]);
      queryClient.setQueryData(["tasks", jobId], (old: Task[] | undefined) => {
        if (!old) return old;
        return old.map((t) => (t.completada ? t : { ...t, completada: true }));
      });
      return { previousTasks };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(["tasks", jobId], context.previousTasks);
      }
    },
    onSuccess: (updatedTasks) => {
      if (updatedTasks.length > 0) {
        const updatedMap = new Map(updatedTasks.map((t) => [t.id, t]));
        queryClient.setQueryData(["tasks", jobId], (old: Task[] | undefined) => {
          if (!old) return old;
          return old.map((t) => updatedMap.get(t.id) ?? t);
        });
      }
      queryClient.invalidateQueries({ queryKey: ["tasks", jobId] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });
  const [isAdding, setIsAdding] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const jobTasks = [...jobTasksUnsorted].sort((a, b) => a.orden - b.orden);
  const hasPendingTasks = jobTasks.some((t) => !t.completada);

  const initialCount = 5;
  const visibleTasks = showAll ? jobTasks : jobTasks.slice(0, initialCount);
  const hasMore = !showAll && jobTasks.length > initialCount;

  const handleAdd = async (data: { descripcion: string; cantidad?: number; precio_unitario?: number; precio: number | null; fecha_vencimiento?: string }) => {
    try {
      await createTaskMutation.mutateAsync({
        trabajo_id: jobId,
        descripcion: data.descripcion,
        cantidad: data.cantidad,
        precio_unitario: data.precio_unitario,
        precio: data.precio,
        completada: false,
        orden: jobTasks.length,
        fecha_vencimiento: data.fecha_vencimiento,
      });
    } catch (error) {
      throw error;
    }
  };

  const columns: Column<Task>[] = [
    { label: "Descripción" },
    { label: "Precio", headerClassName: "w-32 text-right" },
    { label: "", headerClassName: "w-10" },
  ];

  if (isLoading) {
    return (
      <div className="mt-8 bg-surface/60 backdrop-blur-xl rounded-xl border border-outline-variant/15 shadow-sm p-4 animate-in fade-in">
        <div className="flex items-center justify-between pb-4 border-b border-outline-variant/10">
          <div className="w-32 h-4 bg-outline-variant/10 rounded animate-pulse" />
          {!isJobPaid && <div className="w-24 h-8 bg-outline-variant/10 rounded-full animate-pulse" />}
        </div>
        <div className="divide-y divide-outline-variant/10">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 py-4">
              <div className="w-6 h-6 rounded border-2 border-outline-variant/10 animate-pulse shrink-0" />
              <div className="flex-1 h-4 bg-outline-variant/10 rounded animate-pulse" />
              <div className="w-16 h-4 bg-outline-variant/10 rounded animate-pulse shrink-0 ml-auto" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 relative z-10">
      <DataTable
        columns={columns}
        items={visibleTasks}
        keyExtractor={(t) => t.id}
        title="Tareas del Trabajo"
        emptyMessage="Aún no hay tareas definidas"
        actions={
          hasPendingTasks || !isJobPaid ? (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {hasPendingTasks && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => markAllCompletedMutation.mutate()}
                  isLoading={markAllCompletedMutation.isPending}
                  className="rounded-full shrink-0"
                >
                  {!markAllCompletedMutation.isPending && (
                    <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  Marcar todo como completado
                </Button>
              )}
              {!isJobPaid && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsAdding(true)}
                  className="rounded-full shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Agregar
                </Button>
              )}
            </div>
          ) : undefined
        }
        renderRow={(task) => (
          <TaskItem task={task} jobId={jobId} isJobPaid={isJobPaid} onSelect={onSelectTask} />
        )}
        footerRow={hasMore ? (
          <div className="pt-3 pb-3 flex justify-center border-t border-outline-variant/10 bg-surface/30">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAll(true)}
              className="group rounded-full text-on-surface-variant md:hover:text-primary"
            >
              <span>Mostrar {jobTasks.length - initialCount} tareas más</span>
              <ChevronDown size={14} strokeWidth={2.5} className="group-hover:translate-y-0.5 transition-transform" />
            </Button>
          </div>
        ) : undefined}
      />

      <Modal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        title="Nueva tarea"
      >
        <TaskForm onSave={handleAdd} onCancel={() => setIsAdding(false)} isSaving={createTaskMutation.isPending} />
      </Modal>
    </div>
  );
}
