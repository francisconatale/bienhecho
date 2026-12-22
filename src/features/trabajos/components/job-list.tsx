"use client";

import { useState, useDeferredValue, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { GridList, GridListItem } from "react-aria-components";
import { Briefcase, ChevronRight, MapPin } from "lucide-react";
import { NavBar } from "@/components/ui/nav-bar";
import { useInfiniteQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { fetchAndSeedJobDetailBundle } from "@/features/trabajos/queries/job-detail-bundle.query";
import { Job } from "@/types";
import { useDebounce } from "@/hooks/use-debounce";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/input";
import { QueryState } from "@/components/ui/query-state";
import { Modal } from "@/components/ui/modal";
import { JobForm } from "./job-form";
import type { JobStatusFilter } from "@/features/trabajos/services/jobs.service";
import { formatCurrency, formatDateAR } from "@/lib/utils";

const STATUS_LABELS: Record<string, string> = {
  borrador: "Borrador",
  presupuestado: "Presupuestado",
  pagado: "Pagado",
};

const STATUS_BADGE_STYLES: Record<string, string> = {
  borrador: "bg-surface-container-high text-on-surface-variant",
  presupuestado: "bg-warning-container text-on-warning-container",
  pagado: "bg-success-container text-on-success-container",
};

const STATUS_TABS: { value: JobStatusFilter; label: string }[] = [
  { value: "activos", label: "Activos" },
  { value: "pagados", label: "Pagados" },
  { value: "todos", label: "Todos" },
];

export function JobList({ initialData }: { initialData?: { data: Job[]; total: number } }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<JobStatusFilter>("activos");
  const [isAdding, setIsAdding] = useState(false);
  const debouncedSearch = useDebounce(search, 300);
  const deferredSearch = useDeferredValue(debouncedSearch);
  const effectiveStatus: JobStatusFilter = deferredSearch.trim() ? "todos" : statusFilter;
  const activeTab: JobStatusFilter = search.trim() ? "todos" : statusFilter;
  const pageSize = 20;

  const jobsQuery = useInfiniteQuery({
    queryKey: ["jobs", "paginated", pageSize, deferredSearch, effectiveStatus],
    queryFn: async ({ pageParam, signal }) => {
      const params = new URLSearchParams({
        page: String(pageParam),
        pageSize: String(pageSize),
        status: effectiveStatus,
      });
      if (deferredSearch) params.set("filter", deferredSearch);
      const res = await fetch(`/api/trabajos?${params.toString()}`, { signal });
      if (!res.ok) throw new Error("No se pudieron cargar los trabajos");
      return res.json() as Promise<{ data: Job[]; total: number }>;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.data.length, 0);
      return loaded < lastPage.total ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    initialData:
      !deferredSearch && effectiveStatus === "activos" && initialData
        ? { pages: [initialData], pageParams: [1] }
        : undefined,
  });

  // Seed individual job cache entries for instant detail navigation while refreshing full client info in background.
  useEffect(() => {
    if (!jobsQuery.data?.pages) return;
    for (const page of jobsQuery.data.pages) {
      for (const job of page.data) {
        if (!queryClient.getQueryData(["jobs", job.id])) {
          queryClient.setQueryData(["jobs", job.id], job, { updatedAt: 0 });
        }
      }
    }
  }, [jobsQuery.data, queryClient]);

  const prefetchJobDetail = useCallback(
    (jobId: string) => {
      void queryClient.prefetchQuery({
        queryKey: ["job-detail-bundle", jobId],
        queryFn: () => fetchAndSeedJobDetailBundle(queryClient, jobId),
      });
    },
    [queryClient]
  );

  const loadMoreRef = useInfiniteScroll({
    hasNextPage: !!jobsQuery.hasNextPage,
    isFetchingNextPage: jobsQuery.isFetchingNextPage,
    fetchNextPage: jobsQuery.fetchNextPage,
  });

  const total = jobsQuery.data?.pages[0]?.total ?? 0;

  return (
    <div className="flex flex-col flex-1 w-full">
      <NavBar
        title="Trabajos"
        subtitle={`${total} ${total === 1 ? "trabajo" : "trabajos"} registrados`}
        actionLabel="+"
        actionAriaLabel="Nuevo trabajo"
        onAction={() => setIsAdding(true)}
      />

      <div className="flex flex-col flex-1 container-page px-4 md:px-10 pt-3 md:pt-5 pb-20 md:pb-12 gap-4 md:gap-6">

      {/* Search bar + status filter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <SearchInput
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
          }}
          onClear={() => setSearch("")}
          placeholder="Buscar por descripción, dirección o cliente..."
          containerClassName="w-full sm:max-w-md"
        />

        <div
          role="tablist"
          aria-label="Filtrar por estado"
          className="inline-flex items-center p-1 rounded-2xl bg-surface-container self-start sm:self-auto shrink-0"
        >
          {STATUS_TABS.map((tab) => {
            const active = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.value)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer focus-ring ${
                  active
                    ? "bg-surface text-on-surface shadow-card"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <QueryState
        query={jobsQuery}
        isEmpty={(data) => data.pages.every((p) => p.data.length === 0)}
        skeleton={
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-36 p-4 rounded-2xl border border-outline/30 bg-surface/50 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="h-4 w-3/5 rounded-md bg-surface-container-high" />
                    <div className="h-5 w-20 rounded-full bg-surface-container-high" />
                  </div>
                  <div className="h-3 w-2/5 rounded-md bg-surface-container" />
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-outline/20">
                  <div className="h-3 w-20 rounded-md bg-surface-container" />
                  <div className="h-4 w-14 rounded-md bg-surface-container-high" />
                </div>
              </div>
            ))}
          </div>
        }
        empty={
          <div className="flex-1 flex flex-col items-center justify-center py-16 px-6 text-center rounded-2xl border border-dashed border-outline bg-surface-container/50">
            <Briefcase className="w-12 h-12 text-on-surface-variant/30 mb-4" strokeWidth={1.5} />
            <h3 className="text-base font-semibold text-on-surface mb-1">
              {search
                ? "No se encontraron trabajos"
                : statusFilter === "pagados"
                  ? "Todavía no tenés trabajos pagados"
                  : statusFilter === "activos"
                    ? "No tenés trabajos activos"
                    : "Todavía no tenés trabajos"}
            </h3>
            <p className="text-sm text-on-surface-variant max-w-xs">
              {search
                ? "Probá con otro término de búsqueda."
                : statusFilter === "pagados"
                  ? "Cuando marques un trabajo como pagado va a aparecer acá."
                  : "Creá tu primer trabajo para empezar a presupuestar."}
            </p>
          </div>
        }
      >
        {(data) => (
          <>
            <GridList
              aria-label="Lista de trabajos"
              layout="grid"
              items={data.pages.flatMap((p) => p.data)}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 outline-none"
            >
              {(job) => (
                <GridListItem
                  id={job.id}
                  textValue={job.titulo}
                  href={`/trabajos/${job.id}`}
                  className="group relative flex flex-col justify-between gap-3 p-4 surface-card tap-surface focus-ring md:hover:shadow-card-hover md:tap-press-subtle cursor-pointer"
                >
                  <div
                    className="flex flex-col gap-1"
                    onPointerEnter={() => prefetchJobDetail(job.id)}
                    onTouchStart={() => prefetchJobDetail(job.id)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-row-title font-semibold text-on-surface line-clamp-2 md:group-hover:text-primary transition-colors">
                        {job.titulo}
                      </h3>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label font-semibold shrink-0 ${
                          STATUS_BADGE_STYLES[job.estado] ?? "bg-primary-container text-on-primary-container"
                        }`}
                      >
                        {STATUS_LABELS[job.estado] ?? job.estado}
                      </span>
                    </div>
                    <p className="text-sm text-on-surface-variant truncate">
                      {job.clientes?.nombre || "Sin cliente"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-outline/40 text-xs">
                    <span className="text-on-surface-variant">
                      {job.created_at ? formatDateAR(job.created_at) : ""}
                    </span>
                    <span className="text-base font-bold text-on-surface tabular-nums">
                      {formatCurrency(job.total_estimado || job.presupuesto || 0)}
                    </span>
                  </div>
                </GridListItem>
              )}
            </GridList>

            {jobsQuery.hasNextPage && (
              <div ref={loadMoreRef} className="flex justify-center pt-2">
                <Button
                  variant="secondary"
                  onClick={() => jobsQuery.fetchNextPage()}
                  disabled={jobsQuery.isFetchingNextPage}
                  className="w-full sm:w-auto min-w-[200px]"
                >
                  {jobsQuery.isFetchingNextPage ? "Cargando..." : "Cargar más"}
                </Button>
              </div>
            )}
          </>
        )}
      </QueryState>
      </div>

      <Modal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        title="Nuevo trabajo"
      >
        <JobForm
          onCancel={() => setIsAdding(false)}
          onSuccess={(jobId) => {
            setIsAdding(false);
            router.push(`/trabajos/${jobId}`);
          }}
        />
      </Modal>
    </div>
  );
}
