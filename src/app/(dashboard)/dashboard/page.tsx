import type { Metadata } from "next";
import { DashboardContent } from "../dashboard-content";

import { jobsService_getDashboardStats, jobsService_getPaginated } from "@/features/trabajos/actions/jobs.actions";
import { profileService_get } from "@/features/perfil/actions/profile.actions";
import { alertsService_getDashboardAlerts } from "@/actions/alerts.actions";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Vista general de tus trabajos, clientes y actividad reciente",
};

export default async function DashboardPage() {
  const [
    stats,
    paginatedData,
    profile,
    alerts
  ] = await Promise.all([
    jobsService_getDashboardStats(),
    jobsService_getPaginated(1, 5, ""),
    profileService_get(),
    alertsService_getDashboardAlerts(),
  ]);

  const initialData = {
    stats,
    paginatedData,
    profile,
    alerts,
  };

  return <DashboardContent initialData={initialData} />;
}
