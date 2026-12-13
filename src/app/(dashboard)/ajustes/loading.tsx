import { NavBar } from "@/components/ui/nav-bar";
import { AuroraBackground } from "@/components/ui/aurora-background";

export default function AjustesLoading() {
  return (
    <div className="relative w-full min-h-screen">
      <AuroraBackground preset="ajustes" />
      <NavBar title="Ajustes" subtitle="Configurá tu cuenta y preferencias" />
      <div className="relative flex-1 px-5 md:px-8 lg:px-12 py-4 md:py-6 pb-32 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl mx-auto items-start">
          <div className="lg:col-span-8 flex flex-col space-y-6">
            <div className="h-52 rounded-2xl bg-surface/60 border border-outline-variant/15 animate-pulse" />
            <div className="h-44 rounded-2xl bg-surface/60 border border-outline-variant/15 animate-pulse" />
          </div>
          <div className="lg:col-span-4 flex flex-col space-y-6">
            <div className="h-36 rounded-2xl bg-surface/60 border border-outline-variant/15 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
