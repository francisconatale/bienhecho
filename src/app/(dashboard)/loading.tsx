export default function DashboardGroupLoading() {
  return (
    <div className="flex flex-col flex-1 w-full max-w-[1200px] mx-auto px-4 md:px-10 pt-8 pb-24 gap-4">
      <div className="h-8 w-40 bg-surface-container-high rounded-xl animate-pulse" />
      <div className="h-28 bg-surface rounded-2xl border border-outline animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-36 bg-surface rounded-2xl border border-outline animate-pulse" />
        <div className="h-36 bg-surface rounded-2xl border border-outline animate-pulse" />
      </div>
    </div>
  );
}
