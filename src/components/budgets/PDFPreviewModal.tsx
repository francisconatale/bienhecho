"use client";

import { useCallback, useState } from "react";
import { ChevronLeft, ChevronRight, FileDown, Share2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { BudgetPreview } from "./BudgetPreview";
import type { PDFData } from "@/features/trabajos/pdf/generate-budget";
import type { PDFParams } from "@/features/trabajos/pdf/types";
import { DEFAULT_PDF_PARAMS } from "@/features/trabajos/pdf/types";
import { ColorPicker } from "@/components/ui/color-picker";

interface PDFPreviewModalProps {
  data: PDFData;
  onDownload: (params: PDFParams) => void;
  onShare?: (params: PDFParams) => void;
  onCancel: () => void;
  downloading?: boolean;
  sharing?: boolean;
}

export function PDFPreviewModal({
  data,
  onDownload,
  onShare,
  onCancel,
  downloading = false,
  sharing = false,
}: PDFPreviewModalProps) {
  const isBusy = downloading || sharing;
  const [params, setParams] = useState<PDFParams>(DEFAULT_PDF_PARAMS);
  const [pageCount, setPageCount] = useState(1);
  const [activePage, setActivePage] = useState(1);

  const hasLogo = !!data.userProfile.logo_url;

  const handlePageCountChange = useCallback((count: number) => {
    setPageCount(count);
    setActivePage((prev) => Math.min(prev, Math.max(1, count)));
  }, []);

  const handleColorChange = (color: string) => {
    setParams(prev => ({ ...prev, primaryColor: color }));
  };

  const handleSecondaryColorChange = (color: string) => {
    setParams(prev => ({ ...prev, secondaryColor: color }));
  };

  const handleLogoScaleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setParams(prev => ({ ...prev, logoScale: parseFloat(e.target.value) }));
  };

  const handleModeToggle = () => {
    setParams(prev => ({
      ...prev,
      colorMode: prev.colorMode === "solid" ? "gradient" : "solid",
      secondaryColor: prev.colorMode === "solid" ? "#FF9F43" : undefined,
    }));
  };

  return (
    <Modal
      isOpen={true}
      onClose={onCancel}
      ariaLabel="Presupuesto PDF"
      size="lg"
      footer={
        <div className="flex flex-col sm:flex-row gap-2">
          {onShare && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => onShare(params)}
              disabled={isBusy}
              isLoading={sharing}
              className="w-full sm:flex-1 whitespace-nowrap"
            >
              {!sharing && <Share2 className="w-4 h-4" />}
              {sharing ? "Compartiendo..." : "Compartir por WhatsApp"}
            </Button>
          )}
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => onDownload(params)}
            disabled={isBusy}
            isLoading={downloading}
            className="w-full sm:flex-1 whitespace-nowrap"
          >
            {!downloading && <FileDown className="w-4 h-4" />}
            {downloading ? "Generando..." : "Descargar"}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3 pb-2">
        {/* Controls */}
        <div className="flex items-center justify-between gap-4 flex-wrap order-2 md:order-1 pt-2 md:pt-0 border-t border-outline-variant/15 md:border-0">
          <div className="flex items-center gap-5 flex-wrap">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-on-surface-variant/70">
                Modo
              </label>
              <button
                type="button"
                onClick={handleModeToggle}
                className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-on-surface/5 text-on-surface-variant md:hover:bg-on-surface/10 tap-press focus-ring cursor-pointer"
              >
                {params.colorMode === "solid" ? "Sólido" : "Degradado"}
              </button>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-on-surface-variant/70">
                {params.colorMode === "gradient" ? "Desde" : "Color"}
              </label>
              <ColorPicker
                color={params.primaryColor}
                onChange={handleColorChange}
              />
            </div>
            {params.colorMode === "gradient" && (
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-on-surface-variant/70">
                  Hasta
                </label>
                <ColorPicker
                  color={params.secondaryColor ?? "#FF9F43"}
                  onChange={handleSecondaryColorChange}
                />
              </div>
            )}
            {hasLogo && (
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-on-surface-variant/70">
                  Logo
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.1"
                  value={params.logoScale}
                  onChange={handleLogoScaleChange}
                  className="w-20 accent-primary cursor-pointer"
                />
                <span className="text-xs font-bold text-on-surface-variant w-6 text-right tabular-nums">
                  {Math.round(params.logoScale * 100)}%
                </span>
              </div>
            )}
          </div>

          {pageCount > 1 && (
            <div className="flex items-center gap-1 rounded-full bg-surface-container-high border border-outline-variant/20 p-0.5 ml-auto">
              <button
                type="button"
                aria-label="Página anterior"
                onClick={() => setActivePage((p) => Math.max(1, p - 1))}
                disabled={activePage <= 1}
                className="inline-flex items-center justify-center w-7 h-7 rounded-full text-on-surface-variant md:hover:bg-on-surface/5 disabled:opacity-35 tap-press focus-ring cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-on-surface-variant px-1.5 tabular-nums">
                {activePage} / {pageCount}
              </span>
              <button
                type="button"
                aria-label="Página siguiente"
                onClick={() => setActivePage((p) => Math.min(pageCount, p + 1))}
                disabled={activePage >= pageCount}
                className="inline-flex items-center justify-center w-7 h-7 rounded-full text-on-surface-variant md:hover:bg-on-surface/5 disabled:opacity-35 tap-press focus-ring cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Lightweight native paginated viewer */}
        <div className="order-1 md:order-2 flex justify-center">
          <BudgetPreview
            data={data}
            params={params}
            activePage={activePage}
            onPageCountChange={handlePageCountChange}
          />
        </div>
      </div>
    </Modal>
  );
}
