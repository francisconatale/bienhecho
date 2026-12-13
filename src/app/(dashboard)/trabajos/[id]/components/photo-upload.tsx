"use client";

import { useEffect, useId, useRef, useState } from "react";
import { X, Camera } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";

interface PhotoUploadProps {
  tareaId: string;
  onSave: (photo: { tareaId: string; file: File; descripcion: string; orden: number }) => Promise<void> | void;
  onCancel: () => void;
  isSaving?: boolean;
}

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

export function PhotoUpload({ tareaId, onSave, onCancel, isSaving = false }: PhotoUploadProps) {
  const baseId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [descripcion, setDescripcion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) {
        onCancel();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSaving, onCancel]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!ALLOWED_TYPES.includes(selected.type)) {
      setError("Solo se permiten archivos jpg, png o webp");
      return;
    }

    const extension = selected.name.toLowerCase().match(/\.[^.]+$/)?.[0];
    if (!extension || !ALLOWED_EXTENSIONS.includes(extension)) {
      setError("Extensión de archivo no válida");
      return;
    }

    if (selected.size > MAX_SIZE) {
      setError("La imagen no puede superar 5MB");
      return;
    }

    setError(null);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleSave = async () => {
    if (!file || isSaving) return;
    setError(null);
    try {
      await onSave({
        tareaId,
        file,
        descripcion,
        orden: 0,
      });
      onCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo subir la foto");
    }
  };

  return (
    <div className="bg-surface rounded-2xl p-4 border border-primary/20 shadow-card space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-primary">
          Agregar foto
        </span>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cerrar"
          className="p-1 rounded-lg hover:bg-on-surface/5 text-on-surface-variant tap-press focus-ring"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      {!preview ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-8 border-2 border-dashed border-outline-variant/25 rounded-xl flex flex-col items-center gap-2 hover:border-primary/40 tap-surface focus-ring cursor-pointer"
        >
          <Camera className="w-8 h-8 text-on-surface-variant/40" />
          <span className="text-xs font-medium text-on-surface-variant/70">
            Seleccionar imagen
          </span>
        </button>
      ) : (
        <div className="space-y-3">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-40 object-cover rounded-xl"
          />
          <FormField label="Descripción" htmlFor={`${baseId}-desc`}>
            <Textarea
              id={`${baseId}-desc`}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Descripción de la foto..."
              rows={2}
              maxLength={500}
            />
          </FormField>
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs font-semibold text-error">{error}</p>
      )}

      <div className="flex gap-2 pt-1">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSaving}
          className="flex-1"
        >
          Cancelar
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={() => void handleSave()}
          disabled={!file || isSaving}
          isLoading={isSaving}
          className="flex-1"
        >
          {isSaving ? "Guardando..." : "Guardar"}
        </Button>
      </div>
    </div>
  );
}
