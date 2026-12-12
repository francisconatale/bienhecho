"use client";

import { generateBudgetPDF } from "@/features/trabajos/pdf/generate-budget";
import type { PDFData } from "@/features/trabajos/pdf/generate-budget";
import type { PDFParams } from "@/features/trabajos/pdf/types";
import { useQueryClient } from "@tanstack/react-query";
import { jobsService_getById } from "@/features/trabajos/actions/jobs.actions";
import { clientsService_getById } from "@/features/clientes/actions/clients.actions";
import { tasksService_getByJobId } from "@/features/tareas/actions/tasks.actions";
import { materialsService_getByJobId } from "@/features/tareas/actions/materials.actions";
import { getPublicLogoUrl } from "@/lib/storage-utils";
import { useProfile } from "@/features/perfil/hooks/use-profile";
import { profileService_get } from "@/features/perfil/actions/profile.actions";

export function useBudgetPDF() {
  const queryClient = useQueryClient();
  const { profile } = useProfile();

  const getBudgetData = async (jobId: string): Promise<PDFData> => {
    const job = await queryClient.fetchQuery({ queryKey: ["jobs", jobId], queryFn: () => jobsService_getById(jobId) });

    if (!job) {
      throw new Error("Trabajo no encontrado");
    }

    const client = await queryClient.fetchQuery({ queryKey: ["clients", job.cliente_id], queryFn: () => clientsService_getById(job.cliente_id) });

    if (!client) {
      throw new Error("Cliente no encontrado");
    }

    const tasks = await queryClient.fetchQuery({ queryKey: ["tasks", jobId], queryFn: () => tasksService_getByJobId(jobId) });
    const materiales = await queryClient.fetchQuery({ queryKey: ["materials", jobId], queryFn: () => materialsService_getByJobId(jobId) });

    const jobTasks = tasks
      .filter((t) => t.precio !== null)
      .sort((a, b) => a.orden - b.orden);

    const jobMateriales = materiales;

    if (jobTasks.length === 0 && jobMateriales.length === 0) {
      throw new Error("No hay tareas con precio ni materiales para generar el presupuesto");
    }

    const resolvedProfile =
      profile ??
      (await queryClient.fetchQuery({
        queryKey: ["profile"],
        queryFn: () => profileService_get(),
        staleTime: 1000 * 60 * 60 * 24,
      }));

    const userProfile = {
      name: resolvedProfile?.nombre || "Prestador de Servicios",
      company: resolvedProfile?.nombre || "Mi Empresa",
      address: resolvedProfile?.direccion || "Domicilio Comercial S/D",
      cuit: resolvedProfile?.cuit || undefined,
      matricula: resolvedProfile?.matricula || undefined,
      trade: job.titulo || resolvedProfile?.rubro || "Servicios Profesionales",
      logo_url: resolvedProfile?.logo_path ? getPublicLogoUrl(resolvedProfile.logo_path) : undefined,
    };

    return { client, job, tasks: jobTasks, materiales: jobMateriales, userProfile };
  };

  const downloadPDF = async (jobId: string, params?: PDFParams) => {
    const data = await getBudgetData(jobId);
    await generateBudgetPDF(data, params);
  };

  const getPDFFile = async (jobId: string, params?: PDFParams) => {
    const data = await getBudgetData(jobId);
    return generateBudgetPDF(data, params, { openInNewTab: false });
  };

  return { downloadPDF, getBudgetData, getPDFFile };
}
