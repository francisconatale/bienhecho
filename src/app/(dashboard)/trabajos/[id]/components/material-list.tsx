"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useMaterials } from "../hooks/use-materials";
import { usePagination } from "@/hooks/use-pagination";
import { DataTable, type Column } from "@/components/ui/data-table";
import { MaterialItem } from "./material-item";
import { MaterialForm } from "./material-form";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import type { Material } from "@/types";

interface MaterialListProps {
  jobId: string;
  isAdding?: boolean;
  onAddingChange?: (open: boolean) => void;
}

export function MaterialList({ jobId, isAdding: controlledIsAdding, onAddingChange }: MaterialListProps) {
  const { materiales, totalMateriales, addMaterial, isLoading, isSaving } = useMaterials(jobId);
  const [internalIsAdding, setInternalIsAdding] = useState(false);
  const isAdding = controlledIsAdding ?? internalIsAdding;
  const setIsAdding = (open: boolean) => {
    onAddingChange?.(open);
    if (controlledIsAdding === undefined) {
      setInternalIsAdding(open);
    }
  };
  const pag = usePagination(materiales, 20);

  const handleAdd = async (data: any) => {
    try {
      await addMaterial(data);
      setIsAdding(false);
    } catch {
      // Modal stays open; error is surfaced by the hook toast
    }
  };

  const columns: Column<Material>[] = [
    { label: "Material" },
    { label: "Subtotal", headerClassName: "text-right" },
  ];

  if (isLoading) {
    return (
      <div className="mt-8 bg-surface/60 backdrop-blur-xl rounded-xl border border-outline-variant/15 shadow-sm p-4 animate-in fade-in">
        <div className="flex items-center justify-between pb-4 border-b border-outline-variant/10">
          <div className="w-32 h-4 bg-outline-variant/10 rounded animate-pulse" />
          <div className="w-24 h-8 bg-outline-variant/10 rounded-full animate-pulse" />
        </div>
        <div className="divide-y divide-outline-variant/10">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 py-4">
              <div className="flex-1 h-4 bg-outline-variant/10 rounded animate-pulse" />
              <div className="w-16 h-4 bg-outline-variant/10 rounded animate-pulse shrink-0 ml-auto" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 relative z-10">
      {materiales.length === 0 ? (
        <div className="surface-section p-6 text-center space-y-4">
          <p className="text-sm font-medium text-on-surface-variant/60">
            Aún no hay materiales definidos
          </p>
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={() => setIsAdding(true)}
            className="w-full"
          >
            <Plus className="w-4 h-4" aria-hidden="true" /> Agregar material
          </Button>
        </div>
      ) : (
        <>
          <div className="surface-section p-4 md:p-5 flex flex-col">
            <span className="text-xs font-medium text-on-surface-variant/70">
              Total de materiales
            </span>
            <span className="text-[28px] leading-none font-bold text-on-surface tracking-tight mt-1 tabular-nums">
              ${totalMateriales.toLocaleString("es-AR")}
            </span>
            <span className="text-xs font-medium text-on-surface-variant/60 mt-2">
              {materiales.length} {materiales.length === 1 ? "ítem" : "ítems"}
            </span>
          </div>

          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={() => setIsAdding(true)}
            className="w-full"
          >
            <Plus className="w-4 h-4" aria-hidden="true" /> Agregar material
          </Button>

          <DataTable
            columns={columns}
            items={pag.paginatedItems}
            keyExtractor={(m) => m.id}
            pagination={pag}
            title="Materiales del Trabajo"
            renderRow={(material) => (
              <MaterialItem material={material} jobId={jobId} />
            )}
          />
        </>
      )}
      
      <Modal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        title="Nuevo Material"
      >
        <MaterialForm onSave={handleAdd} onCancel={() => setIsAdding(false)} isSaving={isSaving} />
      </Modal>
    </div>
  );
}
