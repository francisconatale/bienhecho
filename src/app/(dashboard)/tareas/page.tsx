import type { Metadata } from "next";
import { TareasContent } from "@/features/tareas/components/tareas-content";
import { tasksService_getCounts, tasksService_getResumen } from "@/features/tareas/actions/tasks.actions";

export const metadata: Metadata = {
  title: "Tareas",
  description: "Gestioná y seguí tus tareas operativas",
};

export default async function TareasPage() {
  const [counts, resumen] = await Promise.all([
    tasksService_getCounts(),
    tasksService_getResumen(),
  ]);

  return <TareasContent initialData={{ counts, resumen }} />;
}
