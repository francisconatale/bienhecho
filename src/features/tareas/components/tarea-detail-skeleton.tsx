import { NavBar } from "@/components/ui/nav-bar";

export function TareaDetailSkeleton() {
  return (
    <div className="relative w-full min-h-screen bg-transparent">
      <NavBar title="Tarea" backLabel="Tareas" />
      <div className="container-wide px-4 py-4 pb-28 md:px-8 md:py-6 md:pb-12 space-y-6">
        <div className="h-28 surface-section animate-pulse" />
        <div className="h-48 surface-section animate-pulse" />
      </div>
    </div>
  );
}
