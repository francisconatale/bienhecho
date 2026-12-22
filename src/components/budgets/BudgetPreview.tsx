import { useEffect, useMemo, useState } from "react";
import type { PDFData } from "@/features/trabajos/pdf/generate-budget";
import type { PDFParams } from "@/features/trabajos/pdf/types";
import { derivePDFColors } from "@/features/trabajos/pdf/derivePDFColors";
import { createColorStrategy } from "@/features/trabajos/pdf/color-strategies";
import {
  BUDGET_STYLE,
  buildTasksList,
  buildMaterialsList,
  paginateBudgetItems,
  type LayoutItem,
} from "@/features/trabajos/pdf/budget-layout";

interface BudgetPreviewProps {
  data: Pick<PDFData, "client" | "job" | "tasks" | "materiales" | "userProfile">;
  params: PDFParams;
  activePage?: number;
  onPageCountChange?: (count: number) => void;
}

export function BudgetPreview({
  data,
  params,
  activePage,
  onPageCountChange,
}: BudgetPreviewProps) {
  const colors = derivePDFColors(params.primaryColor);
  const strategy = createColorStrategy(params.primaryColor, params.secondaryColor);
  const rgb = (c: [number, number, number]) => `rgb(${c[0]},${c[1]},${c[2]})`;
  const rgba = (c: [number, number, number], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  const { client, job, tasks, materiales, userProfile } = data;
  const tasksItems = useMemo(() => buildTasksList(tasks), [tasks]);
  const materialsItems = useMemo(() => buildMaterialsList(materiales), [materiales]);
  const finalTotal = useMemo(
    () => [...tasksItems, ...materialsItems].reduce((acc, i) => acc + i.total, 0),
    [tasksItems, materialsItems]
  );

  const senderName = userProfile.company || userProfile.name || "Sin nombre";
  const invoiceId = job.id ? job.id.substring(0, 6).toUpperCase() : "000000";
  const dateStr = new Date().toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const hasLogo = !!userProfile.logo_url;

  const senderInfoLines = [
    userProfile.address,
    userProfile.phone,
    userProfile.cuit,
    userProfile.matricula,
  ].filter(Boolean).length;

  const clientInfoLines = [client.direccion, client.telefono].filter(Boolean).length;

  const pages = useMemo(
    () =>
      paginateBudgetItems(tasksItems, materialsItems, {
        senderInfoLines,
        clientInfoLines,
        hasObservations: Boolean(job.descripcion),
        observationText: job.descripcion,
      }),
    [tasksItems, materialsItems, senderInfoLines, clientInfoLines, job.descripcion]
  );

  useEffect(() => {
    onPageCountChange?.(pages.length);
  }, [pages.length, onPageCountChange]);

  const logoSize = Math.round(30 * params.logoScale);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const renderRows = (items: LayoutItem[]) =>
    items.map((item, i) => (
      <div
        key={`${item.desc}-${i}`}
        style={{ backgroundColor: i % 2 === 1 ? rgba(colors.primary, BUDGET_STYLE.zebraAlpha) : "transparent" }}
        className="flex items-center py-[3px]"
      >
        <div className="flex-1 min-w-0 px-1.5">
          <div style={{ color: rgb(colors.onSurface) }} className="text-[9.5px] leading-tight">
            {item.desc}
          </div>
        </div>
        <div style={{ color: rgb(colors.onSurfaceVariant) }} className="text-[8.5px] text-right w-10 shrink-0 px-1 tabular-nums">
          {item.qty} un.
        </div>
        <div style={{ color: rgb(colors.onSurfaceVariant) }} className="text-[8.5px] text-right w-14 shrink-0 px-1 tabular-nums">
          ${item.unitPrice.toLocaleString("es-AR")}
        </div>
        <div style={{ color: rgb(colors.onSurface) }} className="text-[9.5px] font-bold text-right w-16 shrink-0 px-1.5 tabular-nums">
          ${item.total.toLocaleString("es-AR")}
        </div>
      </div>
    ));

  const renderTableHeader = (label: string) => (
    <div
      style={{
        backgroundColor: rgb(colors.primary),
        color: rgb(colors.onPrimary),
      }}
      className="flex items-center text-[7px] font-bold tracking-wider uppercase"
    >
      <div
        className="flex-1 px-1.5 py-1 border-r"
        style={{ borderColor: rgba(colors.onPrimary, BUDGET_STYLE.headerDividerAlpha) }}
      >
        {label}
      </div>
      <div
        className="w-10 text-right px-1 py-1 border-r shrink-0"
        style={{ borderColor: rgba(colors.onPrimary, BUDGET_STYLE.headerDividerAlpha) }}
      >
        CANT.
      </div>
      <div
        className="w-14 text-right px-1 py-1 border-r shrink-0"
        style={{ borderColor: rgba(colors.onPrimary, BUDGET_STYLE.headerDividerAlpha) }}
      >
        P. UNIT
      </div>
      <div className="w-16 text-right px-1.5 py-1 shrink-0">TOTAL</div>
    </div>
  );

  const visiblePages = activePage ? pages.filter((p) => p.pageNumber === activePage) : pages;

  return (
    <div className="flex flex-col items-center justify-center">
      {visiblePages.map((page) => (
        <div
          key={page.pageNumber}
          className="h-[min(62vh,580px)] w-auto max-w-full aspect-[210/297] bg-white text-[#1A3020] rounded-lg border border-outline-variant/25 shadow-sm overflow-hidden flex flex-col"
        >
          {/* Header on page 1 only */}
          {page.pageNumber === 1 && (
            <div
              style={{ background: strategy.cssHeaderBackground }}
              className="relative px-4 py-3 min-h-[62px] overflow-hidden shrink-0"
            >
              {hasLogo && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  {logoError || !logoLoaded ? (
                    <div
                      style={{ width: logoSize, height: logoSize }}
                      className="rounded-md bg-white/20 flex items-center justify-center text-white/50 text-[9px] font-bold"
                    >
                      {logoError ? "—" : "..."}
                    </div>
                  ) : null}
                  <img
                    src={userProfile.logo_url}
                    alt="Logo"
                    style={{ width: logoSize, height: logoSize }}
                    className={`rounded-md object-contain bg-white/10 ${logoLoaded ? "block" : "hidden"}`}
                    onLoad={() => setLogoLoaded(true)}
                    onError={() => setLogoError(true)}
                  />
                </div>
              )}
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div style={{ color: rgb(colors.onPrimary) }} className="text-sm font-bold leading-tight">
                    {senderName}
                  </div>
                  {userProfile.trade && (
                    <div style={{ color: rgba(colors.onPrimary, 0.78) }} className="text-[9px] mt-0.5">
                      {userProfile.trade}
                    </div>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <div style={{ color: rgba(colors.onPrimary, 0.78) }} className="text-[8px] font-bold tracking-widest uppercase">
                    PRESUPUESTO
                  </div>
                  <div style={{ color: rgb(colors.onPrimary) }} className="text-xs font-bold mt-0.5">
                    #{invoiceId}
                  </div>
                  <div style={{ color: rgba(colors.onPrimary, 0.78) }} className="text-[8px] mt-0.5">
                    {dateStr}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Page body */}
          <div className="flex-1 flex flex-col px-4 py-3 overflow-hidden">
            {page.pageNumber === 1 && (
              <div
                style={{
                  backgroundColor: rgba(colors.primary, BUDGET_STYLE.zebraAlpha),
                  borderRadius: BUDGET_STYLE.cornerRadiusCss,
                }}
                className="grid grid-cols-2 gap-4 px-3 py-2.5 mb-3"
              >
                <div>
                  <div style={{ color: rgb(colors.onSurfaceVariant) }} className="text-[8px] font-bold tracking-widest uppercase">
                    DE
                  </div>
                  <div style={{ color: rgb(colors.onSurface) }} className="text-xs font-bold mt-0.5">
                    {senderName}
                  </div>
                  <div style={{ color: rgb(colors.onSurfaceVariant) }} className="text-[10px] leading-snug mt-0.5 space-y-0.5">
                    {userProfile.address && <div>{userProfile.address}</div>}
                    {userProfile.phone && <div>{userProfile.phone}</div>}
                    {userProfile.cuit && <div>CUIT: {userProfile.cuit}</div>}
                    {userProfile.matricula && <div>Matrícula: {userProfile.matricula}</div>}
                  </div>
                </div>
                <div>
                  <div style={{ color: rgb(colors.onSurfaceVariant) }} className="text-[8px] font-bold tracking-widest uppercase">
                    PARA
                  </div>
                  <div style={{ color: rgb(colors.onSurface) }} className="text-xs font-bold mt-0.5">
                    {client.nombre || "Cliente sin nombre"}
                  </div>
                  <div style={{ color: rgb(colors.onSurfaceVariant) }} className="text-[10px] leading-snug mt-0.5 space-y-0.5">
                    {client.direccion && <div>{client.direccion}</div>}
                    {client.telefono && <div>{client.telefono}</div>}
                  </div>
                </div>
              </div>
            )}

            {/* Tasks */}
            {page.tasks.length > 0 && (
              <div
                style={{
                  borderColor: rgba(colors.primary, BUDGET_STYLE.tableBorderAlpha),
                  borderRadius: BUDGET_STYLE.cornerRadiusCss,
                }}
                className="border overflow-hidden"
              >
                {page.showTasksHeader && renderTableHeader("TRABAJOS")}
                {renderRows(page.tasks)}
                {page.showTotal && page.materials.length === 0 && (
                  <div
                    style={{ background: strategy.cssFooterBackground, color: rgb(colors.onPrimary) }}
                    className="flex items-center justify-between px-2 py-2"
                  >
                    <span className="text-[8px] font-bold tracking-widest uppercase">TOTAL</span>
                    <span className="text-sm font-bold tabular-nums">${finalTotal.toLocaleString("es-AR")}</span>
                  </div>
                )}
              </div>
            )}

            {/* Materials */}
            {page.materials.length > 0 && (
              <div
                style={{
                  borderColor: rgba(colors.primary, BUDGET_STYLE.tableBorderAlpha),
                  borderRadius: BUDGET_STYLE.cornerRadiusCss,
                }}
                className={page.tasks.length > 0 ? "mt-3 border overflow-hidden" : "border overflow-hidden"}
              >
                {page.showMaterialsHeader && renderTableHeader("MATERIALES")}
                {renderRows(page.materials)}
                {page.showTotal && (
                  <div
                    style={{ background: strategy.cssFooterBackground, color: rgb(colors.onPrimary) }}
                    className="flex items-center justify-between px-2 py-2"
                  >
                    <span className="text-[8px] font-bold tracking-widest uppercase">TOTAL</span>
                    <span className="text-sm font-bold tabular-nums">${finalTotal.toLocaleString("es-AR")}</span>
                  </div>
                )}
              </div>
            )}

            {/* Fallback TOTAL if table split right before the total */}
            {page.showTotal && page.tasks.length === 0 && page.materials.length === 0 && (
              <div
                style={{ background: strategy.cssFooterBackground, color: rgb(colors.onPrimary) }}
                className="flex items-center justify-between px-2 py-2"
              >
                <span className="text-[8px] font-bold tracking-widest uppercase">TOTAL</span>
                <span className="text-sm font-bold tabular-nums">${finalTotal.toLocaleString("es-AR")}</span>
              </div>
            )}

            {/* Observations */}
            {page.showObservations && job.descripcion && (
              <div className="mt-2.5 pt-2 border-t border-outline-variant/40">
                <div style={{ color: rgb(colors.onSurfaceVariant) }} className="text-[8px] font-bold tracking-widest uppercase mb-0.5">
                  OBSERVACIONES
                </div>
                <div style={{ color: rgb(colors.onSurfaceVariant) }} className="text-[10px] leading-relaxed whitespace-pre-wrap">
                  {job.descripcion}
                </div>
              </div>
            )}
          </div>

          {/* Thin fixed footer band */}
          <div
            style={{ background: strategy.cssFooterBackground }}
            className="px-4 py-1.5 flex items-center justify-between shrink-0"
          >
            <span style={{ color: rgb(colors.onPrimary) }} className="text-[8px]">
              bien-hecho.com
            </span>
            {pages.length > 1 && (
              <span style={{ color: rgb(colors.onPrimary) }} className="text-[8px] tabular-nums">
                Pág. {page.pageNumber} de {pages.length}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
