import { NavBar } from "@/components/ui/nav-bar";

export function TrabajosSkeleton() {
  return (
    <div className="flex flex-col flex-1 w-full">
      <NavBar title="Trabajos" />
      <div className="flex flex-col flex-1 container-page px-4 md:px-10 pt-3 md:pt-4 pb-20 md:pb-12 gap-4 md:gap-6">
        <div className="h-12 max-w-md rounded-2xl border border-outline/30 bg-surface/50" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-36 p-4 rounded-2xl border border-outline/30 bg-surface/50 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="h-4 w-3/5 rounded-md bg-surface-container-high" />
                  <div className="h-5 w-20 rounded-full bg-surface-container-high" />
                </div>
                <div className="h-3 w-2/5 rounded-md bg-surface-container" />
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-outline/20">
                <div className="h-3 w-20 rounded-md bg-surface-container" />
                <div className="h-4 w-14 rounded-md bg-surface-container-high" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
