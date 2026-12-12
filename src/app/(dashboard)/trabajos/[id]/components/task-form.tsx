"use client";

import { Input } from "@/components/ui/input";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { CalendarDays, CheckCircle } from "lucide-react";

interface TaskFormProps {
  initialData?: { 
    descripcion: string; 
    cantidad?: number;
    precio_unitario?: number;
    precio: number | null; 
    fecha_vencimiento?: string 
  };
  onSave: (data: { 
    descripcion: string; 
    cantidad?: number;
    precio_unitario?: number;
    precio: number | null; 
    fecha_vencimiento?: string 
  }) => Promise<void> | void;
  onCancel: () => void;
  isSaving?: boolean;
  hideFooter?: boolean;
}

export function TaskForm({ initialData, onSave, onCancel, isSaving = false, hideFooter = false }: TaskFormProps) {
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

  const canSave = descripcion.trim() !== "";

  const cant = cantidad !== "" ? Number(cantidad) : 1;
  const pUnit = precioUnitario !== "" ? Number(precioUnitario) : null;
  const precioTotal = pUnit !== null ? cant * pUnit : null;

  const handleSave = async () => {
    if (!canSave || isSaving) return;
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
    } catch {
      // error toast handled by parent
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === "Escape") {
      onCancel();
    }
  };



  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-on-surface-variant/50">Qué hay que hacer</label>
        <Input
          type="text"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ej: Instalar artefacto de luz..."
          autoFocus
          maxLength={300}
          className="w-full"
        />
      </div>

      <div className="flex gap-4">
        <div className="space-y-1.5 w-1/3">
          <label className="text-[11px] font-bold text-on-surface-variant/50">Cantidad</label>
          <Input
            type="number"
            inputMode="decimal"
            aria-label="Cantidad"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="1"
            min={0.01}
            step="0.01"
            className="w-full"
          />
        </div>
        <div className="space-y-1.5 flex-1">
          <label className="text-[11px] font-bold text-on-surface-variant/50">Precio Unitario</label>
          <Input
            type="number"
            inputMode="decimal"
            aria-label="Precio unitario"
            value={precioUnitario}
            onChange={(e) => setPrecioUnitario(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Opcional"
            min={0}
            className="w-full"
          />
        </div>
      </div>
      
      {precioTotal !== null && (
        <div className="flex justify-between items-center bg-on-surface/5 rounded-xl px-4 py-2 border border-outline-variant/10">
          <span className="text-xs font-medium text-on-surface-variant">Total Calculado:</span>
          <span className="text-sm font-black text-primary">${precioTotal.toLocaleString("es-AR", { minimumFractionDigits: 2 })}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-on-surface-variant/50">Para cuándo</label>
        <div className="relative">
          <CalendarDays className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/40 pointer-events-none" />
          <Input
            type="date"
            value={fechaVencimiento}
            onChange={(e) => setFechaVencimiento(e.target.value)}
            className="w-full pl-10 [color-scheme:light] dark:[color-scheme:dark]"
          />
        </div>
        <p className="text-[10px] text-on-surface-variant/40">Fecha límite — opcional</p>
      </div>

      {!hideFooter && (
        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="flex-1 py-3 rounded-full bg-on-surface/5 text-on-surface font-bold text-xs hover:bg-on-surface/10 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave || isSaving}
            className={cn(
              "flex-1 py-3 rounded-full font-bold text-xs transition-all active:scale-95 flex items-center justify-center gap-2",
              canSave
                ? "bg-primary text-white shadow-lg shadow-primary/20 hover:bg-primary-dark"
                : "bg-on-surface/10 text-on-surface-variant/30 cursor-not-allowed",
              isSaving && "opacity-70 cursor-not-allowed"
            )}
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {initialData ? "Guardando..." : "Agregando..."}
              </>
            ) : (
              initialData ? "Guardar" : "Agregar"
            )}
          </button>
        </div>
      )}
    </div>
  );
}
