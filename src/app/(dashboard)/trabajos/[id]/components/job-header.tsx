"use client";

import { useState, useRef, useEffect } from "react";
import { User, Calendar, MapPin, Pencil, Check, Trash2, MoreVertical, FileDown, Palette } from "lucide-react";
import { MenuTrigger, Button as AriaButton, Popover, Menu, MenuItem, Separator } from "react-aria-components";
import { Job, Client } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsService_update } from "@/features/trabajos/actions/jobs.actions";
import { useClickOutside } from "@/hooks/use-click-outside";
import { cn } from "@/lib/utils";

interface JobHeaderProps {
  job: Job;
  client?: Client;
  isEditing?: boolean;
  onEditingChange?: (editing: boolean) => void;
  onHasChanges?: (hasChanges: boolean) => void;
}

export function JobHeader({ job, client, isEditing: externalEditing, onEditingChange, onHasChanges }: JobHeaderProps) {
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

  const hasChanges = 
    titulo !== job.titulo ||
    descripcion !== (job.descripcion || "") ||
    direccion !== (job.direccion || "") ||
    fechaInicio !== (job.fecha_inicio || "") ||
    fechaFin !== (job.fecha_fin_estimada || "");

  useEffect(() => {
    onHasChanges?.(hasChanges);
  }, [hasChanges, onHasChanges]);

  const handleSave = async () => {
    await updateJobMutation.mutateAsync({
      id: job.id,
      data: {
        titulo: titulo.trim(),
        descripcion: descripcion.trim() || undefined,
        direccion: direccion.trim() || undefined,
        fecha_inicio: fechaInicio || undefined,
        fecha_fin_estimada: fechaFin || undefined,
      }
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTitulo(job.titulo);
    setDescripcion(job.descripcion || "");
    setDireccion(job.direccion || "");
    setFechaInicio(job.fecha_inicio || "");
    setFechaFin(job.fecha_fin_estimada || "");
    setIsEditing(false);
  };

  const editRef = useRef<HTMLDivElement>(null);
  const editJustStarted = useRef(false);

  useEffect(() => {
    if (isEditing) {
      editJustStarted.current = true;
      requestAnimationFrame(() => { editJustStarted.current = false; });
    }
  }, [isEditing]);

  useClickOutside(editRef, () => {
    if (isEditing && !editJustStarted.current) {
      handleCancel();
    }
  });

  return (
    <div className="group relative transition-opacity duration-300">
      
      <div className="relative z-10 space-y-4 md:space-y-3">
        {isEditing ? (
          <div ref={editRef} className="space-y-4 md:space-y-3 relative transition-opacity">
          <div className="space-y-1.5 md:space-y-1">
            <input 
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="text-2xl md:text-3xl font-bold text-on-surface tracking-tight bg-transparent border-b border-outline-variant/30 focus:border-primary outline-none transition-colors py-1 w-full"
              autoFocus
              placeholder="Título del trabajo"
            />
            <div className="flex items-center gap-2 text-on-surface-variant/60 font-medium pt-1">
              <User className="w-4 h-4" />
              <span className="text-sm font-semibold text-on-surface">
                {client?.nombre || "Sin cliente"}
              </span>
            </div>
          </div>

          <textarea
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Descripción (opcional)"
            rows={2}
            className="w-full text-sm text-on-surface-variant/80 font-medium leading-relaxed bg-transparent border-b border-outline-variant/30 focus:border-primary outline-none transition-colors py-1 resize-none"
          />

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
            <div className="flex items-center gap-2 text-sm text-on-surface-variant/70 font-medium">
              <MapPin className="w-4 h-4 text-on-surface-variant/40 shrink-0" />
              <input 
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                placeholder="Dirección..."
                className="bg-transparent border-b border-outline-variant/30 focus:border-primary outline-none transition-colors py-0.5 w-40"
              />
            </div>

            <div className="flex items-center gap-2 text-sm text-on-surface-variant/70 font-medium">
              <Calendar className="w-4 h-4 text-on-surface-variant/40 shrink-0" />
              <span className="text-on-surface-variant/50 text-xs font-bold">Inicio:</span>
              <input 
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                className="bg-transparent border-b border-outline-variant/30 focus:border-primary outline-none transition-colors py-0.5 text-sm"
              />
            </div>

            <div className="flex items-center gap-2 text-sm text-on-surface-variant/70 font-medium">
              <Calendar className="w-4 h-4 text-on-surface-variant/40 shrink-0" />
              <span className="text-on-surface-variant/50 text-xs font-bold">Fin:</span>
              <input 
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                className="bg-transparent border-b border-outline-variant/30 focus:border-primary outline-none transition-colors py-0.5 text-sm"
              />
            </div>
          </div>

          <div className="hidden md:flex justify-end gap-2 pt-2 md:pt-3">
            <button onClick={handleCancel} data-job-header-cancel disabled={updateJobMutation.isPending} className="px-4 py-2 rounded-xl text-xs font-bold bg-on-surface/5 text-on-surface hover:bg-on-surface/10 transition-colors disabled:opacity-50 active:scale-[0.96]">
              Cancelar
            </button>
            <button onClick={handleSave} data-job-header-save disabled={!titulo.trim() || updateJobMutation.isPending} className="px-4 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary-dark transition-[background-color,transform] duration-200 ease-spring disabled:opacity-50 flex items-center gap-1.5 active:scale-[0.96]">
              {updateJobMutation.isPending ? (
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" strokeWidth={3} />
              )}
              Guardar
            </button>
          </div>
        </div>
      ) : (
        <div className="cursor-default select-none">
          <div className="hidden" />

          {job.descripcion && (
            <p className="text-sm text-on-surface-variant/80 font-medium leading-relaxed pt-1 cursor-default select-none">
              {job.descripcion}
            </p>
          )}
        </div>
        )}
      </div>
    </div>
  );
}
