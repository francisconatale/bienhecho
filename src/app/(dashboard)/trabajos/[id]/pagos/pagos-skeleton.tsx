import { NavBar } from "@/components/ui/nav-bar";

export function PagosSkeleton() {
  return (
    <div className="relative w-full min-h-screen bg-transparent">
      <NavBar title="Cuentas a Cobrar" backLabel="Volver" />
      <div className="relative flex-1 px-4 py-4 pb-28 md:px-8 md:py-6 md:pb-12 max-w-4xl mx-auto w-full space-y-6">
        <div className="h-32 surface-section animate-pulse" />
        <div className="h-64 surface-section animate-pulse" />
      </div>
    </div>
  );
}
