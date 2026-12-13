"use client";

import { useRouter } from "next/navigation";
import { NavBar } from "@/components/ui/nav-bar";

export function CuentaCorrienteSkeleton({ backHref = "/clientes" }: { backHref?: string }) {
  const router = useRouter();

  return (
    <div className="relative w-full min-h-screen bg-background">
      <NavBar
        title="Cuenta Corriente"
        backLabel="Volver"
        onBack={() => router.push(backHref)}
      />
      <div className="relative flex-1 px-4 py-4 pb-28 md:px-8 md:py-6 md:pb-12 max-w-4xl mx-auto w-full space-y-4">
        <div className="h-28 surface-section animate-pulse" />
        <div className="h-12 rounded-xl bg-outline-variant/15 animate-pulse" />
        <div className="h-64 surface-section animate-pulse" />
      </div>
    </div>
  );
}
