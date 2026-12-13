import type { Metadata } from "next";
import { Suspense } from "react";
import { ClientList } from "@/features/clientes/components/client-list";
import { ClientesSkeleton } from "@/features/clientes/components/clientes-skeleton";
import { clientsService_getPaginated } from "@/features/clientes/actions/clients.actions";

export const metadata: Metadata = {
  title: "Clientes",
  description: "Gestioná tus clientes y presupuestos",
};

async function ClientesData() {
  const initialData = await clientsService_getPaginated(1, 20, "");
  return <ClientList initialData={initialData} />;
}

export default function ClientesPage() {
  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <Suspense fallback={<ClientesSkeleton />}>
        <ClientesData />
      </Suspense>
    </div>
  );
}
