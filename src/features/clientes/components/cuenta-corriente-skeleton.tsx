"use client";

import { useRouter } from "next/navigation";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { NavBar } from "@/components/ui/nav-bar";

export function CuentaCorrienteSkeleton({ backHref = "/clientes" }: { backHref?: string }) {
  const router = useRouter();

  return (
    <div className="relative w-full min-h-screen bg-transparent">
      <AuroraBackground preset="perfil" />
      <NavBar
        title="Cuenta Corriente"
        backLabel="Volver"
        onBack={() => router.push(backHref)}
      />
      <div className="relative z-10 flex-1 px-4 py-4 pb-28 md:px-8 lg:px-10 xl:px-16 md:py-6 md:pb-12 max-w-[1400px] mx-auto w-full space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 rounded-xl bg-surface/60 border border-outline-variant/20 animate-pulse"
            />
          ))}
        </div>
        <div className="h-64 rounded-xl bg-surface/60 border border-outline-variant/20 animate-pulse" />
      </div>
    </div>
  );
}
