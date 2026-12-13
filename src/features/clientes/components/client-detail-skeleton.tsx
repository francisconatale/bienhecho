"use client";

import { useRouter } from "next/navigation";
import { NavBar } from "@/components/ui/nav-bar";

export function ClientDetailSkeleton() {
  const router = useRouter();

  return (
    <div className="flex flex-col flex-1 w-full">
      <NavBar
        title="Cliente"
        backLabel="Clientes"
        onBack={() => router.push("/clientes")}
      />

      <div className="flex flex-col flex-1 w-full max-w-[900px] mx-auto px-4 md:px-10 pt-4 pb-20 md:pt-6 md:pb-12 gap-4">
        <div className="h-24 rounded-xl bg-surface/60 border border-outline-variant/15 animate-pulse" />
        <div className="p-6 border border-outline-variant/20 rounded-xl bg-surface/50 space-y-4">
          <div className="h-5 w-36 bg-outline-variant/15 rounded animate-pulse" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-outline-variant/10 animate-pulse shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="w-3/4 h-4 bg-outline-variant/10 rounded animate-pulse" />
                <div className="w-1/2 h-3 bg-outline-variant/10 rounded animate-pulse" />
              </div>
              <div className="w-20 h-6 bg-outline-variant/10 rounded-lg animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
