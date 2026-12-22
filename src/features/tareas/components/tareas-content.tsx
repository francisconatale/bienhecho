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

      <div className="flex-1 container-page px-4 md:px-10 pt-4 md:pt-5 pb-24 md:pb-12 space-y-6">
        {isLoading ? (
          <TareasListSkeleton showFilters={!isSpecialized} />
        ) : (
          <div className="flex flex-col w-full space-y-6">
            <TareasFilter
              filter={filter}
              setFilter={(next) => {
                setFilter(next);
                if (next === "completadas" && isSpecialized) {
                  setCategory("resumen");
                }
              }}
              pendingCount={pendingCount}
              completedCount={completedCount}
            />

            <TareasList
              groupedTasks={groupedTasks}
              categoryCounts={categoryCounts}
              filter={filter}
              category={category}
              setCategory={setCategory}
              onToggle={toggleTask}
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
