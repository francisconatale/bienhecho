"use client";

import { useId, useState } from "react";
import { CalendarDays } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";

interface TaskFormProps {
  initialData?: {
    descripcion: string;
    cantidad?: number;
    precio_unitario?: number;
    precio: number | null;
    fecha_vencimiento?: string;
  };
  onSave: (data: {
    descripcion: string;
    cantidad?: number;
    precio_unitario?: number;
    precio: number | null;
    fecha_vencimiento?: string;
  }) => Promise<void> | void;
  onCancel: () => void;
  isSaving?: boolean;
  hideFooter?: boolean;
}

export function TaskForm({
  initialData,
  onSave,
  onCancel,
  isSaving = false,
  hideFooter = false,
}: TaskFormProps) {
  const baseId = useId();
  const [descripcion, setDescripcion] = useState(initialData?.descripcion ?? "");
  const [cantidad, setCantidad] = useState(
    initialData?.cantidad ? String(initialData.cantidad) : "1"
  );
  const [precioUnitario, setPrecioUnitario] = useState(
    initialData?.precio_unitario !== undefined && initialData?.precio_unitario !== null
      ? String(initialData.precio_unitario)
      : initialData?.precio !== null && initialData?.precio !== undefined
      ? String(initialData.precio)
      : ""
  );
  const [fechaVencimiento, setFechaVencimiento] = useState(initialData?.fecha_vencimiento ?? "");
  const [error, setError] = useState<string | null>(null);

  const canSave = descripcion.trim() !== "";
  const cant = cantidad !== "" ? Number(cantidad) : 1;
  const pUnit = precioUnitario !== "" ? Number(precioUnitario) : null;
  const precioTotal = pUnit !== null ? cant * pUnit : null;

  const handleSave = async () => {
    if (!canSave || isSaving) return;
    setError(null);
    try {
      await onSave({
        descripcion: descripcion.trim(),
        cantidad: cant,
        precio_unitario: pUnit !== null ? pUnit : undefined,
        precio: precioTotal,
        fecha_vencimiento: fechaVencimiento || undefined,
      });
      if (!initialData) {
        onCancel();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar la tarea");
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

      <FormField label="Qué hay que hacer" htmlFor={`${baseId}-descripcion`} required>
        <Input
          id={`${baseId}-descripcion`}
          type="text"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ej: Instalar artefacto de luz..."
          autoFocus
          maxLength={300}
          className="w-full"
        />
      </FormField>

      <div className="flex gap-3">
        <FormField label="Cantidad" htmlFor={`${baseId}-cantidad`} className="w-1/3">
          <Input
            id={`${baseId}-cantidad`}
            type="number"
            inputMode="decimal"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="1"
            min={0.01}
            step="0.01"
            className="w-full"
          />
        </FormField>
        <FormField label="Precio Unitario" htmlFor={`${baseId}-precio`} className="flex-1">
          <Input
            id={`${baseId}-precio`}
            type="number"
            inputMode="decimal"
            value={precioUnitario}
            onChange={(e) => setPrecioUnitario(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Opcional"
            min={0}
            className="w-full"
          />
        </FormField>
      </div>

      {precioTotal !== null && (
        <div className="flex justify-between items-center bg-on-surface/5 rounded-xl px-4 py-2 border border-outline-variant/10">
          <span className="text-xs font-medium text-on-surface-variant">Total Calculado:</span>
          <span className="text-sm font-black text-primary tabular-nums">
            ${precioTotal.toLocaleString("es-AR", { minimumFractionDigits: 2 })}
          </span>
        </div>
      )}

      <FormField label="Para cuándo" htmlFor={`${baseId}-fecha`} hint="Fecha límite — opcional">
        <div className="relative">
          <CalendarDays className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/40 pointer-events-none" />
          <Input
            id={`${baseId}-fecha`}
            type="date"
            value={fechaVencimiento}
            onChange={(e) => setFechaVencimiento(e.target.value)}
            className="w-full pl-10 [color-scheme:light] dark:[color-scheme:dark]"
          />
        </div>
      </FormField>

      {!hideFooter && (
        <div className="flex gap-2 pt-2">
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
            {isSaving
              ? initialData ? "Guardando..." : "Agregando..."
              : initialData ? "Guardar" : "Agregar"}
          </Button>
        </div>
      )}
    </div>
  );
}
