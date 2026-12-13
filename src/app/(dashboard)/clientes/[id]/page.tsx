"use client";

import React, { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { useSuspenseQueries, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, MoreVertical, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { MenuTrigger, Button as AriaButton, Popover, Menu, MenuItem, Separator } from "react-aria-components";
import { NavBar } from "@/components/ui/nav-bar";
import { clientsService_getById, clientsService_delete } from "@/features/clientes/actions/clients.actions";
import { ClientDetailPane } from "@/features/clientes/components/client-detail-pane";
import { ClientDetailSkeleton } from "@/features/clientes/components/client-detail-skeleton";
import { fetchClientDetailData } from "@/features/clientes/queries/client-detail.query";
import { useConfirm } from "@/hooks/use-confirm";

function ClientDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [ConfirmDialog, confirm] = useConfirm();

  const [{ data: client }] = useSuspenseQueries({
    queries: [
      {
        queryKey: ["clients", id],
        queryFn: () => clientsService_getById(id),
      },
      {
        queryKey: ["client-data", id],
        queryFn: () => fetchClientDetailData(id),
      },
    ],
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
        rightContent={
          <MenuTrigger>
            <AriaButton
              aria-label="Más opciones del cliente"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 rounded-xl text-[var(--primary,var(--color-primary))] hover:bg-on-surface/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <MoreVertical className="w-5 h-5" />
            </AriaButton>
            <Popover
              placement="bottom end"
              className="min-w-[170px] rounded-2xl bg-surface border border-outline/60 shadow-lg p-1.5 z-50 outline-none"
            >
              <Menu className="outline-none flex flex-col gap-0.5">
                <MenuItem
                  onAction={() => setIsEditing(true)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-high focus:bg-surface-container-high outline-none cursor-pointer"
                >
                  <Pencil className="w-4 h-4 text-on-surface-variant" />
                  <span>Editar</span>
                </MenuItem>
                <Separator className="h-px bg-outline/50 my-1" />
                <MenuItem
                  onAction={() => handleDelete(client)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-error hover:bg-error-container focus:bg-error-container outline-none cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Eliminar</span>
                </MenuItem>
              </Menu>
            </Popover>
          </MenuTrigger>
        }
      />

      <div className="flex flex-col flex-1 w-full max-w-[900px] mx-auto px-4 md:px-10 pt-4 pb-20 md:pt-6 md:pb-12 gap-4">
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

export default function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);

  return (
    <Suspense fallback={<ClientDetailSkeleton />}>
      <ClientDetailContent id={id} />
    </Suspense>
  );
}
