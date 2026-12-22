"use client";

import { Check, Briefcase, Trash2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { apiGet } from "@/lib/api-client";
import type { Job, Task } from "@/types";

interface TareaItemProps {
  task: any; // Type as needed, ideally Task with job and client attached
  onToggle: (taskId: string, current: boolean) => void;
  onDelete: (taskId: string) => void;
  pending?: boolean;
}

export function TareaItem({ task, onToggle, onDelete, pending = false }: TareaItemProps) {
  const queryClient = useQueryClient();

  const handlePrefetch = () => {
    queryClient.setQueryData(["tasks", task.id], (prev: any) => prev ?? task);
    void queryClient.prefetchQuery({
      queryKey: ["tasks", task.id],
      queryFn: ({ signal }) => apiGet<Task | null>(`/api/tareas/${task.id}`, signal),
      staleTime: 60_000,
    });
    if (task.trabajo_id) {
      void queryClient.prefetchQuery({
        queryKey: ["jobs", task.trabajo_id],
        queryFn: ({ signal }) => apiGet<Job | null>(`/api/trabajos/${task.trabajo_id}`, signal),
        staleTime: 60_000,
      });
      void queryClient.prefetchQuery({
        queryKey: ["tasks", task.trabajo_id],
        queryFn: ({ signal }) => apiGet<Task[]>(`/api/trabajos/${task.trabajo_id}/tareas`, signal),
        staleTime: 60_000,
      });
    }
  };

  return (
    <div className="group flex items-center gap-4 px-4 py-3 bg-transparent tap-surface md:hover-surface">
      {/* Top Row: Checkbox & Title */}
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <button
          type="button"
          onClick={() => onToggle(task.id, task.completada)}
          disabled={pending}
          role="checkbox"
          aria-checked={task.completada}
          aria-label={task.completada ? `Marcar "${task.descripcion}" como pendiente` : `Marcar "${task.descripcion}" como completada`}
          className={cn(
            "hit-padding rounded-lg border-2 flex items-center justify-center shrink-0 tap-press w-6 h-6 disabled:opacity-70 focus-ring cursor-pointer",
            task.completada
              ? "bg-success border-success"
              : "border-outline-variant/40 hover:border-primary/50 group-hover:border-primary/40"
          )}
        >
          {pending ? (
            <Loader2 className="w-3.5 h-3.5 text-success animate-spin" />
          ) : task.completada ? (
            <Check className="w-3.5 h-3.5 text-on-success" strokeWidth={3} />
          ) : null}
        </button>

        <Link
          href={`/tareas/${task.id}`}
          onPointerEnter={handlePrefetch}
          onTouchStart={handlePrefetch}
          className="flex-1 min-w-0"
        >
          <p
            className={cn(
              "font-bold transition-[color,text-decoration-color] duration-[180ms] line-clamp-2 text-sm",
              task.completada
                ? "text-on-surface-variant/40 line-through"
                : "text-on-surface"
            )}
          >
            {task.descripcion}
          </p>
          <div className="flex items-center gap-2 text-label text-on-surface-variant/80 mt-0.5">
            <Briefcase className="w-3 h-3 shrink-0" />
            <span className="font-bold truncate">{task.job?.titulo}</span>
            <span className="opacity-40 shrink-0">•</span>
            <span className="truncate">{task.client?.nombre}</span>
          </div>
        </Link>
      </div>

      {/* Metadata & Actions */}
      <div className="flex shrink-0 items-center gap-2">
        {/* Price and Actions */}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          {task.precio !== null && (
            <span className="font-semibold text-on-surface-variant cursor-default select-none hidden sm:inline-block text-xs mr-2 tabular-nums">
              ${task.precio.toLocaleString("es-AR")}
            </span>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              title="Eliminar tarea"
              aria-label={`Eliminar tarea: ${task.descripcion}`}
              className="p-2.5 touch-target flex items-center justify-center rounded-full text-on-surface-variant/65 md:opacity-65 md:group-hover:opacity-100 md:focus-visible:opacity-100 hover:text-error hover:bg-error/10 transition-opacity tap-press focus-ring cursor-pointer"
            >
              <Trash2 className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
