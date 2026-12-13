"use client";

import React, { Suspense } from "react";
import { notFound, useRouter } from "next/navigation";
import { useNavigationHistory } from "@/hooks/use-navigation-history";
import { useSuspenseQueries } from "@tanstack/react-query";
import { clientsService_getById } from "@/features/clientes/actions/clients.actions";
import { transaccionesService_getByClientId } from "@/features/finanzas/actions/transacciones.actions";
import { CuentaCorrienteSkeleton } from "@/features/clientes/components/cuenta-corriente-skeleton";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { NavBar } from "@/components/ui/nav-bar";
import { MetricasCuenta } from "./components/metricas-cuenta";
import { TransaccionesList } from "./components/transacciones-list";

function CuentaCorrienteContent({ id }: { id: string }) {
  const router = useRouter();
  const { popHistory } = useNavigationHistory();

  const [{ data: client }] = useSuspenseQueries({
    queries: [
      {
        queryKey: ["clients", id],
        queryFn: () => clientsService_getById(id),
      },
      {
        queryKey: ["transactions", "client", id],
        queryFn: () => transaccionesService_getByClientId(id),
      },
    ],
  });

  if (!client) {
    notFound();
  }

  return (
    <div className="relative w-full min-h-screen animate-fade-in-up bg-transparent">
      <AuroraBackground preset="perfil" />

      <NavBar
        title="Cuenta Corriente"
        subtitle={client.nombre}
        backLabel="Volver"
        onBack={() => router.push(popHistory(`/clientes?clienteId=${id}`))}
      />

      <div className="relative z-10 flex-1 px-4 py-4 pb-28 md:px-8 lg:px-10 xl:px-16 md:py-6 md:pb-12 max-w-[1400px] mx-auto w-full space-y-6">
        <div className="space-y-6 relative">
          <MetricasCuenta clienteId={client.id} />

          <div className="grid grid-cols-1 gap-6">
            <TransaccionesList clienteId={client.id} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CuentaCorrientePageClient({ id }: { id: string }) {
  return (
    <Suspense fallback={<CuentaCorrienteSkeleton backHref={`/clientes?clienteId=${id}`} />}>
      <CuentaCorrienteContent id={id} />
    </Suspense>
  );
}
