import { NavBar } from "@/components/ui/nav-bar";

export function ClientesSkeleton() {
  return (
    <div className="flex flex-col flex-1 w-full">
      <NavBar title="Clientes" />
      <div className="flex flex-col flex-1 container-page px-4 md:px-10 pt-3 md:pt-5 pb-20 md:pb-12 gap-4 md:gap-5 animate-pulse">
        <div className="h-12 w-full md:max-w-md rounded-2xl border border-outline/30 bg-surface/50" />
        {/* Mobile: ios-list | Desktop: ledger rows */}
        <div className="md:surface-section md:overflow-hidden">
          <div
            aria-hidden="true"
            className="hidden md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_24px] md:items-center md:gap-4 md:px-5 md:py-2.5 md:border-b md:border-outline-variant/20 md:bg-surface-variant/20"
          >
            <div className="h-3 w-14 rounded bg-surface-container-high" />
            <div className="h-3 w-16 rounded bg-surface-container-high" />
            <div className="h-3 w-12 rounded bg-surface-container-high" />
            <div className="h-3 w-16 rounded bg-surface-container-high" />
            <span />
          </div>
          <div className="ios-list md:bg-transparent md:rounded-none md:shadow-none md:divide-y md:divide-outline-variant/10">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-3.5 md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_24px] md:items-center md:gap-4 md:px-5 md:py-3.5"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-xl bg-surface-container-high shrink-0" />
                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="h-4 w-32 bg-surface-container-high rounded-md" />
                    <div className="h-3 w-44 bg-surface-container rounded-md md:hidden" />
                  </div>
                </div>
                <div className="hidden md:block h-3.5 w-24 bg-surface-container rounded-md" />
                <div className="hidden md:block h-3.5 w-36 bg-surface-container rounded-md" />
                <div className="hidden md:block h-3.5 w-28 bg-surface-container rounded-md" />
                <div className="hidden md:block w-4 h-4 bg-surface-container rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
