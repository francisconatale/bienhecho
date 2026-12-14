import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import type { TransaccionCuentaCorriente } from "@/types";

export function useTransactions(jobId: string) {
  const { data: transacciones = [], isLoading, error } = useQuery({
    queryKey: ["transactions", jobId],
    queryFn: ({ signal }) =>
      apiGet<TransaccionCuentaCorriente[]>(`/api/trabajos/${jobId}/transacciones`, signal),
  });

  return {
    transacciones,
    isLoading,
    error,
  };
}
