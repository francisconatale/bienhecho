import { NavBar } from "@/components/ui/nav-bar";

export function DashboardSkeleton() {
  return (
    <>
      <NavBar title="Dashboard" />
      <div className="flex flex-col px-4 md:px-10 pt-4 md:pt-5 pb-28 md:pb-12 gap-5 md:gap-8 container-page">
        <div className="hidden md:flex gap-3">
          <div className="h-12 w-44 rounded-xl bg-surface border border-outline-variant/15 shadow-control animate-pulse" />
          <div className="h-12 w-40 rounded-xl bg-surface border border-outline-variant/15 shadow-control animate-pulse" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-8 items-start">
          <div className="lg:col-span-8 flex flex-col gap-5 md:gap-8">
            <div className="grid grid-cols-2 gap-4">
              <div className="h-24 rounded-2xl bg-surface border border-outline-variant/10 shadow-control animate-pulse" />
              <div className="h-24 rounded-2xl bg-surface border border-outline-variant/10 shadow-control animate-pulse" />
            </div>
            <div className="h-56 surface-section animate-pulse" />
          </div>
          <div className="hidden lg:block lg:col-span-4 h-36 surface-section animate-pulse" />
        </div>
      </div>
    </>
  );
}
