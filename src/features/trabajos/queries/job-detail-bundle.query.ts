import type { QueryClient } from "@tanstack/react-query";
import { jobsService_getDetailBundle } from "@/features/trabajos/actions/jobs.actions";

export async function fetchAndSeedJobDetailBundle(queryClient: QueryClient, jobId: string) {
  const bundle = await jobsService_getDetailBundle(jobId);
  queryClient.setQueryData(["jobs", jobId], bundle.job);
  queryClient.setQueryData(["tasks", jobId], bundle.tasks);
  queryClient.setQueryData(["cobros", jobId], bundle.cobros);
  queryClient.setQueryData(["materials", jobId], bundle.materials);
  return bundle;
}
