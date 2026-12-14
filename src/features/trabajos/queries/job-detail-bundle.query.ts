import type { QueryClient } from "@tanstack/react-query";
import type { JobDetailBundle } from "@/features/trabajos/services/jobs.service";
import { apiGet } from "@/lib/api-client";

export async function fetchAndSeedJobDetailBundle(queryClient: QueryClient, jobId: string) {
  const bundle = await apiGet<JobDetailBundle>(`/api/trabajos/${jobId}/bundle`);
  queryClient.setQueryData(["jobs", jobId], bundle.job);
  queryClient.setQueryData(["tasks", jobId], bundle.tasks);
  queryClient.setQueryData(["cobros", jobId], bundle.cobros);
  queryClient.setQueryData(["materials", jobId], bundle.materials);
  return bundle;
}
