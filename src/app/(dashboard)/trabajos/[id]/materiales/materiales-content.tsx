"use client";

import React from "react";
import { notFound, useRouter, useSearchParams } from "next/navigation";
import { useNavigationHistory } from "@/hooks/use-navigation-history";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import type { Job } from "@/types";
import { NavBar } from "@/components/ui/nav-bar";
import { MaterialList } from "../components/material-list";
import { getBackUrl } from "./navigation";
import { MaterialesSkeleton } from "./materiales-skeleton";

interface MaterialesPageInnerProps {
  id: string;
}

export function MaterialesContent({ id }: MaterialesPageInnerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from");
  const { popHistory } = useNavigationHistory();
  const { data: job, isLoading } = useQuery({
    queryKey: ["jobs", id],
    queryFn: ({ signal }) => apiGet<Job | null>(`/api/trabajos/${id}`, signal),
  });

  if (isLoading) {
    return <MaterialesSkeleton />;
  }

  if (!job) {
    notFound();
  }

  const backUrl = getBackUrl(from, job.id, job.cliente_id);

  return (
    <div className="relative w-full min-h-screen bg-transparent">

      <NavBar
        title="Materiales"
        subtitle={job.titulo}
        backLabel="Volver"
        onBack={() => router.push(popHistory(backUrl))}
      />

      <div className="relative flex-1 px-4 py-4 pb-28 md:px-8 md:py-6 md:pb-12 max-w-4xl mx-auto w-full space-y-6">
        <MaterialList jobId={job.id} />
      </div>
    </div>
  );
}
