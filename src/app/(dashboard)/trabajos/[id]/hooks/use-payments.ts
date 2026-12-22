import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cobrosService_create, cobrosService_update, cobrosService_delete } from "@/features/finanzas/actions/cobros.actions";
import { Cobro, Job } from "@/types";
import { apiGet } from "@/lib/api-client";

import { z } from "zod";

const cobroSchema = z.object({
  monto_cobrado: z.coerce.number().min(0.01, "El monto debe ser mayor a 0"),
  fecha_cobro: z.string().min(1, "La fecha es obligatoria"),
  forma_pago: z.string().optional(),
  notas: z.string().optional(),
});

export type CobroFormValues = z.infer<typeof cobroSchema>;

export function usePayments(trabajoId: string) {
  const queryClient = useQueryClient();

  const { data: cobros = [], isLoading: isLoadingCobros } = useQuery({
    queryKey: ["cobros", trabajoId],
    queryFn: ({ signal }) => apiGet<Cobro[]>(`/api/trabajos/${trabajoId}/cobros`, signal),
  });

  const { data: job, isLoading: isLoadingJob } = useQuery({
    queryKey: ["jobs", trabajoId],
    queryFn: ({ signal }) => apiGet<Job | null>(`/api/trabajos/${trabajoId}`, signal),
  });

  const presupuestoTotal = job?.total_estimado ?? 0;
  const totalCobrado = job?.total_cobrado ?? 0;
  const isDraft = job?.estado === "borrador";
  const saldoPendiente = isDraft ? 0 : (job?.saldo_pendiente ?? 0);

  const addMutation = useMutation({
    mutationFn: cobrosService_create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cobros", trabajoId] });
      queryClient.invalidateQueries({ queryKey: ["jobs", trabajoId] }); // invalidate job to reflect state change if any
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Cobro> }) =>
      cobrosService_update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cobros", trabajoId] });
      queryClient.invalidateQueries({ queryKey: ["jobs", trabajoId] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: cobrosService_delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cobros", trabajoId] });
      queryClient.invalidateQueries({ queryKey: ["jobs", trabajoId] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });

  const addCobro = async (data: CobroFormValues) => {
    try {
      await addMutation.mutateAsync({
        trabajo_id: trabajoId,
        monto_cobrado: data.monto_cobrado,
        fecha_cobro: data.fecha_cobro,
        forma_pago: data.forma_pago,
        notas: data.notas,
      });
    } catch (error) {
      throw error;
    }
  };

  const updateCobro = async (id: string, data: CobroFormValues) => {
    try {
      await updateMutation.mutateAsync({
        id,
        data: {
          monto_cobrado: data.monto_cobrado,
          fecha_cobro: data.fecha_cobro,
          forma_pago: data.forma_pago,
          notas: data.notas,
        },
      });
    } catch (error) {
      throw error;
    }
  };

  const removeCobro = async (id: string) => {
    try {
      await removeMutation.mutateAsync(id);
    } catch (error) {
      throw error;
    }
  };

  return {
    cobros,
    totalCobrado,
    presupuestoTotal,
    saldoPendiente,
    addCobro,
    updateCobro,
    removeCobro,
    isLoading: isLoadingCobros || isLoadingJob,
    isSaving: addMutation.isPending || updateMutation.isPending,
  };
}
