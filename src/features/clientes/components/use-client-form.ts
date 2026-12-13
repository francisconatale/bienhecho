"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clientsService_createFromForm, clientsService_updateFromForm } from "@/features/clientes/actions/clients.actions";
import type { SaveClientDTO } from "@/features/clientes/services/clients.service";
import { Client } from "@/types";
import { useEffect, useState } from "react";

const clientSchema = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  telefono: z.string().optional().or(z.literal("")),
  direccion: z.string().optional().or(z.literal("")),
});

export type ClientFormValues = z.infer<typeof clientSchema>;

export function useClientForm(
  initialClient?: Client | null,
  onSuccess?: (clientId: string) => void
) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: clientsService_createFromForm,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clients"] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: SaveClientDTO }) =>
      clientsService_updateFromForm(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clients"] }),
  });

  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      nombre: initialClient?.nombre || "",
      email: initialClient?.email || "",
      telefono: initialClient?.telefono || "",
      direccion: initialClient?.direccion || "",
    },
  });

  useEffect(() => {
    form.reset({
      nombre: initialClient?.nombre || "",
      email: initialClient?.email || "",
      telefono: initialClient?.telefono || "",
      direccion: initialClient?.direccion || "",
    });
  }, [initialClient, form]);

  const onSubmit = async (data: ClientFormValues) => {
    setSubmitError(null);
    try {
      if (initialClient) {
        await updateMutation.mutateAsync({
          id: initialClient.id,
          data,
        });
        if (onSuccess) {
          onSuccess(initialClient.id);
        } else {
          router.push("/clientes");
        }
      } else {
        const newClient = await createMutation.mutateAsync(data);
        if (onSuccess) {
          onSuccess(newClient.id);
        } else {
          router.push("/clientes");
        }
      }
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "No se pudo guardar el cliente"
      );
    }
  };

  return {
    form,
    onSubmit: form.handleSubmit(onSubmit),
    submitError,
    isLoading: form.formState.isSubmitting || createMutation.isPending || updateMutation.isPending,
  };
}
