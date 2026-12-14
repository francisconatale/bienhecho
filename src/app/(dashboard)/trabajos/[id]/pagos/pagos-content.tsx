"use client";

import React from "react";
import { notFound, useRouter } from "next/navigation";
import { useNavigationHistory } from "@/hooks/use-navigation-history";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import type { Job } from "@/types";
import { NavBar } from "@/components/ui/nav-bar";
import { PaymentsDashboard } from "../components/payments-dashboard";
import { QueryState } from "@/components/ui/query-state";
import { PagosSkeleton } from "./pagos-skeleton";

interface PagosContentProps {
  id: string;
}

export function PagosContent({ id }: PagosContentProps) {
  const router = useRouter();
  const { popHistory } = useNavigationHistory();
  const jobQuery = useQuery({
    queryKey: ["jobs", id],
    queryFn: ({ signal }) => apiGet<Job | null>(`/api/trabajos/${id}`, signal),
  });

  return (
    <QueryState query={jobQuery} skeleton={<PagosSkeleton />}>
      {(job) => {
        if (!job) {
          notFound();
        }

        return (
          <div className="relative w-full min-h-screen bg-background">

      <NavBar
        title="Cuentas a Cobrar"
        subtitle={job.titulo}
        backLabel="Volver"
        onBack={() => router.push(popHistory(`/trabajos/${id}`))}
      />

      <div className="relative flex-1 px-4 py-4 pb-28 md:px-8 md:py-6 md:pb-12 max-w-4xl mx-auto w-full space-y-6">
        <div className="relative">
          <PaymentsDashboard jobId={job.id} />
        </div>
      </div>
    </div>
        );
      }}
    </QueryState>
  );
}
