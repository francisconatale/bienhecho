import { NavBar } from "@/components/ui/nav-bar";

export function DashboardSkeleton() {
  return (
    <>
      <NavBar title="Dashboard" />
      <div className="flex flex-col px-4 md:px-10 xl:px-16 pt-4 md:pt-6 pb-28 md:pb-16 gap-5 md:gap-8 w-full max-w-[1400px] mx-auto">
        <div className="hidden md:flex gap-3">
          <div className="h-10 w-36 rounded-xl bg-surface border border-outline-variant/15 shadow-card animate-pulse" />
          <div className="h-10 w-36 rounded-xl bg-surface border border-outline-variant/15 shadow-card animate-pulse" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-8 items-start">
          <div className="lg:col-span-7 flex gap-4">
            <div className="flex-1 h-24 bg-surface border border-outline-variant/10 shadow-sm animate-pulse" />
            <div className="flex-1 h-24 bg-surface border border-outline-variant/10 shadow-sm animate-pulse" />
          </div>
          <div className="lg:col-span-7 h-36 rounded-xl bg-surface/80 border border-outline-variant/15 shadow-sm animate-pulse" />
          <div className="lg:col-span-7 h-56 rounded-xl bg-surface/80 border border-outline-variant/15 shadow-sm animate-pulse" />
        </div>
      </div>
    </>
  );
}
