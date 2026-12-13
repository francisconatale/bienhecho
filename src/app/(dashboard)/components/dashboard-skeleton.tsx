import { NavBar } from "@/components/ui/nav-bar";

export function DashboardSkeleton() {
  return (
    <>
      <NavBar title="Dashboard" />
      <div className="flex flex-col px-4 md:px-10 xl:px-16 pt-4 md:pt-6 pb-28 md:pb-16 gap-5 md:gap-8 w-full max-w-[1400px] mx-auto">
        <div className="hidden md:flex gap-3">
          <div className="h-10 w-36 rounded-xl bg-surface border border-outline animate-pulse" />
          <div className="h-10 w-36 rounded-xl bg-surface border border-outline animate-pulse" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-8 items-start">
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-2xl bg-surface border border-outline animate-pulse"
              />
            ))}
          </div>
          <div className="lg:col-span-7 h-36 rounded-2xl bg-surface border border-outline animate-pulse" />
          <div className="lg:col-span-7 h-56 rounded-2xl bg-surface border border-outline animate-pulse" />
        </div>
      </div>
    </>
  );
}
