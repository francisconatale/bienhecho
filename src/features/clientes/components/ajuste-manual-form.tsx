"use client";

import { useEffect, useId, useState } from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { transaccionesService_createAjusteManual } from "@/features/finanzas/actions/transacciones.actions";

interface AjusteManualFormProps {
  clienteId: string;
  onClose: () => void;
}

export function AjusteManualForm({ clienteId, onClose }: AjusteManualFormProps) {
  const baseId = useId();
  const [tipo, setTipo] = useState<"cargo" | "abono">("cargo");
  const [monto, setMonto] = useState("");
  const [concepto, setConcepto] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSave = Number(monto) > 0 && monto !== "" && concepto.trim() !== "";

  const queryClient = useQueryClient();
  const createMutation = useMutation({
    mutationFn: transaccionesService_createAjusteManual,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["transactions"] }),
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || isSubmitting) return;
      if (showConfirm) setShowConfirm(false);
      else onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showConfirm, isSubmitting, onClose]);

  const handleSubmit = () => {
    if (!canSave) return;
    setError(null);
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      await createMutation.mutateAsync({
        clienteId,
        tipo,
        monto: Number(monto),
        concepto: concepto.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo registrar el ajuste");
      setShowConfirm(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  if (showConfirm) {
    return (
      <div className="bg-surface/60 rounded-2xl p-4 border border-outline-variant/20 shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-on-surface-variant">
            Confirmar Ajuste Manual
          </span>
          <button
            type="button"
            onClick={() => setShowConfirm(false)}
            disabled={isSubmitting}
            aria-label="Cerrar"
            className="p-1 rounded-lg hover:bg-on-surface/5 text-on-surface-variant tap-press focus-ring cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="text-xs text-on-surface-variant leading-relaxed cursor-default select-none">
          <p>¿Estás seguro de registrar este ajuste manual?</p>
          <div className="mt-2 space-y-1">
            <p><strong>Tipo:</strong> {tipo === "cargo" ? "Cargo" : "Abono"}</p>
            <p><strong>Monto:</strong> ${Number(monto).toLocaleString("es-AR")}</p>
            <p><strong>Concepto:</strong> {concepto}</p>
          </div>
        </div>
        <div className="flex gap-2 pt-1">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setShowConfirm(false)}
            disabled={isSubmitting}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={() => void handleConfirm()}
            isLoading={isSubmitting}
            className="flex-1 bg-warning text-on-primary hover:bg-warning/90"
          >
            Confirmar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface/60 rounded-2xl p-4 border border-outline-variant/20 shadow-card space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-on-surface-variant">
          Nuevo Ajuste Manual
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="p-1 rounded-lg hover:bg-on-surface/5 text-on-surface-variant tap-press focus-ring cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs font-semibold text-error bg-error-container/60 px-3 py-2 rounded-xl">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormField label="Tipo" htmlFor={`${baseId}-tipo`}>
          <Select
            id={`${baseId}-tipo`}
            value={tipo}
            onChange={(e) => setTipo(e.target.value as "cargo" | "abono")}
          >
            <option value="cargo">Cargo</option>
            <option value="abono">Abono</option>
          </Select>
        </FormField>

        <FormField label="Monto" htmlFor={`${baseId}-monto`} required>
          <Input
            id={`${baseId}-monto`}
            type="number"
            inputMode="decimal"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="0.00"
            min={0.01}
            step="any"
            autoFocus
            className="w-full"
          />
        </FormField>
      </div>

      <FormField label="Concepto" htmlFor={`${baseId}-concepto`} required>
        <Input
          id={`${baseId}-concepto`}
          type="text"
          value={concepto}
          onChange={(e) => setConcepto(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Concepto del ajuste"
          className="w-full"
        />
      </FormField>

      <div className="flex gap-2 pt-1">
        <Button
          type="button"
          variant="secondary"
          onClick={onClose}
          className="flex-1"
        >
          Cancelar
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={handleSubmit}
          disabled={!canSave}
          className="flex-1"
        >
          Registrar Ajuste
        </Button>
      </div>
    </div>
  );
}
