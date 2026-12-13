"use client";

import React, { Suspense } from "react";
import { notFound, useRouter } from "next/navigation";
import { useNavigationHistory } from "@/hooks/use-navigation-history";
import { useSuspenseQueries } from "@tanstack/react-query";
import { clientsService_getById } from "@/features/clientes/actions/clients.actions";
import { transaccionesService_getByClientId } from "@/features/finanzas/actions/transacciones.actions";
import { CuentaCorrienteSkeleton } from "@/features/clientes/components/cuenta-corriente-skeleton";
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
    <div className="relative w-full min-h-screen bg-background">
      <NavBar
        title="Cuenta Corriente"
        subtitle={client.nombre}
        backLabel="Volver"
        onBack={() => router.push(popHistory(`/clientes/${id}`))}
      />

      <div className="relative flex-1 px-4 py-4 pb-28 md:px-8 md:py-6 md:pb-12 max-w-4xl mx-auto w-full space-y-4">
        <MetricasCuenta clienteId={client.id} />
        <TransaccionesList clienteId={client.id} />
      </div>
    </div>
  );
}

export function CuentaCorrientePageClient({ id }: { id: string }) {
  return (
    <Suspense fallback={<CuentaCorrienteSkeleton backHref={`/clientes/${id}`} />}>
      <CuentaCorrienteContent id={id} />
    </Suspense>
  );
}
