import { NavBar } from "@/components/ui/nav-bar";

export default function NuevoTrabajoLoading() {
  return (
    <div className="flex flex-col flex-1 w-full">
      <NavBar title="Nuevo Trabajo" backLabel="Trabajos" />
      <div className="flex-1 px-4 py-4 pb-28 md:px-8 md:py-6 md:pb-12 max-w-xl md:max-w-2xl mx-auto w-full space-y-6">
        <div className="h-10 w-48 rounded-2xl bg-surface border border-outline-variant/10 animate-pulse" />
        <div className="h-64 surface-section animate-pulse" />
      </div>
    </div>
  );
}
