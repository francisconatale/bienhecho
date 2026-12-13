"use client";

import { useState, useDeferredValue, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { GridList, GridListItem } from "react-aria-components";
import { Briefcase, Search, ChevronRight, MapPin } from "lucide-react";
import { NavBar } from "@/components/ui/nav-bar";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { jobsService_getPaginated } from "@/features/trabajos/actions/jobs.actions";
import { tasksService_getByJobId } from "@/features/tareas/actions/tasks.actions";
import { cobrosService_getByJobId } from "@/features/finanzas/actions/cobros.actions";
import { Job } from "@/types";
import { useDebounce } from "@/hooks/use-debounce";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";
import { Button } from "@/components/ui/button";
import { QueryState } from "@/components/ui/query-state";
import { formatCurrency, formatDateAR } from "@/lib/utils";

const STATUS_LABELS: Record<string, string> = {
  borrador: "Borrador",
  presupuestado: "Presupuestado",
  pagado: "Pagado",
};

export function JobList({ initialData }: { initialData?: { data: Job[]; total: number } }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const deferredSearch = useDeferredValue(debouncedSearch);
  const pageSize = 20;

  const jobsQuery = useInfiniteQuery({
    queryKey: ["jobs", "paginated", pageSize, deferredSearch],
    queryFn: ({ pageParam }) =>
      jobsService_getPaginated(pageParam, pageSize, deferredSearch || undefined),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.data.length, 0);
      return loaded < lastPage.total ? allPages.length + 1 : undefined;
    },
    initialData:
      !deferredSearch && initialData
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
        queryKey: ["tasks", jobId],
        queryFn: () => tasksService_getByJobId(jobId),
      });
      void queryClient.prefetchQuery({
        queryKey: ["cobros", jobId],
        queryFn: () => cobrosService_getByJobId(jobId),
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
        onAction={() => router.push("/trabajos/nuevo")}
      />

      <div className="flex flex-col flex-1 w-full max-w-[1200px] mx-auto px-4 md:px-10 pt-3 md:pt-4 pb-20 md:pb-12 gap-4 md:gap-6">

      {/* Search bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
          }}
          placeholder="Buscar por descripción, dirección o cliente..."
          className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-2xl bg-surface text-base text-on-surface placeholder:text-on-surface-variant shadow-[0_2px_10px_rgba(0,0,0,0.03)] focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
        />
      </div>

      {/* Content */}
      <QueryState
        query={jobsQuery}
        isEmpty={(data) => data.pages.every((p) => p.data.length === 0)}
        skeleton={
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-36 rounded-2xl bg-surface border border-outline animate-pulse" />
            ))}
          </div>
        }
        empty={
          <div className="flex-1 flex flex-col items-center justify-center py-16 px-6 text-center rounded-2xl border border-dashed border-outline bg-surface-container/50">
            <Briefcase className="w-12 h-12 text-on-surface-variant/30 mb-4" strokeWidth={1.5} />
            <h3 className="text-base font-semibold text-on-surface mb-1">
              {search ? "No se encontraron trabajos" : "Todavía no tenés trabajos"}
            </h3>
            <p className="text-sm text-on-surface-variant max-w-xs">
              {search
                ? "Probá con otro término de búsqueda."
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
                  className="group relative flex flex-col justify-between gap-3 p-4 rounded-2xl bg-surface shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.25)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.07)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all cursor-pointer"
                >
                  <div
                    className="flex flex-col gap-1"
                    onPointerEnter={() => prefetchJobDetail(job.id)}
                    onTouchStart={() => prefetchJobDetail(job.id)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[15px] font-semibold text-on-surface truncate group-hover:text-primary transition-colors">
                        {job.clientes?.nombre || "Sin cliente"}
                      </h3>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary-container text-on-primary-container shrink-0">
                        {STATUS_LABELS[job.estado] ?? job.estado}
                      </span>
                    </div>
                    <p className="text-sm text-on-surface-variant line-clamp-2">
                      {job.titulo}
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
    </div>
  );
}
