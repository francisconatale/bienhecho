import { NavBar } from "@/components/ui/nav-bar";

export function TrabajosSkeleton() {
  return (
    <div className="flex flex-col flex-1 w-full">
      <NavBar title="Trabajos" />
      <div className="flex flex-col flex-1 w-full max-w-[1200px] mx-auto px-4 md:px-10 pt-3 md:pt-4 pb-20 md:pb-12 gap-4 md:gap-6">
        <div className="h-12 max-w-md rounded-2xl bg-surface shadow-[0_2px_10px_rgba(0,0,0,0.03)] animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-2xl bg-surface shadow-[0_2px_12px_rgba(0,0,0,0.04)] animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
