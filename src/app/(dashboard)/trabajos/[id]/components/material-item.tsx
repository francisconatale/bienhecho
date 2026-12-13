"use client";

import { useState } from "react";
import { Material } from "@/types";
import { MaterialFormValues, useMaterials } from "../hooks/use-materials";
import { MaterialForm } from "./material-form";
import { useConfirm } from "@/hooks/use-confirm";
import { Modal } from "@/components/ui/modal";

interface MaterialItemProps {
  material: Material;
  jobId: string;
}

export function MaterialItem({ material, jobId }: MaterialItemProps) {
  const { updateMaterial, removeMaterial, isSaving } = useMaterials(jobId);
  const [isEditing, setIsEditing] = useState(false);
  const [ConfirmDialog, confirm] = useConfirm();

  const handleSave = async (data: MaterialFormValues) => {
    await updateMaterial(material.id, data);
    setIsEditing(false);
  };

  const handleDelete = () => {
    confirm({
      title: "Eliminar material",
      description: `¿Estás seguro de eliminar "${material.nombre_material}"? Esta acción no se puede deshacer.`,
      confirmText: "Eliminar",
      variant: "danger",
      action: async () => {
        await removeMaterial(material.id);
      },
    });
  };

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsEditing(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsEditing(true);
          }
        }}
        className="group flex items-center justify-between gap-4 px-3 py-2.5 md:px-4 md:py-3 tap-surface md:hover:bg-primary/5 cursor-pointer focus-ring"
      >
        <div className="flex-1 min-w-0">
          <p className="text-body font-bold text-on-surface truncate">
            {material.nombre_material}
          </p>
          {material.cantidad > 1 && (
            <p className="text-caption font-medium text-on-surface-variant mt-0.5 tabular-nums">
              {material.cantidad} x ${material.precio_unitario.toLocaleString("es-AR")}
            </p>
          )}
        </div>

        <p className="text-body font-semibold text-on-surface tabular-nums shrink-0">
          ${material.subtotal.toLocaleString("es-AR")}
        </p>
      </div>

      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Editar Material"
      >
        <MaterialForm
          initialData={{
            nombre_material: material.nombre_material,
            cantidad: material.cantidad,
            precio_unitario: material.precio_unitario,
          }}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
          onDelete={() => {
            setIsEditing(false);
            handleDelete();
          }}
          isSaving={isSaving}
        />
      </Modal>

      <ConfirmDialog />
    </>
  );
}
