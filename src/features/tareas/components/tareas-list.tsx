import { TareasEmpty } from "./tareas-empty";
import { PriorityTaskGroup } from "./priority-task-group";
import { TareaItem } from "./tarea-item";
import { TareasListSkeleton } from "./tareas-skeleton";
import type { FilterType, CategoryType } from "../hooks/use-tareas";
import { Button } from "@/components/ui/button";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";

interface TareasListProps {
  groupedTasks: {
    alta: any[];
    media: any[];
    baja: any[];
    completadas: any[];
  };
  categoryCounts: {
    alta: number;
    media: number;
    baja: number;
  };
  filter: FilterType;
  category: CategoryType;
  setCategory: (c: CategoryType) => void;
  onToggle: (taskId: string, current: boolean) => void;
  onDelete: (taskId: string) => void;
  pendingId?: string | null;
  pag: any;
  isLoading?: boolean;
}

export function TareasList({ groupedTasks, categoryCounts, filter, category, setCategory, onToggle, onDelete, pendingId, pag, isLoading = false }: TareasListProps) {
  const { alta, media, baja, completadas } = groupedTasks;
  const isResumen = category === "resumen";
  const activeTasks = category === "alta" ? alta : category === "media" ? media : baja;

  const loadMoreRef = useInfiniteScroll({
    hasNextPage: !!pag?.hasNextPage,
    isFetchingNextPage: !!pag?.isFetchingNextPage,
    fetchNextPage: () => pag?.fetchNextPage?.(),
  });

  if (isLoading) {
    return <TareasListSkeleton showFilters={false} />;
  }

  if (filter === "completadas") {
    if (completadas.length === 0) return <TareasEmpty filter={filter} />;
    return (
      <div className="w-full lg:max-w-4xl">
        <PriorityTaskGroup title="Completadas" tasks={completadas} onToggle={onToggle} onDelete={onDelete} pendingId={pendingId} />
      </div>
    );
  }

  const hasPending = categoryCounts.alta > 0 || categoryCounts.media > 0 || categoryCounts.baja > 0;
  if (!hasPending) {
    return <TareasEmpty filter={filter} />;
  }

  if (!isResumen) {
    if (activeTasks.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 px-4 border-2 border-dashed border-outline-variant/10 rounded-xl">
          <span className="text-on-surface-variant font-medium">No hay tareas en esta categoría.</span>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {pag.paginatedItems.map(task => (
            <div key={task.id} className="surface-card overflow-hidden h-full">
              <TareaItem task={task} onToggle={onToggle} onDelete={onDelete} pending={pendingId === task.id} />
            </div>
          ))}
        </div>
        {pag?.hasNextPage && (
          <div ref={loadMoreRef} className="flex justify-center pt-2 pb-8">
            <Button
              variant="secondary"
              onClick={() => pag.fetchNextPage()}
              disabled={pag.isFetchingNextPage}
              className="w-full sm:w-auto min-w-[200px]"
            >
              {pag.isFetchingNextPage ? "Cargando..." : "Cargar más"}
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[repeat(auto-fit,minmax(340px,1fr))] gap-5 lg:gap-6 items-start w-full" aria-live="polite">
      <PriorityTaskGroup title="Hoy" tasks={alta} totalCount={categoryCounts.alta} isResumen={isResumen} onViewAll={() => setCategory("alta")} onToggle={onToggle} onDelete={onDelete} pendingId={pendingId} />
      <PriorityTaskGroup title="Próximamente" tasks={media} totalCount={categoryCounts.media} isResumen={isResumen} onViewAll={() => setCategory("media")} onToggle={onToggle} onDelete={onDelete} pendingId={pendingId} />
      <PriorityTaskGroup title="Tareas a resolver" tasks={baja} totalCount={categoryCounts.baja} isResumen={isResumen} onViewAll={() => setCategory("baja")} onToggle={onToggle} onDelete={onDelete} pendingId={pendingId} />
    </div>
  );
}
