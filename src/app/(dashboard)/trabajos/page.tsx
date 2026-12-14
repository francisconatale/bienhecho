import type { Metadata } from "next";
import { Suspense } from "react";
import { JobList } from "@/features/trabajos/components/job-list";
import { TrabajosSkeleton } from "@/features/trabajos/components/trabajos-skeleton";
import { jobsService_getPaginated } from "@/features/trabajos/actions/jobs.actions";

export const metadata: Metadata = {
  title: "Trabajos",
  description: "Gestioná tus proyectos y presupuestos activos",
};

async function TrabajosData() {
  const initialData = await jobsService_getPaginated(1, 20, "", "activos");
  return <JobList initialData={initialData} />;
}

export default function TrabajosPage() {
  return (
    <div className="flex-1 min-h-0 flex flex-col w-full">
      <Suspense fallback={<TrabajosSkeleton />}>
        <TrabajosData />
      </Suspense>
    </div>
  );
}
