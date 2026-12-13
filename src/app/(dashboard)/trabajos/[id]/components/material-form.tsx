"use client";

import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { MaterialFormValues } from "../hooks/use-materials";

interface MaterialFormProps {
  initialData?: MaterialFormValues;
  onSave: (data: MaterialFormValues) => void | Promise<void>;
  onCancel: () => void;
  onDelete?: () => void;
  hideFooter?: boolean;
  isSaving?: boolean;
}

export function MaterialForm({
  initialData,
  onSave,
  onCancel,
  onDelete,
  hideFooter = false,
  isSaving = false,
}: MaterialFormProps) {
  const baseId = useId();
  const [nombre, setNombre] = useState(initialData?.nombre_material ?? "");
  const [cantidad, setCantidad] = useState(
    initialData?.cantidad !== undefined ? String(initialData.cantidad) : "1"
  );
  const [precioUnitario, setPrecioUnitario] = useState(
    initialData?.precio_unitario !== undefined ? String(initialData.precio_unitario) : ""
  );
  const [error, setError] = useState<string | null>(null);

  const canSave =
    nombre.trim() !== "" &&
    Number(cantidad) > 0 &&
    Number(precioUnitario) >= 0 &&
    precioUnitario !== "";

  const handleSave = async () => {
    if (!canSave) return;
    setError(null);
    try {
      await onSave({
        nombre_material: nombre.trim(),
        cantidad: Number(cantidad),
        precio_unitario: Number(precioUnitario),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el material");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSave();
    }
    if (e.key === "Escape") {
      onCancel();
    }
  };

  return (
    <div className="space-y-4 pb-2">
      {error && (
        <p role="alert" className="text-xs font-semibold text-error bg-error-container/60 px-3 py-2 rounded-xl">
          {error}
        </p>
      )}

      <FormField label="Nombre del Material" htmlFor={`${baseId}-nombre`} required>
        <Input
          id={`${baseId}-nombre`}
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ej: Cemento Loma Negra..."
          autoFocus
          className="w-full"
        />
      </FormField>

      <div className="flex gap-3">
        <FormField label="Cantidad" htmlFor={`${baseId}-cantidad`} required className="w-1/3">
          <Input
            id={`${baseId}-cantidad`}
            type="number"
            inputMode="decimal"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="1"
            min={0.01}
            step="any"
            className="w-full"
          />
        </FormField>
        <FormField label="Precio Unitario" htmlFor={`${baseId}-precio`} required className="flex-1">
          <Input
            id={`${baseId}-precio`}
            type="number"
            inputMode="decimal"
            value={precioUnitario}
            onChange={(e) => setPrecioUnitario(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="0.00"
            min={0}
            step="any"
            className="w-full"
          />
        </FormField>
      </div>

      {!hideFooter && (
        <div className="space-y-2 pt-2">
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={onCancel}
              disabled={isSaving}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={() => void handleSave()}
              disabled={!canSave || isSaving}
              isLoading={isSaving}
              className="flex-1"
            >
              {initialData ? "Guardar" : "Agregar"}
            </Button>
          </div>
          {onDelete && (
            <Button
              type="button"
              variant="danger"
              size="lg"
              onClick={onDelete}
              disabled={isSaving}
              className="w-full"
            >
              Eliminar material
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
