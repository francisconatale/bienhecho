import { NavBar } from "@/components/ui/nav-bar";

export function ClientesSkeleton() {
  return (
    <div className="flex flex-col flex-1 w-full">
      <NavBar title="Clientes" />
      <div className="flex flex-col flex-1 w-full max-w-[1200px] mx-auto px-4 md:px-10 pt-3 md:pt-4 pb-20 md:pb-12 gap-4 md:gap-6">
        <div className="h-12 max-w-md rounded-2xl bg-surface shadow-[0_2px_10px_rgba(0,0,0,0.03)] animate-pulse" />
        {/* Mobile: ios-list | Desktop: 2-3 col grid */}
        <div className="ios-list md:bg-transparent md:rounded-none md:divide-y-0 md:shadow-none md:overflow-visible md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-4 py-3.5 md:flex-col md:items-stretch md:justify-between md:gap-4 md:p-5 md:rounded-2xl md:bg-surface md:shadow-[0_2px_12px_rgba(0,0,0,0.04)]"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-outline-variant/15 animate-pulse shrink-0" />
                <div className="flex-1 space-y-2 min-w-0">
                  <div className="h-4 w-32 bg-outline-variant/15 rounded animate-pulse" />
                  <div className="h-3 w-44 bg-outline-variant/10 rounded animate-pulse" />
                </div>
              </div>
              <div className="hidden md:block pt-3.5 border-t border-outline/60 space-y-2">
                <div className="h-3 w-28 bg-outline-variant/10 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
