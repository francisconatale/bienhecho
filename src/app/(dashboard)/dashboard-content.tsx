"use client";

import { useDashboard } from "./hooks/use-dashboard";
import { ActionsList } from "./components/actions-list";
import { AlertsList } from "./components/alerts-list";
import { ActivityList } from "./components/activity-list";
import { StatCards } from "./components/stat-cards";
import { NavBar } from "@/components/ui/nav-bar";
import { DashboardSkeleton } from "./components/dashboard-skeleton";

import { DashboardInitialData } from "./hooks/use-dashboard";

export function DashboardContent({ initialData }: { initialData?: DashboardInitialData }) {
  const {
    isLoading,
    stats,
    recentJobs,
    profile,
    alerts,
  } = useDashboard(initialData);

  const displayName = profile?.nombre || "";

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <>
      <NavBar
        title="Dashboard"
        subtitle={displayName ? `¡Hola, ${displayName}!` : undefined}
      />
      <div className="flex flex-col px-4 md:px-10 xl:px-16 pt-4 md:pt-6 pb-28 md:pb-16 gap-5 md:gap-8 container-wide">
          <div className="hidden md:flex md:items-center md:justify-between">
            <ActionsList />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-8 items-start">
            <div className={`${alerts.length > 0 ? "lg:col-span-8" : "lg:col-span-12"} flex flex-col gap-5 md:gap-8`}>
              <StatCards stats={stats} row />
              <div className="lg:hidden">
                <AlertsList alerts={alerts} />
              </div>
              <ActivityList jobs={recentJobs} />
            </div>

            {alerts.length > 0 && (
              <div className="hidden lg:block lg:col-span-4">
                <AlertsList alerts={alerts} />
              </div>
            )}
          </div>
        </div>
    </>
  );
}
