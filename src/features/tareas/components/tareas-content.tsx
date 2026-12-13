"use client";

import { NavBar } from "@/components/ui/nav-bar";
import { useTareas } from "../hooks/use-tareas";
import { TareasFilter } from "./tareas-filter";
import { TareasList } from "./tareas-list";
import { TareasListSkeleton } from "./tareas-skeleton";
import { TareasInitialData } from "../hooks/use-tareas";

export function TareasContent({ initialData }: { initialData?: TareasInitialData }) {
  const {
    isLoading,
    isViewLoading,
    filter,
    setFilter,
    category,
    setCategory,
    pendingCount,
    completedCount,
    categoryCounts,
    groupedTasks,
    toggleTask,
    deleteTask,
    pendingId,
    ConfirmDialog,
    pag,
  } = useTareas(initialData);

  const isSpecialized = category !== "resumen";
  const specializedTitle = category === "alta" ? "Tareas para Hoy (Urgentes)" 
    : category === "media" ? "Tareas Próximamente (Media)" 
    : "Tareas Sin Apuro (Baja)";

  return (
    <>
      <NavBar
        title={isSpecialized ? specializedTitle : "Tareas"}
        subtitle={isSpecialized ? undefined : "Gestión y seguimiento de tareas operativas."}
        backLabel="Tareas"
        onBack={isSpecialized ? () => setCategory("resumen") : undefined}
      />

      <div className="flex-1 w-full max-w-[1400px] mx-auto px-4 md:px-10 xl:px-16 py-4 md:py-6 pb-24 md:pb-10 space-y-6">
        {isLoading ? (
          <TareasListSkeleton showFilters={!isSpecialized} />
        ) : (
          <div className="flex flex-col w-full space-y-6">
            {!isSpecialized && (
              <TareasFilter
                filter={filter}
                setFilter={setFilter}
                pendingCount={pendingCount}
                completedCount={completedCount}
              />
            )}

            <TareasList
              groupedTasks={groupedTasks}
              categoryCounts={categoryCounts}
              filter={filter}
              category={category}
              setCategory={setCategory}
              onToggle={toggleTask}
              onTogglePriority={async () => {}}
              onDelete={deleteTask}
              pendingId={pendingId}
              pag={pag}
              isLoading={isViewLoading}
            />
          </div>
        )}
      </div>
      <ConfirmDialog />
    </>
  );
}
