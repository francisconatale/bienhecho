import { useState, useEffect } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { jobsService_getDashboardStats, jobsService_getPaginated } from "@/features/trabajos/actions/jobs.actions";
import { useProfile } from "@/features/perfil/hooks/use-profile";
import { useClientAlerts, ClientAlert } from "@/features/tareas/hooks/use-client-alerts";
import { Job, Client, Task } from "@/types";
import { Profile } from "@/features/perfil/services/profile.service";

export interface DashboardInitialData {
  stats?: { totalJobs: number; totalToInvoice: number };
  paginatedData?: { data: Job[]; total: number };
  profile?: Profile | null;
  alerts?: ClientAlert[];
}

export function useDashboard(initialData?: DashboardInitialData) {
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const { data: stats, isLoading: isLoadingStats } = useQuery({
    queryKey: ["dashboardStats"],
    queryFn: () => jobsService_getDashboardStats(),
    initialData: initialData?.stats,
  });


  const { data: paginatedData, isLoading: isLoadingPaginated } = useQuery({
    queryKey: ["jobs", "paginated", page, pageSize, ""],
    queryFn: () => jobsService_getPaginated(page, pageSize, ""),
    initialData: page === 1 ? initialData?.paginatedData : undefined,
    placeholderData: keepPreviousData,
  });

  const { profile, isLoading: isLoadingProfile } = useProfile(initialData?.profile);
  const { alerts } = useClientAlerts({ alerts: initialData?.alerts });

  const totalItems = paginatedData?.total || 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const isFirstPage = page === 1;
  const isLastPage = page >= totalPages;

  useEffect(() => {
    if (page > totalPages) {
      setPage(Math.max(1, totalPages));
    }
  }, [page, totalPages]);

  const pagination = {
    paginatedItems: paginatedData?.data || [],
    currentPage: page,
    totalPages,
    totalItems,
    pageSize,
    isFirstPage,
    isLastPage,
    goToPage: (p: number) => setPage(Math.max(1, Math.min(p, totalPages))),
    nextPage: () => !isLastPage && setPage((p) => p + 1),
    prevPage: () => !isFirstPage && setPage((p) => p - 1),
    setPageSize: () => {},
  };

  const isLoading = isLoadingStats || isLoadingPaginated || isLoadingProfile;



  return {
    isLoading,
    stats: stats || { totalJobs: 0, totalToInvoice: 0 },
    pagination,
    profile,
    alerts,
  };
}
