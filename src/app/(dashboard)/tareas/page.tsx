import type { Metadata } from "next";
import { Suspense } from "react";
import { TareasContent } from "@/features/tareas/components/tareas-content";
import { TareasSkeleton } from "@/features/tareas/components/tareas-skeleton";
import { tasksService_getCounts, tasksService_getResumen } from "@/features/tareas/actions/tasks.actions";

export const metadata: Metadata = {
  title: "Tareas",
  description: "Gestioná y seguí tus tareas operativas",
};

async function TareasData() {
  const [counts, resumen] = await Promise.all([
    tasksService_getCounts(),
    tasksService_getResumen(),
  ]);

  return <TareasContent initialData={{ counts, resumen }} />;
}

export default function TareasPage() {
  return (
    <Suspense fallback={<TareasSkeleton />}>
      <TareasData />
    </Suspense>
  );
}
