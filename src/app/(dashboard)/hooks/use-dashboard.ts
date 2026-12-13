import { useQuery } from "@tanstack/react-query";
import { jobsService_getDashboardStats, jobsService_getPaginated } from "@/features/trabajos/actions/jobs.actions";
import { useProfile } from "@/features/perfil/hooks/use-profile";
import { useClientAlerts, ClientAlert } from "@/features/tareas/hooks/use-client-alerts";
import { Job } from "@/types";
import { Profile } from "@/features/perfil/services/profile.service";

export interface DashboardInitialData {
  stats?: { totalJobs: number; totalToInvoice: number };
  paginatedData?: { data: Job[]; total: number };
  profile?: Profile | null;
  alerts?: ClientAlert[];
}

const RECENT_LIMIT = 5;

export function useDashboard(initialData?: DashboardInitialData) {
  const { data: stats, isLoading: isLoadingStats } = useQuery({
    queryKey: ["dashboardStats"],
    queryFn: () => jobsService_getDashboardStats(),
    initialData: initialData?.stats,
  });

  const { data: recentData, isLoading: isLoadingRecent } = useQuery({
    queryKey: ["jobs", "paginated", 1, RECENT_LIMIT, ""],
    queryFn: () => jobsService_getPaginated(1, RECENT_LIMIT, ""),
    initialData: initialData?.paginatedData,
  });

  const { profile, isLoading: isLoadingProfile } = useProfile(initialData?.profile);
  const { alerts } = useClientAlerts({ alerts: initialData?.alerts });

  const isLoading = isLoadingStats || isLoadingRecent || isLoadingProfile;

  return {
    isLoading,
    stats: stats || { totalJobs: 0, totalToInvoice: 0 },
    recentJobs: (recentData?.data || []).slice(0, RECENT_LIMIT),
    profile,
    alerts,
  };
}
