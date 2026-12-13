"use client";

import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { DropdownSelect } from "@/components/ui/dropdown";
import { DatePickerField } from "@/components/ui/date-picker";
import { FormField } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { CobroFormValues } from "../hooks/use-payments";

interface CobroFormProps {
  initialData?: CobroFormValues;
  onSave: (data: CobroFormValues) => void | Promise<void>;
  onCancel: () => void;
  hideFooter?: boolean;
  isSaving?: boolean;
}

export function CobroForm({
  initialData,
  onSave,
  onCancel,
  hideFooter = false,
  isSaving = false,
}: CobroFormProps) {
  const todayStr = new Date().toISOString().split("T")[0];
  const baseId = useId();

  const [montoCobrado, setMontoCobrado] = useState(
    initialData?.monto_cobrado !== undefined ? String(initialData.monto_cobrado) : ""
  );
  const [fechaCobro, setFechaCobro] = useState(initialData?.fecha_cobro ?? todayStr);
  const [formaPago, setFormaPago] = useState(initialData?.forma_pago ?? "");
  const [notas, setNotas] = useState(initialData?.notas ?? "");
  const [error, setError] = useState<string | null>(null);

  const canSave = Number(montoCobrado) > 0 && montoCobrado !== "" && fechaCobro !== "";

  const handleSave = async () => {
    if (!canSave) return;
    setError(null);
    try {
      await onSave({
        monto_cobrado: Number(montoCobrado),
        fecha_cobro: fechaCobro,
        forma_pago: formaPago || undefined,
        notas: notas.trim() || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el cobro");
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormField label="Monto cobrado" htmlFor={`${baseId}-monto`} required>
          <Input
            id={`${baseId}-monto`}
            type="number"
            inputMode="decimal"
            value={montoCobrado}
            onChange={(e) => setMontoCobrado(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="0.00"
            min={0.01}
            step="any"
            autoFocus
            className="w-full"
          />
        </FormField>

        <FormField label="Fecha de cobro" htmlFor={`${baseId}-fecha`} required>
          <DatePickerField
            id={`${baseId}-fecha`}
            value={fechaCobro}
            onChange={setFechaCobro}
            aria-label="Fecha de cobro"
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormField label="Forma de pago" htmlFor={`${baseId}-forma`}>
          <DropdownSelect
            id={`${baseId}-forma`}
            items={[
              { id: "Efectivo", label: "Efectivo" },
              { id: "Transferencia", label: "Transferencia" },
              { id: "Cheque", label: "Cheque" },
              { id: "Tarjeta", label: "Tarjeta" },
              { id: "Otro", label: "Otro" },
            ]}
            value={formaPago}
            onChange={setFormaPago}
            placeholder="Seleccionar..."
            aria-label="Forma de pago"
          />
        </FormField>

        <FormField label="Notas" htmlFor={`${baseId}-notas`}>
          <Input
            id={`${baseId}-notas`}
            type="text"
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Opcional"
            className="w-full"
          />
        </FormField>
      </div>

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
            {initialData ? "Guardar" : "Registrar"}
          </Button>
        </div>
      )}
    </div>
  );
}
