"use client";

import { useState, useEffect, useId } from "react";
import { User } from "lucide-react";
import { Job, Client } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsService_update } from "@/features/trabajos/actions/jobs.actions";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";

interface JobHeaderProps {
  job: Job;
  client?: Client;
  isEditing?: boolean;
  onEditingChange?: (editing: boolean) => void;
  onHasChanges?: (hasChanges: boolean) => void;
}

export function JobHeader({
  job,
  client,
  isEditing: externalEditing,
  onEditingChange,
  onHasChanges,
}: JobHeaderProps) {
  const baseId = useId();
  const queryClient = useQueryClient();
  const updateJobMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<any> }) => jobsService_update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] }),
  });

  const [internalEditing, setInternalEditing] = useState(false);
  const isEditing = externalEditing ?? internalEditing;
  const setIsEditing = (val: boolean) => {
    if (val && job.estado === "pagado") return;
    (onEditingChange ?? setInternalEditing)(val);
  };

  const [titulo, setTitulo] = useState(job.titulo);
  const [descripcion, setDescripcion] = useState(job.descripcion || "");
  const [direccion, setDireccion] = useState(job.direccion || "");
  const [fechaInicio, setFechaInicio] = useState(job.fecha_inicio || "");
  const [fechaFin, setFechaFin] = useState(job.fecha_fin_estimada || "");

  useEffect(() => {
    if (isEditing) {
      setTitulo(job.titulo);
      setDescripcion(job.descripcion || "");
      setDireccion(job.direccion || "");
      setFechaInicio(job.fecha_inicio || "");
      setFechaFin(job.fecha_fin_estimada || "");
    }
  }, [isEditing, job]);

  const hasChanges =
    titulo !== job.titulo ||
    descripcion !== (job.descripcion || "") ||
    direccion !== (job.direccion || "") ||
    fechaInicio !== (job.fecha_inicio || "") ||
    fechaFin !== (job.fecha_fin_estimada || "");

  useEffect(() => {
    onHasChanges?.(hasChanges);
  }, [hasChanges, onHasChanges]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim()) return;
    await updateJobMutation.mutateAsync({
      id: job.id,
      data: {
        titulo: titulo.trim(),
        descripcion: descripcion.trim() || undefined,
        direccion: direccion.trim() || undefined,
        fecha_inicio: fechaInicio || undefined,
        fecha_fin_estimada: fechaFin || undefined,
      },
    });
    setIsEditing(false);
  };

  return (
    <>
      {job.descripcion && (
        <div className="group relative">
          <p className="text-sm text-on-surface-variant/80 font-medium leading-relaxed pt-1 cursor-default select-none">
            {job.descripcion}
          </p>
        </div>
      )}

      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Editar trabajo"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormField label="Título del trabajo" htmlFor={`${baseId}-titulo`} required>
            <Input
              id={`${baseId}-titulo`}
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Título del trabajo"
              autoFocus
              className="w-full"
            />
          </FormField>

          {client && (
            <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant/70">
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cliente: {client.nombre}</span>
            </div>
          )}

          <FormField label="Descripción" htmlFor={`${baseId}-descripcion`}>
            <Textarea
              id={`${baseId}-descripcion`}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Descripción (opcional)"
              rows={3}
              className="w-full"
            />
          </FormField>

          <FormField label="Dirección" htmlFor={`${baseId}-direccion`}>
            <Input
              id={`${baseId}-direccion`}
              type="text"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              placeholder="Dirección (opcional)"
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
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                className="w-full [color-scheme:light] dark:[color-scheme:dark]"
              />
            </FormField>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => setIsEditing(false)}
              disabled={updateJobMutation.isPending}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={!titulo.trim() || updateJobMutation.isPending}
              isLoading={updateJobMutation.isPending}
              className="flex-1"
            >
              Guardar
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
