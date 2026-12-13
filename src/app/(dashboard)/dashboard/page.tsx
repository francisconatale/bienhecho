import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardContent } from "../dashboard-content";
import { DashboardSkeleton } from "../components/dashboard-skeleton";

import { jobsService_getDashboardStats, jobsService_getPaginated } from "@/features/trabajos/actions/jobs.actions";
import { profileService_get } from "@/features/perfil/actions/profile.actions";
import { alertsService_getDashboardAlerts } from "@/actions/alerts.actions";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Vista general de tus trabajos, clientes y actividad reciente",
};

async function DashboardData() {
  const [stats, paginatedData, profile, alerts] = await Promise.all([
    jobsService_getDashboardStats(),
    jobsService_getPaginated(1, 5, ""),
    profileService_get(),
    alertsService_getDashboardAlerts(),
  ]);

  return (
    <DashboardContent
      initialData={{
        stats,
        paginatedData,
        profile,
        alerts,
      }}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardData />
    </Suspense>
  );
}
