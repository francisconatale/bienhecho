"use client";

import { useCallback } from "react";
import { GridList, GridListItem } from "react-aria-components";
import { Search, Plus, Users, Phone, Mail, MapPin, ChevronRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { NavBar } from "@/components/ui/nav-bar";
import { ClientForm } from "./client-form";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useClients } from "../hooks/use-clients";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";
import { transaccionesService_getByClientId } from "@/features/finanzas/actions/transacciones.actions";
import { fetchClientDetailData } from "@/features/clientes/queries/client-detail.query";
import { Client } from "@/types";

export function ClientList({ initialData }: { initialData?: { data: Client[]; total: number } }) {
  const {
    search,
    setSearch,
    handleSelectedIdChange,
    showCreationForm,
    setShowCreationForm,
    isEditing,
    setIsEditing,
    filtered,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    selected,
    handleDelete,
    handleToggleCreation,
    handleCreationSuccess,
    isLoading,
    ConfirmDialog,
  } = useClients(initialData);

  const queryClient = useQueryClient();

  const prefetchClientExtras = useCallback(
    (clientId: string) => {
      void queryClient.prefetchQuery({
        queryKey: ["client-data", clientId],
        queryFn: () => fetchClientDetailData(clientId),
      });
      void queryClient.prefetchQuery({
        queryKey: ["transactions", "client", clientId],
        queryFn: () => transaccionesService_getByClientId(clientId),
      });
    },
    [queryClient]
  );

  const loadMoreRef = useInfiniteScroll({
    hasNextPage: !!hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  });

  const handleCloseDetail = () => {
    handleSelectedIdChange(null);
    setIsEditing(false);
  };

  if (isLoading && filtered.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col flex-1 w-full">
      <NavBar
        title="Clientes"
        subtitle={`${filtered.length} ${filtered.length === 1 ? "cliente" : "clientes"} registrados`}
        actionLabel="+"
        onAction={handleToggleCreation}
      />

      <div className="flex flex-col flex-1 w-full max-w-[1200px] mx-auto px-4 md:px-10 pt-3 md:pt-4 pb-20 md:pb-12 gap-4 md:gap-6">

      {/* Search bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre, teléfono o email..."
          className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-2xl bg-surface text-base text-on-surface placeholder:text-on-surface-variant shadow-[0_2px_10px_rgba(0,0,0,0.03)] focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
        />
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-16 px-6 text-center rounded-2xl border border-dashed border-outline bg-surface-container/50">
          <Users className="w-12 h-12 text-on-surface-variant/30 mb-4" strokeWidth={1.5} />
          <h3 className="text-base font-semibold text-on-surface mb-1">
            {search ? "No se encontraron clientes" : "Todavía no tenés clientes"}
          </h3>
          <p className="text-sm text-on-surface-variant max-w-xs mb-5">
            {search
              ? "Probá con otro término de búsqueda."
              : "Agregá tu primer cliente para empezar a gestionar sus trabajos y presupuestos."}
          </p>
          {!search && (
            <button
              type="button"
              onClick={handleToggleCreation}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface border border-outline text-sm font-medium text-on-surface hover:bg-surface-variant transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Crear cliente</span>
            </button>
          )}
        </div>
      ) : (
        <>
          <GridList
            aria-label="Lista de clientes"
            layout="grid"
            items={filtered as Client[]}
            className="ios-list md:bg-transparent md:rounded-none md:divide-y-0 md:shadow-none md:overflow-visible md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4 outline-none"
          >
            {(client) => (
              <GridListItem
                id={client.id}
                textValue={client.nombre}
                href={`/clientes/${client.id}`}
                className="group relative ios-list-item md:flex-col md:items-stretch md:justify-between md:gap-4 md:p-5 md:rounded-2xl md:bg-surface md:shadow-[0_2px_12px_rgba(0,0,0,0.04)] md:dark:shadow-[0_2px_12px_rgba(0,0,0,0.25)] md:hover:shadow-[0_6px_20px_rgba(0,0,0,0.07)] md:active:bg-surface"
              >
                <div
                  className="flex items-center justify-between gap-3 min-w-0 flex-1 md:items-start"
                  onPointerEnter={() => prefetchClientExtras(client.id)}
                  onTouchStart={() => prefetchClientExtras(client.id)}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-primary-container text-on-primary-container font-semibold text-sm flex items-center justify-center shrink-0">
                      {client.nombre.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold text-on-surface truncate group-hover:text-primary transition-colors">
                        {client.nombre}
                      </h3>
                      <p className="text-xs text-on-surface-variant truncate mt-0.5 md:hidden">
                        {client.telefono || client.email || client.direccion || "Sin datos de contacto"}
                      </p>
                      {client.direccion && (
                        <p className="hidden md:flex text-xs text-on-surface-variant truncate items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 shrink-0 text-on-surface-variant/70" />
                          <span className="truncate">{client.direccion}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-on-surface-variant/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 md:mt-1" />
                </div>

                <div className="hidden md:flex flex-col gap-1.5 pt-3.5 border-t border-outline/60 text-xs text-on-surface-variant">
                  {client.telefono && (
                    <div className="flex items-center gap-2 truncate">
                      <Phone className="w-3.5 h-3.5 text-on-surface-variant/70 shrink-0" />
                      <span className="truncate">{client.telefono}</span>
                    </div>
                  )}
                  {client.email && (
                    <div className="flex items-center gap-2 truncate">
                      <Mail className="w-3.5 h-3.5 text-on-surface-variant/70 shrink-0" />
                      <span className="truncate">{client.email}</span>
                    </div>
                  )}
                  {!client.telefono && !client.email && (
                    <span className="text-on-surface-variant/60 italic">Sin datos de contacto</span>
                  )}
                </div>
              </GridListItem>
            )}
          </GridList>

          {hasNextPage && (
            <div ref={loadMoreRef} className="flex justify-center pt-2">
              <Button
                variant="secondary"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="w-full sm:w-auto min-w-[200px]"
              >
                {isFetchingNextPage ? "Cargando..." : "Cargar más"}
              </Button>
            </div>
          )}
        </>
      )}

      {/* Create Client Modal */}
      <Modal
        isOpen={showCreationForm}
        onClose={() => setShowCreationForm(false)}
        title="Nuevo Cliente"
      >
        <ClientForm
          onSuccess={handleCreationSuccess}
          onCancel={() => setShowCreationForm(false)}
        />
      </Modal>

      <ConfirmDialog />
      </div>
    </div>
  );
}
