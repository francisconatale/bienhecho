import { NavBar } from "@/components/ui/nav-bar";

export function TareasListSkeleton({ showFilters = true }: { showFilters?: boolean }) {
  return (
    <div className="space-y-6">
      {showFilters && (
        <div className="flex gap-2">
          <div className="h-10 w-32 rounded-2xl border border-outline/30 bg-surface/50" />
          <div className="h-10 w-36 rounded-2xl border border-outline/30 bg-surface/50" />
        </div>
      )}
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-20 px-4 py-3 rounded-2xl border border-outline/30 bg-surface/50 flex items-center gap-4"
          >
            <div className="w-5 h-5 rounded-md bg-surface-container-high shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/5 rounded-md bg-surface-container-high" />
              <div className="h-3 w-1/4 rounded-md bg-surface-container" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TareasSkeleton() {
  return (
    <>
      <NavBar
        title="Tareas"
        subtitle="Gestión y seguimiento de tareas operativas."
      />
      <div className="flex-1 container-wide px-4 md:px-10 xl:px-16 py-4 md:py-6 pb-24 md:pb-10">
        <TareasListSkeleton showFilters />
      </div>
    </>
  );
}
