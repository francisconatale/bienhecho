import { NavBar } from "@/components/ui/nav-bar";

export default function DashboardLoading() {
  return (
    <>
      <NavBar title="Dashboard" />
      <div className="flex flex-col px-4 md:px-10 xl:px-16 pt-4 md:pt-6 pb-28 md:pb-16 gap-5 md:gap-8 w-full max-w-[1400px] mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-surface border border-outline animate-pulse"
            />
          ))}
        </div>
        <div className="h-36 rounded-2xl bg-surface border border-outline animate-pulse" />
        <div className="h-56 rounded-2xl bg-surface border border-outline animate-pulse" />
      </div>
    </>
  );
}
