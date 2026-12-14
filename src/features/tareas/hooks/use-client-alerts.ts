import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";

export interface ClientAlert {
  id: string;
  jobId: string;
  clienteNombre: string;
  mensaje: string;
  tipo: "borrador" | "demorado";
}

export function useClientAlerts(initialData?: { alerts?: ClientAlert[] }) {
  const { data: alerts = [], isLoading } = useQuery({ 
    queryKey: ["dashboardAlerts"], 
    queryFn: ({ signal }) => apiGet<ClientAlert[]>("/api/alertas", signal),
    initialData: initialData?.alerts,
  });

  return { alerts, isLoading };
}
