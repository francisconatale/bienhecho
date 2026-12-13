import { NavBar } from "@/components/ui/nav-bar";

export default function ClientesLoading() {
  return (
    <div className="flex-1 min-h-0 flex flex-col w-full">
      <NavBar title="Clientes" />
      <div className="flex flex-col flex-1 w-full max-w-[1200px] mx-auto px-4 md:px-10 pt-3 md:pt-4 pb-20 md:pb-12 gap-4 md:gap-6">
        <div className="h-12 max-w-md rounded-2xl bg-surface border border-outline animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-2xl bg-surface border border-outline animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
