import type { Metadata } from "next";
import { Suspense } from "react";
import { ClientList } from "@/features/clientes/components/client-list";
import { clientsService_getPaginated } from "@/features/clientes/actions/clients.actions";

export const metadata: Metadata = {
  title: "Clientes",
  description: "Gestioná tus clientes y presupuestos",
};

export default async function ClientesPage() {
  const initialData = await clientsService_getPaginated(1, 20, "");

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <Suspense fallback={null}>
        <ClientList initialData={initialData} />
      </Suspense>
    </div>
  );
}
