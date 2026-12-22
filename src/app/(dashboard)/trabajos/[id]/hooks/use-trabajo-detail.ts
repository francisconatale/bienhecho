import { useState, useCallback, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  jobsService_update,
  jobsService_emitirPresupuesto,
  jobsService_revertirABorrador,
} from "@/features/trabajos/actions/jobs.actions";
import { cobrosService_create } from "@/features/finanzas/actions/cobros.actions";
import { fetchAndSeedJobDetailBundle } from "@/features/trabajos/queries/job-detail-bundle.query";
import { useBudgetPDF } from '@/features/trabajos/hooks/use-budget-pdf';
import { apiGet } from '@/lib/api-client';
import type { Job, Task, Cobro } from '@/types';

export function useTrabajoDetail(id: string) {
  const queryClient = useQueryClient();
  const bundleQuery = useQuery({
    queryKey: ['job-detail-bundle', id],
    queryFn: () => fetchAndSeedJobDetailBundle(queryClient, id),
    staleTime: 60 * 1000,
  });

  const isBundleReady = bundleQuery.isFetched;

  const { data: job, isLoading: isLoadingJobQuery } = useQuery({
    queryKey: ['jobs', id],
    queryFn: ({ signal }) => apiGet<Job | null>(`/api/trabajos/${id}`, signal),
    enabled: isBundleReady,
  });
  const isLoadingJob = !isBundleReady || isLoadingJobQuery;
  const client = job?.clientes ?? null;
  const { data: jobTasks = [], isLoading: isLoadingTasksQuery } = useQuery({
    queryKey: ['tasks', id],
    queryFn: ({ signal }) => apiGet<Task[]>(`/api/trabajos/${id}/tareas`, signal),
    enabled: isBundleReady,
  });
  const isLoadingTasks = !isBundleReady || isLoadingTasksQuery;
  const { data: cobros = [] } = useQuery({
    queryKey: ['cobros', id],
    queryFn: ({ signal }) => apiGet<Cobro[]>(`/api/trabajos/${id}/cobros`, signal),
    enabled: isBundleReady,
  });

  const updateJobMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<any> }) => jobsService_update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });

  const invalidateAfterStateChange = () => {
    queryClient.invalidateQueries({ queryKey: ['job-detail-bundle', id] });
    queryClient.invalidateQueries({ queryKey: ['jobs'] });
    queryClient.invalidateQueries({ queryKey: ['cobros', id] });
    queryClient.invalidateQueries({ queryKey: ['clients'] });
    queryClient.invalidateQueries({ queryKey: ['client-data'] });
    queryClient.invalidateQueries({ queryKey: ['transactions'] });
    queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
  };

  const emitirPresupuestoMutation = useMutation({
    mutationFn: (trabajoId: string) => jobsService_emitirPresupuesto(trabajoId),
    onSuccess: invalidateAfterStateChange,
  });

  const revertirABorradorMutation = useMutation({
    mutationFn: (trabajoId: string) => jobsService_revertirABorrador(trabajoId),
    onSuccess: invalidateAfterStateChange,
  });

  const addCobroMutation = useMutation({
    mutationFn: cobrosService_create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cobros', id] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });

  const { downloadPDF } = useBudgetPDF();
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [showPdfDialog, setShowPdfDialog] = useState(false);
  const [generatingAction, setGeneratingAction] = useState<'guardar' | 'emitir' | null>(null);

  const doGeneratePDF = useCallback(async (emitir: boolean) => {
    setGeneratingAction(emitir ? 'emitir' : 'guardar');
    if (!job) {
      setGeneratingAction(null);
      return;
    }
    try {
      await downloadPDF(job.id);
      if (emitir && job.estado === 'borrador') {
        await emitirPresupuestoMutation.mutateAsync(job.id);
      }
      setShowPdfDialog(false);
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      setPdfError(error instanceof Error ? error.message : 'Error al generar el PDF');
      setShowPdfDialog(false);
    } finally {
      setGeneratingAction(null);
    }
  }, [job, downloadPDF, emitirPresupuestoMutation]);

  return {
    job,
    isBundleReady,
    isLoadingJob,
    isLoadingTasks,
    client,
    jobTasks,
    cobros,
    updateJobMutation,
    emitirPresupuestoMutation,
    revertirABorradorMutation,
    addCobroMutation,
    pdfError,
    setPdfError,
    showPdfDialog,
    setShowPdfDialog,
    generatingAction,
    doGeneratePDF,
    downloadPDF
  };
}
