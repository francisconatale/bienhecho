import { NavBar } from "@/components/ui/nav-bar";

export function TrabajoDetailSkeleton() {
  return (
    <div className="relative w-full min-h-screen flex flex-col">
      <NavBar title="Trabajo" backLabel="Trabajos" />
      <div className="flex-1 container-wide px-4 pt-4 pb-28 md:px-8 md:pt-8 md:pb-12 space-y-6">
        <div className="h-24 surface-section animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="h-28 surface-section animate-pulse" />
          <div className="h-28 surface-section animate-pulse" />
        </div>
        <div className="h-64 surface-section animate-pulse" />
      </div>
    </div>
  );
}
