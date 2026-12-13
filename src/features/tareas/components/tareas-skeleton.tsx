import { NavBar } from "@/components/ui/nav-bar";

export function TareasSkeleton() {
  return (
    <>
      <NavBar
        title="Tareas"
        subtitle="Gestión y seguimiento de tareas operativas."
      />
      <div className="flex-1 w-full max-w-[1400px] mx-auto px-4 md:px-10 xl:px-16 py-4 md:py-6 pb-24 md:pb-10 space-y-6">
        <div className="flex gap-2">
          <div className="h-10 w-32 rounded-2xl bg-surface border border-outline-variant/30 animate-pulse" />
          <div className="h-10 w-36 rounded-2xl bg-surface border border-outline-variant/30 animate-pulse" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-2xl bg-surface border border-outline-variant/10 shadow-sm animate-pulse"
            />
          ))}
        </div>
      </div>
    </>
  );
}
