"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { NavBar } from "@/components/ui/nav-bar";
import { JobForm } from "@/features/trabajos/components/job-form";
import NuevoTrabajoLoading from "./loading";

function NuevoTrabajoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const clienteId = searchParams.get("clienteId") ?? "";

  return (
    <div className="relative w-full min-h-screen bg-background">
      <NavBar title="Nuevo trabajo" backLabel="Volver" onBack={() => router.back()} />
      <div className="relative flex-1 px-4 py-4 pb-28 md:px-8 md:py-6 md:pb-12 max-w-lg mx-auto w-full">
        <div className="surface-section p-5 md:p-6">
          <JobForm
            initialClienteId={clienteId}
            onCancel={() => router.back()}
            onSuccess={(jobId) => router.push(`/trabajos/${jobId}`)}
          />
        </div>
      </div>
    </div>
  );
}

export default function NuevoTrabajoPage() {
  return (
    <Suspense fallback={<NuevoTrabajoLoading />}>
      <NuevoTrabajoContent />
    </Suspense>
  );
}
