"use client";

import { useCallback } from "react";
import { GridList, GridListItem } from "react-aria-components";
import { Plus, Users, Phone, Mail, MapPin, ChevronRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { NavBar } from "@/components/ui/nav-bar";
import { ClientForm } from "./client-form";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/input";
import { useClients } from "../hooks/use-clients";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";
import { fetchClientDetailData } from "@/features/clientes/queries/client-detail.query";
import { Client } from "@/types";
import { apiGet } from "@/lib/api-client";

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
    total,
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
        queryFn: ({ signal }) => apiGet<any[]>(`/api/clientes/${clientId}/transacciones`, signal),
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

  return (
    <div className="flex flex-col flex-1 w-full">
      <NavBar
        title="Clientes"
        subtitle={`${total} ${total === 1 ? "cliente" : "clientes"} registrados`}
        actionLabel="+"
        actionAriaLabel="Nuevo cliente"
        onAction={handleToggleCreation}
      />

      <div className="flex flex-col flex-1 container-page px-4 md:px-10 pt-3 md:pt-5 pb-20 md:pb-12 gap-4 md:gap-5">

      {/* Search bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <SearchInput
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch("")}
          placeholder="Buscar por nombre, teléfono o email..."
          containerClassName="w-full md:max-w-md"
        />

        {search.trim() !== "" && (
          <span className="hidden md:block text-xs font-medium text-on-surface-variant tabular-nums shrink-0">
            {filtered.length} {filtered.length === 1 ? "resultado" : "resultados"}
          </span>
        )}
      </div>

      {/* Content */}
      {isLoading && filtered.length === 0 ? (
        <div className="md:surface-section md:overflow-hidden animate-pulse">
          <div
            aria-hidden="true"
            className="hidden md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_24px] md:items-center md:gap-4 md:px-5 md:py-2.5 md:border-b md:border-outline-variant/20 md:bg-surface-variant/20"
          >
            <div className="h-3 w-14 rounded bg-surface-container-high" />
            <div className="h-3 w-16 rounded bg-surface-container-high" />
            <div className="h-3 w-12 rounded bg-surface-container-high" />
            <div className="h-3 w-16 rounded bg-surface-container-high" />
            <span />
          </div>
          <div className="ios-list md:bg-transparent md:rounded-none md:shadow-none md:divide-y md:divide-outline-variant/10">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-3.5 md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_24px] md:items-center md:gap-4 md:px-5 md:py-3.5"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-xl bg-surface-container-high shrink-0" />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="h-4 w-32 rounded-md bg-surface-container-high" />
                    <div className="h-3 w-40 rounded-md bg-surface-container md:hidden" />
                  </div>
                </div>
                <div className="hidden md:block h-3.5 w-24 rounded-md bg-surface-container" />
                <div className="hidden md:block h-3.5 w-36 rounded-md bg-surface-container" />
                <div className="hidden md:block h-3.5 w-28 rounded-md bg-surface-container" />
                <div className="hidden md:block w-4 h-4 rounded bg-surface-container" />
              </div>
            ))}
          </div>
        </div>
      ) : filtered.length === 0 ? (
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
            <Button
              type="button"
              variant="primary"
              onClick={handleToggleCreation}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Crear cliente</span>
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="md:surface-section md:overflow-hidden">
            <div
              aria-hidden="true"
              className="hidden md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_24px] md:items-center md:gap-4 md:px-5 md:py-2.5 md:border-b md:border-outline-variant/20 md:bg-surface-variant/20 md:text-xs md:font-bold md:text-on-surface-variant"
            >
              <span>Cliente</span>
              <span>Teléfono</span>
              <span>Email</span>
              <span>Dirección</span>
              <span />
            </div>

            <GridList
              aria-label="Lista de clientes"
              layout="grid"
              items={filtered as Client[]}
              className="ios-list md:bg-transparent md:rounded-none md:shadow-none md:divide-y md:divide-outline-variant/10 outline-none"
            >
              {(client) => (
                <GridListItem
                  id={client.id}
                  textValue={client.nombre}
                  href={`/clientes/${client.id}`}
                  className="group relative ios-list-item md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_24px] md:items-center md:gap-4 md:px-5 md:py-3.5 md:hover:bg-primary/5 md:transition-colors"
                >
                  <div
                    className="flex items-center justify-between gap-3 min-w-0 flex-1 md:contents"
                    onPointerEnter={() => prefetchClientExtras(client.id)}
                    onTouchStart={() => prefetchClientExtras(client.id)}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-primary-container text-on-primary-container font-semibold text-sm flex items-center justify-center shrink-0">
                        {client.nombre.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-row-title font-semibold text-on-surface truncate md:group-hover:text-primary transition-colors">
                          {client.nombre}
                        </h3>
                        <p className="text-xs text-on-surface-variant truncate mt-0.5 md:hidden">
                          {client.telefono || client.email || client.direccion || "Sin datos de contacto"}
                        </p>
                      </div>
                    </div>

                    <div className="hidden md:flex items-center gap-2 min-w-0 text-sm text-on-surface-variant">
                      {client.telefono ? (
                        <>
                          <Phone className="w-3.5 h-3.5 text-on-surface-variant/60 shrink-0" />
                          <span className="truncate tabular-nums">{client.telefono}</span>
                        </>
                      ) : (
                        <span className="text-on-surface-variant/40">—</span>
                      )}
                    </div>

                    <div className="hidden md:flex items-center gap-2 min-w-0 text-sm text-on-surface-variant">
                      {client.email ? (
                        <>
                          <Mail className="w-3.5 h-3.5 text-on-surface-variant/60 shrink-0" />
                          <span className="truncate">{client.email}</span>
                        </>
                      ) : (
                        <span className="text-on-surface-variant/40">—</span>
                      )}
                    </div>

                    <div className="hidden md:flex items-center gap-2 min-w-0 text-sm text-on-surface-variant">
                      {client.direccion ? (
                        <>
                          <MapPin className="w-3.5 h-3.5 text-on-surface-variant/60 shrink-0" />
                          <span className="truncate">{client.direccion}</span>
                        </>
                      ) : (
                        <span className="text-on-surface-variant/40">—</span>
                      )}
                    </div>

                    <ChevronRight className="w-4 h-4 text-on-surface-variant/40 md:justify-self-end group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                </GridListItem>
              )}
            </GridList>
          </div>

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
