import { useQuery } from "@tanstack/react-query";
import { profileService_get } from "@/features/perfil/actions/profile.actions";
import type { Profile } from "@/features/perfil/services/profile.service";
import { useAuth } from "@/contexts/auth-context";

export function useProfile(initialData?: Profile | null) {
  const { user, loading: authLoading } = useAuth();

  const {
    data: profile,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["profile"],
    queryFn: () => profileService_get(),
    enabled: !!user && !authLoading,
    initialData,
    staleTime: 1000 * 60 * 60 * 24, // 24 horas
  });

  return {
    profile,
    isLoading: initialData !== undefined ? false : isLoading || authLoading,
    error,
    refetchProfile: refetch,
  };
}
