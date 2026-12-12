"use client";

import { useState, useDeferredValue } from "react";
import { useRouter } from "next/navigation";
import { GridList, GridListItem } from "react-aria-components";
import { Briefcase, Search, ChevronRight, MapPin } from "lucide-react";
import { NavBar } from "@/components/ui/nav-bar";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { jobsService_getPaginated } from "@/features/trabajos/actions/jobs.actions";
import { Job } from "@/types";
import { useServerPagination } from "@/hooks/use-server-pagination";
import { useDebounce } from "@/hooks/use-debounce";
import { PaginationButtons } from "@/components/ui/pagination-buttons";
import { QueryState } from "@/components/ui/query-state";
import { formatCurrency } from "@/lib/utils";

const STATUS_LABELS: Record<string, string> = {
  borrador: "Borrador",
  presupuestado: "Presupuestado",
  pagado: "Pagado",
};

export function JobList({ initialData }: { initialData?: { data: Job[]; total: number } }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const deferredSearch = useDeferredValue(debouncedSearch);
  const pag = useServerPagination(12);

  const jobsQuery = useQuery({
    queryKey: ["jobs", "paginated", pag.currentPage, pag.pageSize, deferredSearch],
    queryFn: () =>
      jobsService_getPaginated(pag.currentPage, pag.pageSize, deferredSearch || undefined),
    placeholderData: keepPreviousData,
    initialData:
      pag.currentPage === 1 && !deferredSearch && initialData ? initialData : undefined,
  });

  const total = jobsQuery.data?.total ?? jobsQuery.data?.data.length ?? 0;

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
            pag.goToPage(1);
          }}
          placeholder="Buscar por descripción, dirección o cliente..."
          className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-2xl bg-surface text-base text-on-surface placeholder:text-on-surface-variant shadow-[0_2px_10px_rgba(0,0,0,0.03)] focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
        />
      </div>

      {/* Content */}
      <QueryState
        query={jobsQuery}
        isEmpty={(data) => data.data.length === 0}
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
              items={data.data}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 outline-none"
            >
              {(job) => (
                <GridListItem
                  id={job.id}
                  textValue={job.titulo}
                  href={`/trabajos/${job.id}`}
                  className="group relative flex flex-col justify-between gap-3 p-4 rounded-2xl bg-surface shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.25)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.07)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all cursor-pointer"
                >
                  <div className="flex flex-col gap-1">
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
                      {job.created_at
                        ? new Date(job.created_at).toLocaleDateString("es-AR", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : ""}
                    </span>
                    <span className="text-base font-bold text-on-surface tabular-nums">
                      {formatCurrency(job.total_estimado || job.presupuesto || 0)}
                    </span>
                  </div>
                </GridListItem>
              )}
            </GridList>

            {data.total > pag.pageSize && (
              <div className="pt-2">
                <PaginationButtons
                  currentPage={pag.currentPage}
                  totalPages={Math.ceil(data.total / pag.pageSize)}
                  totalItems={data.total}
                  pageSize={pag.pageSize}
                  onPageChange={pag.goToPage}
                />
              </div>
            )}
          </>
        )}
      </QueryState>
      </div>
    </div>
  );
}
