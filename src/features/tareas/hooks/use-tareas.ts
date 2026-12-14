import { useState, useMemo } from "react";
import { useQuery, useInfiniteQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { tasksService_update, tasksService_delete } from "@/features/tareas/actions/tasks.actions";
import { apiGet } from "@/lib/api-client";
import { useConfirm } from "@/hooks/use-confirm";

export type FilterType = "pendientes" | "completadas";
export type CategoryType = "resumen" | "alta" | "media" | "baja";

export interface TareasInitialData {
  counts?: any;
  resumen?: any;
}

export function useTareas(initialData?: TareasInitialData) {
  const queryClient = useQueryClient();

  const [filter, setFilter] = useState<FilterType>("pendientes");
  const [category, setCategory] = useState<CategoryType>("resumen");
  const [pendingId, setPendingId] = useState<string | null>(null);

  const pageSize = 12;

  // 1. Fetch counts
  const { data: counts, isLoading: isLoadingCounts } = useQuery({
    queryKey: ["tasks", "counts"],
    queryFn: ({ signal }) => apiGet<any>("/api/tareas?mode=counts", signal),
    initialData: initialData?.counts,
  });

  // 2. Fetch resumen if needed
  const { data: resumen, isLoading: isLoadingResumen } = useQuery({
    queryKey: ["tasks", "resumen"],
    queryFn: ({ signal }) => apiGet<any>("/api/tareas?mode=resumen", signal),
    enabled: category === "resumen" && filter === "pendientes",
    placeholderData: keepPreviousData,
    initialData: category === "resumen" && filter === "pendientes" ? initialData?.resumen : undefined,
  });

  // 3. Fetch paginated category with infinite query
  const {
    data: paginatedData,
    isLoading: isLoadingPaginated,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["tasks", "paginated", filter, category, pageSize],
    queryFn: ({ pageParam, signal }) => {
      const params = new URLSearchParams({
        mode: "paginated",
        page: String(pageParam),
        pageSize: String(pageSize),
        filter,
      });
      if (category !== "resumen") params.set("category", category);
      return apiGet<{ data: any[]; total: number }>(`/api/tareas?${params.toString()}`, signal);
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.data.length, 0);
      return loaded < lastPage.total ? allPages.length + 1 : undefined;
    },
    enabled: category !== "resumen" || filter === "completadas",
    placeholderData: keepPreviousData,
  });

  const paginatedItems = useMemo(
    () => paginatedData?.pages.flatMap((p) => p.data) || [],
    [paginatedData]
  );

  const isPaginatedView = category !== "resumen" || filter === "completadas";
  const hasAnyData = !!(resumen?.alta?.length || resumen?.media?.length || resumen?.baja?.length || paginatedItems.length);
  const isLoading = !hasAnyData && (isLoadingCounts || isLoadingResumen || isLoadingPaginated);
  const isViewLoading = isPaginatedView ? (!paginatedData && isLoadingPaginated) : (!resumen && isLoadingResumen);

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<any> }) => tasksService_update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });

  const removeTaskMutation = useMutation({
    mutationFn: tasksService_delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });

  const pendingCount = counts?.pendingCount || 0;
  const completedCount = counts?.completedCount || 0;
  const categoryCounts = counts?.categoryCounts || { alta: 0, media: 0, baja: 0 };

  // Grouped tasks matching the old format so UI doesn't break
  const groupedTasks = useMemo(() => {
    if (filter === "completadas") {
      return { alta: [], media: [], baja: [], completadas: paginatedItems };
    }
    if (category === "resumen") {
      return {
        alta: resumen?.alta || [],
        media: resumen?.media || [],
        baja: resumen?.baja || [],
        completadas: [],
      };
    }
    // Specific category
    return {
      alta: category === "alta" ? paginatedItems : [],
      media: category === "media" ? paginatedItems : [],
      baja: category === "baja" ? paginatedItems : [],
      completadas: [],
    };
  }, [filter, category, resumen, paginatedItems]);

  const pag = {
    paginatedItems,
    hasNextPage: !!hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  };

  const [ConfirmDialog, confirm] = useConfirm();

  const toggleTask = async (taskId: string, current: boolean) => {
    setPendingId(taskId);
    try {
      await updateTaskMutation.mutateAsync({ id: taskId, data: { completada: !current } });
    } finally {
      setPendingId(null);
    }
  };

  const deleteTask = async (taskId: string) => {
    // Look for the task in our current datasets to verify its job state
    let taskObj = null;
    const allArrays = [groupedTasks.alta, groupedTasks.media, groupedTasks.baja, groupedTasks.completadas];
    for (const arr of allArrays) {
      taskObj = arr.find((t: any) => t.id === taskId);
      if (taskObj) break;
    }

    if (taskObj) {
      if (taskObj.job?.estado === "pagado") {
        return;
      }
    }

    confirm({
      title: "Eliminar Tarea",
      description: "¿Estás seguro de eliminar esta tarea? Esta acción no se puede deshacer.",
      confirmText: "Eliminar",
      variant: "danger",
      action: async () => {
        await removeTaskMutation.mutateAsync(taskId);
      }
    });
  };

  return {
    isLoading,
    isViewLoading,
    filter,
    setFilter,
    category,
    setCategory,
    pendingCount,
    completedCount,
    toggleTask,
    deleteTask,
    pendingId,
    groupedTasks,
    categoryCounts,
    ConfirmDialog,
    pag, // Exporting pag to be used directly by the list
  };
}
