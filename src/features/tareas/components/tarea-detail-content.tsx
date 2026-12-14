"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import type { Task } from "@/types";
import { TaskDetailPanel } from "@/app/(dashboard)/trabajos/[id]/components/task-detail-panel";
import { NavBar } from "@/components/ui/nav-bar";
import { Button } from "@/components/ui/button";
import { TareaDetailSkeleton } from "./tarea-detail-skeleton";

interface TareaPageClientProps {
  id: string;
}

export function TareaDetailContent({ id }: TareaPageClientProps) {
  const router = useRouter();
  const { data: task, isLoading } = useQuery({
    queryKey: ["tasks", id],
    queryFn: ({ signal }) => apiGet<Task | null>(`/api/tareas/${id}`, signal),
  });

  if (isLoading) {
    return <TareaDetailSkeleton />;
  }

  if (!task) {
    return (
      <div className="relative w-full min-h-screen bg-background">
        <NavBar title="Tarea" backLabel="Volver" onBack={() => router.push("/tareas")} />
        <div className="flex flex-col items-center justify-center py-20 text-center px-4 space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-on-surface">Tarea no encontrada</h2>
            <p className="text-sm font-medium text-on-surface-variant/60">
              La tarea que buscás no existe o fue eliminada.
            </p>
          </div>
          <Button variant="primary" size="lg" onClick={() => router.push("/tareas")}>
            Volver a Tareas
          </Button>
        </div>
      </div>
    );
  }

  return (
    <TaskDetailPanel
      jobId={task.trabajo_id}
      taskId={task.id}
      onBack={() => router.push("/tareas")}
      backLabel="Volver"
      onDelete={() => router.push("/tareas")}
    />
  );
}
