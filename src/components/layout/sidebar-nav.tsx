"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  CheckSquare,
  Settings,
  Plus,
  ChevronsUpDown,
} from "lucide-react";

interface SidebarItemProps {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  active?: boolean;
}

function SidebarItem({ label, href, icon: Icon, active }: SidebarItemProps) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13.5px] transition-colors ${
        active
          ? "bg-primary-container text-on-primary-container font-medium"
          : "text-on-surface-variant hover:bg-surface-variant hover:text-on-surface font-normal"
      }`}
    >
      <Icon
        className={`w-4 h-4 shrink-0 ${
          active ? "text-on-primary-container" : "text-on-surface-variant"
        }`}
      />
      <span>{label}</span>
    </Link>
  );
}

export function SidebarNav() {
  const pathname = usePathname();

  if (pathname === "/landing") {
    return null;
  }

  const isDashboardActive =
    pathname === "/dashboard" || pathname.startsWith("/presupuestos/");
  const isClientesActive = pathname.startsWith("/clientes");
  const isTrabajosActive =
    pathname.startsWith("/trabajos") && !pathname.includes("/tareas");
  const isTareasActive =
    pathname.startsWith("/tareas") || pathname.includes("/tareas/");
  const isAjustesActive = pathname.startsWith("/ajustes");

  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 bg-surface-container border-r border-outline p-3 justify-between select-none">
      <div className="flex flex-col gap-3">
        {/* Workspace Brand Pill */}
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-surface border border-outline shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-outline-variant transition-colors"
        >
          <div className="w-6 h-6 flex items-center justify-center shrink-0">
            <Image
              src="/icon.svg"
              alt="Bien Hecho Logo"
              width={24}
              height={24}
            />
          </div>
          <span className="font-semibold text-[14px] tracking-tight text-on-surface truncate">
            Bien Hecho
          </span>
        </Link>

        {/* Primary Action Pill */}
        <Link
          href="/trabajos"
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-surface border border-outline text-[13.5px] font-medium text-on-surface hover:bg-surface-variant hover:border-outline-variant transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
        >
          <Plus className="w-4 h-4 text-on-surface-variant" />
          <span>Nuevo trabajo</span>
        </Link>

        {/* Navigation Links */}
        <nav aria-label="Navegación principal" className="flex flex-col gap-0.5 mt-1">
          <SidebarItem
            label="Dashboard"
            href="/dashboard"
            icon={LayoutDashboard}
            active={isDashboardActive}
          />
          <SidebarItem
            label="Clientes"
            href="/clientes"
            icon={Users}
            active={isClientesActive}
          />
          <SidebarItem
            label="Trabajos"
            href="/trabajos"
            icon={Briefcase}
            active={isTrabajosActive}
          />
          <SidebarItem
            label="Tareas"
            href="/tareas"
            icon={CheckSquare}
            active={isTareasActive}
          />
          <SidebarItem
            label="Ajustes"
            href="/ajustes"
            icon={Settings}
            active={isAjustesActive}
          />
        </nav>
      </div>

      {/* Bottom Account Card */}
      <Link
        href="/ajustes"
        className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-surface border border-outline hover:border-outline-variant transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-full bg-primary text-on-primary text-xs font-semibold flex items-center justify-center shrink-0">
            BH
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[12.5px] font-medium text-on-surface truncate">
              Mi cuenta
            </span>
            <span className="text-[11px] text-on-surface-variant truncate">
              Configuración
            </span>
          </div>
        </div>
        <ChevronsUpDown className="w-3.5 h-3.5 text-on-surface-variant shrink-0" />
      </Link>
    </aside>
  );
}
