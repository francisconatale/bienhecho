import { useState, useEffect, useDeferredValue } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useInfiniteQuery, useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { clientsService_delete } from "@/features/clientes/actions/clients.actions";
import { Client } from "@/types";
import { useConfirm } from "@/hooks/use-confirm";
import { useDebounce } from "@/hooks/use-debounce";
import { apiGet } from "@/lib/api-client";

export function useClients(initialData?: { data: Client[], total: number }) {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const deferredSearch = useDeferredValue(debouncedSearch);
  const [selectedId, setSelectedId] = useState<string | null>(searchParams.get("clienteId"));

  const [showCreationForm, setShowCreationForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const pageSize = 20;

  const {
    data,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["clients", "paginated", pageSize, deferredSearch],
    queryFn: async ({ pageParam, signal }) => {
      const params = new URLSearchParams({
        page: String(pageParam),
        pageSize: String(pageSize),
        search: deferredSearch,
      });
      const res = await fetch(`/api/clientes?${params.toString()}`, { signal });
      if (!res.ok) throw new Error("No se pudieron cargar los clientes");
      return res.json() as Promise<{ data: Client[]; total: number }>;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.data.length, 0);
      return loaded < lastPage.total ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    initialData:
      deferredSearch === "" && initialData
        ? { pages: [initialData], pageParams: [1] }
        : undefined,
  });

  const clients = data?.pages.flatMap((p) => p.data) || [];
  const total = data?.pages[0]?.total || 0;

  // Seed individual client cache entries from paginated results to avoid detail loaders.
  useEffect(() => {
    if (!data?.pages) return;
    for (const page of data.pages) {
      for (const client of page.data) {
        if (!queryClient.getQueryData(["clients", client.id])) {
          queryClient.setQueryData(["clients", client.id], client);
        }
      }
    }
  }, [data, queryClient]);

  const deleteMutation = useMutation({
    mutationFn: clientsService_delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });

  // Reset editing state when selection changes
  useEffect(() => { setIsEditing(false); }, [selectedId]);

  const handleSelectedIdChange = (id: string | null) => {
    setSelectedId(id);
    const params = new URLSearchParams(searchParams.toString());
    
    if (id) {
      params.set("clienteId", id);
    } else {
      params.delete("clienteId");
    }
    window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
  };

  const { data: missingClientData } = useQuery({
    queryKey: ["clients", selectedId],
    queryFn: ({ signal }) => apiGet<Client | null>(`/api/clientes/${selectedId}`, signal),
    enabled: !!selectedId && !clients.some(c => c.id === selectedId),
  });

  const selectedInPage = clients.find((c) => c.id === selectedId) || null;
  const selected = selectedInPage || missingClientData || null;

  const [ConfirmDialog, confirm] = useConfirm();

  const handleDelete = (client: Client) => {
    confirm({
      title: "Eliminar Cliente",
      description: `¿Estás seguro de que querés eliminar a ${client.nombre}? Esta acción no se puede deshacer y podría afectar los trabajos asociados.`,
      confirmText: "Eliminar",
      variant: "danger",
      action: async () => {
        await deleteMutation.mutateAsync(client.id);
        if (selectedId === client.id) handleSelectedIdChange(null);
      }
    });
  };

  const handleToggleCreation = () => {
    const nextState = !showCreationForm;
    setShowCreationForm(nextState);
    if (nextState) {
      handleSelectedIdChange(null);
    }
  };

  const handleCreationSuccess = (clientId: string) => {
    setShowCreationForm(false);
    handleSelectedIdChange(clientId);
  };

  return {
    search,
    setSearch,
    selectedId,
    handleSelectedIdChange,
    showCreationForm,
    setShowCreationForm,
    isEditing,
    setIsEditing,
    filtered: clients,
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
  };
}
