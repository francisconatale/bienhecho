"use client";

import { useId } from "react";
import { Client } from "@/types";
import { useClientForm } from "./use-client-form";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";

interface ClientFormProps {
  initialClient?: Client;
  onSuccess?: (clientId: string) => void;
  onCancel?: () => void;
}

export function ClientForm({ initialClient, onSuccess, onCancel }: ClientFormProps) {
  const baseId = useId();
  const { form, onSubmit, submitError, isLoading } = useClientForm(initialClient, onSuccess);
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <form onSubmit={onSubmit} className="space-y-4 pb-2">
      {submitError && (
        <p role="alert" className="text-xs font-semibold text-error bg-error-container/60 px-3 py-2 rounded-xl">
          {submitError}
        </p>
      )}

      <FormField
        label="Nombre / Empresa"
        htmlFor={`${baseId}-nombre`}
        required
        error={errors.nombre?.message}
        errorId={`${baseId}-nombre-error`}
      >
        <Input
          id={`${baseId}-nombre`}
          type="text"
          {...register("nombre")}
          placeholder="Ej. Acme Corp o María Gómez"
          aria-invalid={!!errors.nombre}
          aria-describedby={errors.nombre ? `${baseId}-nombre-error` : undefined}
          error={!!errors.nombre}
          className="w-full"
        />
      </FormField>

      <FormField
        label="Email"
        htmlFor={`${baseId}-email`}
        error={errors.email?.message}
        errorId={`${baseId}-email-error`}
      >
        <Input
          id={`${baseId}-email`}
          type="email"
          {...register("email")}
          placeholder="cliente@ejemplo.com"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? `${baseId}-email-error` : undefined}
          error={!!errors.email}
          className="w-full"
        />
      </FormField>

      <FormField label="Teléfono" htmlFor={`${baseId}-telefono`}>
        <Input
          id={`${baseId}-telefono`}
          type="tel"
          {...register("telefono")}
          placeholder="+54 11 ..."
          className="w-full"
        />
      </FormField>

      <FormField label="Dirección" htmlFor={`${baseId}-direccion`}>
        <Input
          id={`${baseId}-direccion`}
          type="text"
          {...register("direccion")}
          placeholder="Av. Corrientes 1234"
          className="w-full"
        />
      </FormField>

      <div className="flex gap-2 pt-2">
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1"
          >
            Cancelar
          </Button>
        )}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isLoading}
          isLoading={isLoading}
          className="flex-1"
        >
          {isLoading
            ? initialClient ? "Guardando..." : "Creando..."
            : initialClient ? "Guardar" : "Crear Cliente"}
        </Button>
      </div>
    </form>
  );
}
