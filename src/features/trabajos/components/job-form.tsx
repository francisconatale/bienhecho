"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clientsService_getAll } from "@/features/clientes/actions/clients.actions";
import { jobsService_create } from "@/features/trabajos/actions/jobs.actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SearchableSelect } from "@/components/ui/combobox";
import { FormField } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface JobFormProps {
  initialClienteId?: string;
  onSuccess?: (jobId: string) => void;
  onCancel?: () => void;
}

export function JobForm({ initialClienteId = "", onSuccess, onCancel }: JobFormProps) {
  const baseId = useId();
  const queryClient = useQueryClient();

  const { data: clients = [], isLoading: isLoadingClients } = useQuery({
    queryKey: ["clients"],
    queryFn: clientsService_getAll,
  });

  const createMutation = useMutation({
    mutationFn: jobsService_create,
    onSuccess: (newJob) => {
      if (newJob?.id) {
        queryClient.setQueryData(["jobs", newJob.id], newJob);
      }
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
      if (newJob?.cliente_id) {
        queryClient.invalidateQueries({ queryKey: ["client-data", newJob.cliente_id] });
      }
    },
  });

  const [clienteId, setClienteId] = useState(initialClienteId);
  const [titulo, setTitulo] = useState("");
  const [presupuesto, setPresupuesto] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [descripcion, setDescripcion] = useState("");
  const [direccion, setDireccion] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFinEstimada, setFechaFinEstimada] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const canSave = clienteId !== "" && titulo.trim() !== "";
  const isSaving = createMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave || isSaving) return;
    setSubmitError(null);
    try {
      const newJob = await createMutation.mutateAsync({
        cliente_id: clienteId,
        titulo: titulo.trim(),
        direccion: direccion.trim(),
        descripcion: descripcion.trim() || undefined,
        presupuesto: presupuesto ? Number(presupuesto) : 0,
        estado: "borrador",
        fecha_inicio: fechaInicio || undefined,
        fecha_fin_estimada: fechaFinEstimada || undefined,
      });
      onSuccess?.(newJob.id);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "No se pudo crear el trabajo");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {submitError && (
        <p role="alert" className="text-xs font-semibold text-error bg-error-container/60 px-3 py-2 rounded-xl">
          {submitError}
        </p>
      )}

      <FormField label="Cliente" htmlFor={`${baseId}-cliente`} required>
        <SearchableSelect
          id={`${baseId}-cliente`}
          items={clients.map((c) => ({ id: c.id, label: c.nombre }))}
          value={clienteId}
          onChange={setClienteId}
          placeholder={isLoadingClients ? "Cargando clientes..." : "Buscar cliente..."}
          disabled={isLoadingClients}
          aria-label="Cliente"
        />
      </FormField>

      <FormField label="Título del trabajo" htmlFor={`${baseId}-titulo`} required>
        <Input
          id={`${baseId}-titulo`}
          type="text"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Ej: Instalación eléctrica cocina"
          autoFocus
          required
          className="w-full"
        />
      </FormField>

      <div className="pt-1">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          aria-expanded={showAdvanced}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
        >
          <ChevronDown
            className={cn(
              "w-3.5 h-3.5 transition-transform duration-200",
              showAdvanced && "rotate-180"
            )}
            aria-hidden="true"
          />
          <span>Detalles avanzados</span>
        </button>

        {showAdvanced && (
          <div className="space-y-4 pt-3 mt-3 border-t border-outline-variant/15">
            <FormField label="Presupuesto estimado" htmlFor={`${baseId}-presupuesto`} hint="Opcional — podés definirlo después">
              <Input
                id={`${baseId}-presupuesto`}
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                value={presupuesto}
                onChange={(e) => setPresupuesto(e.target.value)}
                placeholder="0.00"
                className="w-full"
              />
            </FormField>

            <FormField label="Descripción" htmlFor={`${baseId}-descripcion`}>
              <Textarea
                id={`${baseId}-descripcion`}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Notas o alcance del trabajo..."
                rows={2}
                className="w-full"
              />
            </FormField>

            <FormField label="Dirección" htmlFor={`${baseId}-direccion`}>
              <Input
                id={`${baseId}-direccion`}
                type="text"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                placeholder="Ej: Av. Corrientes 1234"
                className="w-full"
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Fecha de inicio" htmlFor={`${baseId}-inicio`}>
                <Input
                  id={`${baseId}-inicio`}
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  className="w-full [color-scheme:light] dark:[color-scheme:dark]"
                />
              </FormField>
              <FormField label="Fin estimado" htmlFor={`${baseId}-fin`}>
                <Input
                  id={`${baseId}-fin`}
                  type="date"
                  value={fechaFinEstimada}
                  onChange={(e) => setFechaFinEstimada(e.target.value)}
                  className="w-full [color-scheme:light] dark:[color-scheme:dark]"
                />
              </FormField>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-2">
        {onCancel && (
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
        )}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={!canSave || isSaving}
          isLoading={isSaving}
          className="flex-1"
        >
          {isSaving ? "Creando..." : "Crear Trabajo"}
        </Button>
      </div>
    </form>
  );
}
