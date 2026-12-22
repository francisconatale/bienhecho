import React, { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, FileDown, Hammer, Wallet, CheckCircle, X, Loader2, Palette } from "lucide-react";
import Link from "next/link";
import { notFound, useSearchParams, useRouter, usePathname } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsService_delete, jobsService_marcarComoPagado } from "@/features/trabajos/actions/jobs.actions";
import { useProfile } from "@/features/perfil/hooks/use-profile";
import { getPublicLogoUrl } from "@/lib/storage-utils";
import type { PDFData } from "@/features/trabajos/pdf/generate-budget";
import type { PDFParams } from "@/features/trabajos/pdf/types";
import dynamic from "next/dynamic";

const PDFPreviewModal = dynamic(
  () => import("@/components/budgets/PDFPreviewModal").then((m) => ({ default: m.PDFPreviewModal })),
  { ssr: false }
);

import { ProgressBar } from "@/app/(dashboard)/trabajos/[id]/components/progress-bar";
import { TaskList } from "@/app/(dashboard)/trabajos/[id]/components/task-list";
import { useMaterials } from "@/app/(dashboard)/trabajos/[id]/hooks/use-materials";
import { usePayments } from "@/app/(dashboard)/trabajos/[id]/hooks/use-payments";
import { cn } from "@/lib/utils";
import { useNavigationHistory } from "@/hooks/use-navigation-history";
import { NavBar } from "@/components/ui/nav-bar";
import { MenuTrigger, Button as AriaButton, Popover, Menu, MenuItem, Separator } from "react-aria-components";
import { MoreVertical, Pencil, Trash2, Share2, RotateCcw } from "lucide-react";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { TrabajoDetailSkeleton } from "./trabajo-detail-skeleton";
import { useTrabajoDetail } from "@/app/(dashboard)/trabajos/[id]/hooks/use-trabajo-detail";
import { useBudgetPDF } from "@/features/trabajos/hooks/use-budget-pdf";
import { JobSummaryCards } from "@/app/(dashboard)/trabajos/[id]/components/job-summary-cards";
import { EmitPdfDialog } from "@/app/(dashboard)/trabajos/[id]/components/emit-pdf-dialog";
import { JobHeader } from "@/app/(dashboard)/trabajos/[id]/components/job-header";
import { MaterialList } from "@/app/(dashboard)/trabajos/[id]/components/material-list";
import { PaymentsDashboard } from "@/app/(dashboard)/trabajos/[id]/components/payments-dashboard";
import { useConfirm } from "@/hooks/use-confirm";

const TaskDetailPanel = dynamic(
  () => import("@/app/(dashboard)/trabajos/[id]/components/task-detail-panel").then((m) => m.TaskDetailPanel),
  {
    ssr: false,
    loading: () => (
      <div className="bg-surface/60 backdrop-blur-xl rounded-2xl border border-outline-variant/15 p-6 shadow-sm">
        <div className="w-40 h-5 bg-outline-variant/10 rounded animate-pulse mb-4" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-outline-variant/10 animate-pulse" />
              <div className="flex-1 h-3 bg-outline-variant/10 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    ),
  }
);

export function TrabajoDetail({
  id,
  isEmbedded = false,
  onBack,
  startEditing,
  onEditStarted,
  onEditingChange,
}: {
  id: string;
  isEmbedded?: boolean;
  onBack?: () => void;
  startEditing?: boolean;
  onEditStarted?: () => void;
  onEditingChange?: (isEditing: boolean) => void;
}) {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const marcarPagadoMutation = useMutation({
    mutationFn: jobsService_marcarComoPagado,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["cobros"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
  const { 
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
  } = useTrabajoDetail(id);

  const { profile } = useProfile();
  const { getPDFFile } = useBudgetPDF();

  const [isHeaderEditing, setIsHeaderEditing] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewData, setPreviewData] = useState<PDFData | null>(null);
  const [pdfAction, setPdfAction] = useState<"download" | "share" | null>(null);
  const isPdfBusy = pdfAction !== null;
  const [sentToast, setSentToast] = useState<{ wasDraft: boolean } | null>(null);
  const pendingReturnToastRef = useRef<{ wasDraft: boolean } | null>(null);
  const [headerHasChanges, setHeaderHasChanges] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  useEffect(() => {
    const handleReturnToApp = () => {
      if (document.visibilityState === "visible" && pendingReturnToastRef.current) {
        const toastState = pendingReturnToastRef.current;
        pendingReturnToastRef.current = null;
        setShowPreviewModal(false);
        setPreviewData(null);
        setSentToast(toastState);
      }
    };
    document.addEventListener("visibilitychange", handleReturnToApp);
    window.addEventListener("focus", handleReturnToApp);
    return () => {
      document.removeEventListener("visibilitychange", handleReturnToApp);
      window.removeEventListener("focus", handleReturnToApp);
    };
  }, []);

  useEffect(() => {
    if (!sentToast) return;
    const timer = window.setTimeout(() => setSentToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [sentToast]);

  useEffect(() => { setIsHeaderEditing(false); }, []);
  useEffect(() => {
    if (startEditing) {
      setIsHeaderEditing(true);
      onEditStarted?.();
    }
  }, [startEditing]);
  useEffect(() => { onEditingChange?.(isHeaderEditing); }, [isHeaderEditing]);

  const router = useRouter();
  const pathname = usePathname();
  const { popHistory, pushHistory } = useNavigationHistory();
  const from = searchParams.get("from");

  const taskParam = searchParams.get("task");
  const viewParam = searchParams.get("view"); // "materiales" | "pagos"
  
  useEffect(() => {
    if (taskParam && jobTasks.some((t) => t.id === taskParam && t.trabajo_id === id)) {
      setSelectedTaskId(taskParam);
    } else if (!taskParam) {
      setSelectedTaskId(null);
    }
  }, [taskParam, jobTasks, id]);

  const handleViewClose = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("view");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleTaskSelect = (taskId: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("task", taskId);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleTaskClose = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("task");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  useEffect(() => {
    if (!selectedTaskId && !viewParam) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (selectedTaskId) handleTaskClose();
      else if (viewParam) handleViewClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const { materiales: jobMateriales, totalMateriales, isLoading: isLoadingMateriales } = useMaterials(id, { enabled: isBundleReady });
  const [ConfirmDialog, confirm] = useConfirm();

  const handleDownloadPDF = () => {
    setPdfError(null);
    setShowPdfDialog(true);
  };

  const handlePersonalizarPDF = () => {
    if (!job || !client) {
      setPdfError("Trabajo o cliente no encontrado");
      return;
    }
    const jobTasksWithPrice = jobTasks
      .filter((t) => t.precio !== null)
      .sort((a, b) => a.orden - b.orden);
    if (jobTasksWithPrice.length === 0 && jobMateriales.length === 0) {
      setPdfError("No hay tareas con precio ni materiales para generar el presupuesto");
      return;
    }
    const data: PDFData = {
      client,
      job,
      tasks: jobTasksWithPrice,
      materiales: jobMateriales,
      userProfile: {
        name: profile?.nombre || "Prestador de Servicios",
        company: profile?.nombre || "Mi Empresa",
        address: profile?.direccion || "Domicilio Comercial S/D",
        cuit: profile?.cuit || undefined,
        matricula: profile?.matricula,
        trade: job.titulo || profile?.rubro || "Servicios Profesionales",
        logo_url: profile?.logo_path ? getPublicLogoUrl(profile.logo_path) : undefined,
      },
    };
    setPreviewData(data);
    setShowPreviewModal(true);
  };

  const handleDownloadWithParams = useCallback(async (params: PDFParams) => {
    setPdfError(null);
    setPdfAction("download");
    try {
      const { file, fileName } = await getPDFFile(id, params);
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
      if (job?.estado === "borrador") {
        await emitirPresupuestoMutation.mutateAsync(job.id);
      }
      setShowPreviewModal(false);
      setPreviewData(null);
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : "Error al generar el PDF");
    } finally {
      setPdfAction(null);
    }
  }, [id, job, getPDFFile, setPdfError, emitirPresupuestoMutation]);

  const handleVerPDF = useCallback(() => {
    setPdfError(null);
    handlePersonalizarPDF();
  }, [job, client, jobTasks, jobMateriales, profile]);

  useEffect(() => {
    const onVerPdf = () => {
      handleVerPDF();
    };
    const onPersonalizarPdf = () => handlePersonalizarPDF();

    document.addEventListener("ver-pdf-job", onVerPdf);
    document.addEventListener("personalizar-pdf-job", onPersonalizarPdf);
    return () => {
      document.removeEventListener("ver-pdf-job", onVerPdf);
      document.removeEventListener("personalizar-pdf-job", onPersonalizarPdf);
    };
  }, [job?.estado, handleVerPDF]);

  const handleCompartirWhatsApp = useCallback(async (params?: PDFParams) => {
    if (!job) return;
    const total = job.total_estimado || job.presupuesto || 0;
    const text = `Presupuesto: ${job.titulo}\nTotal estimado: $${total.toLocaleString("es-AR")}`;

    setPdfError(null);
    setPdfAction("share");
    try {
      const { file, fileName } = await getPDFFile(job.id, params);
      if (
        typeof navigator !== "undefined" &&
        navigator.share &&
        navigator.canShare?.({ files: [file] })
      ) {
        const wasDraft = job.estado === "borrador";
        try {
          pendingReturnToastRef.current = { wasDraft };
          await navigator.share({ files: [file] });
          if (wasDraft) {
            await emitirPresupuestoMutation.mutateAsync(job.id);
          }
          pendingReturnToastRef.current = null;
          setShowPreviewModal(false);
          setPreviewData(null);
          setSentToast({ wasDraft });
          return;
        } catch (err) {
          pendingReturnToastRef.current = null;
          if (err instanceof Error && err.name === "AbortError") return;
        }
      }

      // Fallback for desktop browsers that don't support sharing files via Web Share API:
      // download the PDF so the user can attach it, and open WhatsApp.
      const wasDraft = job.estado === "borrador";
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
      pendingReturnToastRef.current = { wasDraft };
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
      if (wasDraft) {
        await emitirPresupuestoMutation.mutateAsync(job.id);
      }
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : "No se pudo generar el PDF para compartir");
    } finally {
      setPdfAction(null);
    }
  }, [job, getPDFFile, setPdfError, emitirPresupuestoMutation]);

  const handleRevertToDraft = useCallback(() => {
    if (!job) return;
    if (cobros.length > 0) {
      setPdfError("No se puede volver a borrador: el trabajo tiene cobros registrados");
      return;
    }
    confirm({
      title: "Volver a borrador",
      description: `¿Querés volver "${job.titulo}" a borrador? Se eliminarán los cargos automáticos generados en cuenta corriente y vas a poder seguir editándolo.`,
      confirmText: "Volver a borrador",
      action: async () => {
        try {
          setPdfError(null);
          await revertirABorradorMutation.mutateAsync(job.id);
        } catch (err) {
          setPdfError(err instanceof Error ? err.message : "No se pudo volver a borrador");
        }
      },
    });
  }, [confirm, job, cobros.length, revertirABorradorMutation, setPdfError]);

  const handleDeleteJob = useCallback(() => {
    if (!job) return;
    confirm({
      title: "Eliminar Trabajo",
      description: `¿Estás seguro de que querés eliminar el trabajo "${job.titulo}"? Todas sus tareas, visitas y materiales se borrarán, pero los cobros y transacciones registrados se conservarán.`,
      confirmText: "Eliminar",
      variant: "danger",
      action: async () => {
        await jobsService_delete(job.id);
        queryClient.invalidateQueries({ queryKey: ["jobs"] });
        queryClient.invalidateQueries({ queryKey: ["clients"] });
        if (isEmbedded && onBack) {
          onBack();
        } else {
          router.push("/trabajos");
        }
      }
    });
  }, [confirm, job, queryClient, router, isEmbedded, onBack]);

  useEffect(() => {
    const handleCustomDelete = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail === job?.id) {
        handleDeleteJob();
      }
    };
    document.addEventListener("delete-job", handleCustomDelete);
    return () => document.removeEventListener("delete-job", handleCustomDelete);
  }, [job?.id, handleDeleteJob]);

  const handleEmitPresupuesto = useCallback(() => { doGeneratePDF(true); }, [doGeneratePDF]);
  const handleGuardarPdf = useCallback(() => { doGeneratePDF(false); }, [doGeneratePDF]);

  if (!job) {
    if (isLoadingJob) {
      return isEmbedded ? null : <TrabajoDetailSkeleton />;
    }
    if (isEmbedded) return null;
    notFound();
  }

  const totalEstimado = jobTasks.reduce((sum, t) => sum + (t.precio ?? 0), 0);
  const hasTasksWithPrice = jobTasks.some((t) => t.precio !== null);

  const presupuestoTotal = job.total_estimado ?? 0;
  const hasItemsForBudget = hasTasksWithPrice || totalMateriales > 0;

  const backLabel = from === "/tareas" ? "Tareas" : from === "/clientes" && client ? client.nombre : "Trabajos";
  const backDest = from === "/tareas" ? "/tareas" : from === "/clientes" && client?.id ? `/clientes/${client.id}` : "/trabajos";

  return (
    <div className={cn("relative w-full flex flex-col", isEmbedded ? "min-h-full h-full flex-1" : "min-h-screen")}>
      {!isEmbedded && (
        <>
          <AuroraBackground preset="trabajo" />
        </>
      )}
      
      {/* Show Aurora on mobile even if embedded in MasterDetail */}
      {isEmbedded && (
        <AuroraBackground preset="trabajo" className="md:hidden" />
      )}

      {!isEmbedded && !selectedTaskId && (
        <NavBar
          title={job.titulo}
          subtitle={client?.nombre || job.clientes?.nombre}
          backLabel={backLabel}
          onBack={() => router.push(popHistory(backDest))}
          rightContent={
            <MenuTrigger>
              <AriaButton
                aria-label="Más opciones del trabajo"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 rounded-xl text-[var(--primary,var(--color-primary))] tap-press md:hover-surface focus-ring cursor-pointer"
              >
                <MoreVertical className="w-5 h-5" />
              </AriaButton>
              <Popover
                placement="bottom end"
                className="min-w-[190px] rounded-2xl bg-surface border border-outline/60 shadow-lg p-1.5 z-50 outline-none"
              >
                <Menu className="outline-none flex flex-col gap-0.5">
                  {job.estado !== "pagado" && (
                    <MenuItem
                      onAction={() => setIsHeaderEditing(true)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-high focus:bg-surface-container-high outline-none cursor-pointer"
                    >
                      <Pencil className="w-4 h-4 text-on-surface-variant" />
                      <span>Editar</span>
                    </MenuItem>
                  )}
                  <MenuItem
                    onAction={handleVerPDF}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-high focus:bg-surface-container-high outline-none cursor-pointer"
                  >
                    <FileDown className="w-4 h-4 text-on-surface-variant" />
                    <span>{job.estado === "borrador" ? "Generar presupuesto" : "Ver PDF"}</span>
                  </MenuItem>
                  {job.estado === "presupuestado" && (
                    <MenuItem
                      onAction={handleRevertToDraft}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-high focus:bg-surface-container-high outline-none cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 text-on-surface-variant" />
                      <span>Volver a borrador</span>
                    </MenuItem>
                  )}
                  <Separator className="h-px bg-outline/50 my-1" />
                  <MenuItem
                    onAction={handleDeleteJob}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-error hover:bg-error-container focus:bg-error-container outline-none cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Eliminar</span>
                  </MenuItem>
                </Menu>
              </Popover>
            </MenuTrigger>
          }
        />
      )}

      {/* Task detail overlay (mobile) */}
      {selectedTaskId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Detalle de tarea"
          className="fixed inset-0 z-[60] bg-transparent overflow-y-auto md:hidden"
        >
          <TaskDetailPanel
            jobId={job.id}
            taskId={selectedTaskId}
            onBack={handleTaskClose}
            onDelete={handleTaskClose}
          />
        </div>
      )}
      {/* View overlays (mobile, and desktop for materiales) */}
      {!selectedTaskId && viewParam && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={viewParam === "materiales" ? "Materiales" : "Cuentas a Cobrar"}
          className={cn(
            "fixed inset-0 z-[60] bg-background overflow-y-auto overflow-x-hidden",
            viewParam !== "materiales" && "md:hidden"
          )}
        >
          <NavBar
            title={viewParam === "materiales" ? "Materiales" : "Cuentas a Cobrar"}
            subtitle={job.titulo}
            backLabel="Volver"
            onBack={handleViewClose}
          />
          <div className={cn(
            "px-4 pt-2 pb-28",
            viewParam === "materiales" && "md:px-8 md:py-6 md:pb-12 max-w-4xl mx-auto w-full"
          )}>
            {viewParam === "materiales" && (
              <div className="mt-2">
                <MaterialList jobId={job.id} />
              </div>
            )}
            {viewParam === "pagos" && (
              <div className="mt-2">
                <PaymentsDashboard jobId={job.id} />
              </div>
            )}
          </div>
        </div>
      )}

      <div className={cn(
        "relative flex-1 w-full mx-auto",
        (selectedTaskId || viewParam) ? "hidden md:block" : "",
        isEmbedded 
          ? "px-4 pt-4 pb-28 md:pt-6 md:px-8 max-w-full" 
          : "px-4 pt-4 pb-28 md:px-8 md:pt-8 md:pb-12 container-wide md:mt-0"
      )}>
        <div className={cn(
          "w-full",
          (selectedTaskId || viewParam) ? "lg:grid lg:grid-cols-[1fr_260px] xl:grid-cols-[1fr_300px] lg:gap-6 xl:gap-10 lg:items-start" : "lg:grid lg:items-start",
          (!selectedTaskId && !viewParam) && (isEmbedded
            ? "xl:flex xl:flex-col 2xl:grid 2xl:grid-cols-[1fr_300px] gap-6"
            : "lg:grid-cols-[1fr_260px] xl:grid-cols-[1fr_300px] lg:gap-6 xl:gap-10")
        )}>
          {selectedTaskId ? (
            <div className="order-1 lg:col-start-1">
              <TaskDetailPanel
                jobId={job.id}
                taskId={selectedTaskId}
                onBack={handleTaskClose}
                onDelete={handleTaskClose}
                embedded
              />
            </div>
          ) : viewParam === "materiales" ? (
            <div className="order-1 lg:col-start-1 space-y-6">
              <div className="hidden md:flex items-center gap-2 text-sm font-medium text-on-surface-variant/60">
                <button onClick={handleViewClose} className="flex items-center gap-1 hover:text-primary transition-colors">
                  <ChevronLeft className="w-4 h-4" />
                  Volver al trabajo
                </button>
              </div>
              <div>
                <h2 className="text-display text-on-surface mb-2">Materiales</h2>
                <p className="text-sm font-medium text-on-surface-variant/60">Gestión de materiales e insumos</p>
              </div>
              <MaterialList jobId={job.id} />
            </div>
          ) : viewParam === "pagos" ? (
            <div className="order-1 lg:col-start-1 space-y-6">
              <div className="hidden md:flex items-center gap-2 text-sm font-medium text-on-surface-variant/60">
                <button onClick={handleViewClose} className="flex items-center gap-1 hover:text-primary transition-colors">
                  <ChevronLeft className="w-4 h-4" />
                  Volver al trabajo
                </button>
              </div>
              <div>
                <h2 className="text-display text-on-surface mb-2">Cuentas a Cobrar</h2>
                <p className="text-sm font-medium text-on-surface-variant/60">Gestión de saldo pendiente y cobros recibidos</p>
              </div>
              <PaymentsDashboard jobId={job.id} />
            </div>
          ) : (
            <>
              {/* Item 1: Desktop Breadcrumb & JobHeader (Left column on desktop, 1st on mobile) */}
              <div className="order-1 lg:col-start-1 space-y-4">
                <div className="hidden md:flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-on-surface-variant/60">
                    {isEmbedded && onBack && (
                      <button onClick={onBack} className="xl:hidden flex items-center gap-1 hover:text-primary transition-colors">
                        <ChevronLeft className="w-4 h-4" />
                        Volver
                      </button>
                    )}
                  </div>
                </div>

                <JobHeader job={job} client={client} isEditing={isHeaderEditing} onEditingChange={setIsHeaderEditing} onHasChanges={setHeaderHasChanges} />
              </div>

              {/* Item 2: Sidebar / Totals (Right column on desktop, 2nd on mobile) */}
              <div className={cn(
                "order-2 lg:col-start-2 lg:row-span-4", 
                isEmbedded ? "2xl:sticky 2xl:top-8" : "lg:sticky lg:top-32"
              )}>
                <div className="relative overflow-hidden surface-glass rounded-xl shadow-panel">

                  <div className="h-px w-full bg-outline-variant/10" />

                  {/* Total Section */}
                  <div className="p-4 md:p-5 flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-semibold text-on-surface-variant/70">
                        Total estimado
                      </span>
                      <span className="text-display leading-none font-bold text-on-surface tracking-tight mt-1 tabular-nums">
                        ${presupuestoTotal.toLocaleString("es-AR")}
                      </span>
                      
                      <div className="flex flex-col gap-1 mt-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-on-surface-variant/70">Estado</span>
                          <span className="text-xs font-bold text-on-surface capitalize">{job.estado}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-on-surface-variant/70">Tareas</span>
                          {isLoadingTasks ? (
                            <span className="w-16 h-4 bg-outline-variant/10 rounded animate-pulse" />
                          ) : (
                            <span className="text-xs font-bold text-on-surface tabular-nums">${totalEstimado.toLocaleString("es-AR")}</span>
                          )}
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-on-surface-variant/70">Materiales</span>
                          {isLoadingMateriales ? (
                            <span className="w-16 h-4 bg-outline-variant/10 rounded animate-pulse" />
                          ) : (
                            <span className="text-xs font-bold text-on-surface tabular-nums">${totalMateriales.toLocaleString("es-AR")}</span>
                          )}
                        </div>
                      </div>
                    </div>

                      {pdfError && (
                        <p className="text-xs font-medium text-error text-center mt-2">
                          {pdfError}
                        </p>
                      )}

                      {job.estado === "borrador" && (
                        <div className="mt-3 flex flex-col gap-2">
                          <button
                            type="button"
                            disabled={isPdfBusy || generatingAction !== null}
                            onClick={handleVerPDF}
                            className="w-full py-3.5 rounded-xl font-bold text-body-sm tap-press flex items-center justify-center gap-2 bg-primary text-on-primary md:hover:bg-primary-dark disabled:opacity-50 cursor-pointer"
                          >
                            {pdfAction === "download" || generatingAction === "emitir" ? (
                              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.5} />
                            ) : (
                              <FileDown className="w-4 h-4" strokeWidth={2.5} />
                            )}
                            Generar presupuesto
                          </button>
                          <button
                            type="button"
                            disabled={isPdfBusy}
                            onClick={() => handleCompartirWhatsApp()}
                            className="w-full py-3 rounded-xl font-semibold text-body-sm tap-press flex items-center justify-center gap-2 bg-surface-container-high text-on-surface md:hover:bg-surface-container-highest disabled:opacity-50 cursor-pointer"
                          >
                            {pdfAction === "share" ? (
                              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.25} />
                            ) : (
                              <Share2 className="w-4 h-4" strokeWidth={2.25} />
                            )}
                            Compartir por WhatsApp
                          </button>
                        </div>
                      )}

                      {job.estado === "presupuestado" && (
                        <div className="mt-3 flex flex-col gap-2">
                          <button
                            type="button"
                            disabled={marcarPagadoMutation.isPending}
                            onClick={async () => {
                              const totalCobrado = cobros.reduce((s, c) => s + c.monto_cobrado, 0);
                              const restante = Math.max(0, presupuestoTotal - totalCobrado);
                              await marcarPagadoMutation.mutateAsync({
                                trabajoId: job.id,
                                montoRestante: restante,
                              });
                            }}
                            className="w-full py-3.5 rounded-xl font-bold text-body-sm tap-press flex items-center justify-center gap-2 bg-primary/10 text-primary md:hover:bg-primary/20 disabled:opacity-50 cursor-pointer"
                          >
                            {marcarPagadoMutation.isPending ? (
                              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.5} />
                            ) : (
                              <CheckCircle className="w-4 h-4" strokeWidth={2.5} />
                            )}
                            {marcarPagadoMutation.isPending ? "Procesando..." : "Marcar como Pagado"}
                          </button>
                          <button
                            type="button"
                            disabled={isPdfBusy}
                            onClick={() => handleCompartirWhatsApp()}
                            className="w-full py-3 rounded-xl font-semibold text-body-sm tap-press flex items-center justify-center gap-2 bg-surface-container-high text-on-surface md:hover:bg-surface-container-highest disabled:opacity-50 cursor-pointer"
                          >
                            {pdfAction === "share" ? (
                              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.25} />
                            ) : (
                              <Share2 className="w-4 h-4" strokeWidth={2.25} />
                            )}
                            Compartir por WhatsApp
                          </button>
                        </div>
                      )}
                  </div>
                </div>
              </div>

              {/* Item 3: Summary Cards (Left column on desktop, 3rd on mobile) */}
              <div className="order-3 lg:col-start-1 mt-4">
                <JobSummaryCards jobId={job.id} from={from} pushHistory={pushHistory} />
              </div>

              {/* Item 4: Task List (Left column on desktop, 4th on mobile) */}
              <div className="order-4 lg:col-start-1 mt-1 md:mt-4">
                <TaskList jobId={job.id} isJobPaid={job.estado === "pagado"} onSelectTask={handleTaskSelect} />
              </div>
            </>
          )}
        </div>
      </div>

      <EmitPdfDialog
        show={showPdfDialog}
        onClose={() => setShowPdfDialog(false)}
        generatingAction={generatingAction}
        onGuardar={handleGuardarPdf}
        onEmitir={handleEmitPresupuesto}
      />
      {showPreviewModal && previewData && (
        <PDFPreviewModal
          data={previewData}
          onCancel={() => { setShowPreviewModal(false); setPreviewData(null); }}
          onDownload={handleDownloadWithParams}
          onShare={handleCompartirWhatsApp}
          downloading={pdfAction === "download"}
          sharing={pdfAction === "share"}
        />
      )}
      {sentToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[70] flex items-center gap-3 px-4 py-2.5 rounded-full bg-on-surface text-surface shadow-lg text-xs font-medium whitespace-nowrap"
        >
          <CheckCircle className="w-4 h-4 text-primary shrink-0" />
          <span>
            {sentToast.wasDraft
              ? "Presupuesto marcado como enviado"
              : "Presupuesto compartido"}
          </span>
          {sentToast.wasDraft && (
            <button
              type="button"
              onClick={async () => {
                setSentToast(null);
                try {
                  setPdfError(null);
                  await revertirABorradorMutation.mutateAsync(job.id);
                } catch (err) {
                  setPdfError(err instanceof Error ? err.message : "No se pudo volver a borrador");
                }
              }}
              className="font-bold text-primary-container hover:underline cursor-pointer"
            >
              Deshacer
            </button>
          )}
          <button
            type="button"
            aria-label="Cerrar notificación"
            onClick={() => setSentToast(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      <ConfirmDialog />
    </div>
  );
}
