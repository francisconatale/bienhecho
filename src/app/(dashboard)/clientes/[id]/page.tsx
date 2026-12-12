"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { NavBar } from "@/components/ui/nav-bar";
import { clientsService_getById, clientsService_delete } from "@/features/clientes/actions/clients.actions";
import { ClientDetailPane } from "@/features/clientes/components/client-detail-pane";
import { useConfirm } from "@/hooks/use-confirm";

export default function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [ConfirmDialog, confirm] = useConfirm();

  const { data: client, isLoading } = useQuery({
    queryKey: ["clients", id],
    queryFn: () => clientsService_getById(id),
  });

  const deleteMutation = useMutation({
    mutationFn: (clientId: string) => clientsService_delete(clientId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      router.push("/clientes");
    },
  });

  const handleDelete = async (c: { id?: string }) => {
    if (!c.id) return;
    const ok = await confirm({
      title: "Eliminar cliente",
      description: "¿Seguro que querés eliminar este cliente? Esta acción no se puede deshacer.",
      variant: "danger",
    });
    if (ok) {
      deleteMutation.mutate(c.id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col flex-1 w-full max-w-[900px] mx-auto px-4 md:px-10 pt-8 pb-24 gap-4">
        <div className="h-8 w-32 bg-surface-container-high rounded-xl animate-pulse" />
        <div className="h-64 bg-surface rounded-2xl border border-outline animate-pulse" />
      </div>
    );
  }

  if (!client) {
    return (
      <div className="flex flex-col flex-1 w-full max-w-[900px] mx-auto px-4 md:px-10 pt-8 pb-24 gap-4">
        <Link
          href="/clientes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant hover:text-on-surface w-fit"
        >
          <ChevronLeft className="w-4 h-4" />
          Volver a clientes
        </Link>
        <div className="p-8 rounded-2xl bg-surface border border-outline text-center text-sm text-on-surface-variant">
          No se encontró el cliente.
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 w-full">
      <NavBar
        title={client.nombre}
        subtitle={
          [client.telefono, client.email].filter(Boolean).join(" · ") ||
          (client.created_at
            ? `Cliente desde ${new Date(client.created_at).toLocaleDateString("es-AR", {
                month: "short",
                year: "numeric",
              })}`
            : undefined)
        }
        backLabel="Clientes"
        onBack={() => router.push("/clientes")}
      />

      <div className="flex flex-col flex-1 w-full max-w-[900px] mx-auto px-4 md:px-10 pt-6 pb-24 md:pb-12 gap-6">
        <ClientDetailPane
          client={client}
          onDelete={handleDelete}
          onBack={() => router.push("/clientes")}
          isEditing={isEditing}
          setIsEditing={setIsEditing}
        />

        <ConfirmDialog />
      </div>
    </div>
  );
}
