"use client";

import { useEffect } from "react";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useProfile } from "@/features/perfil/hooks/use-profile";
import { useAuth } from "@/contexts/auth-context";
import { profileService_upsert } from "@/features/perfil/actions/profile.actions";
import { UpdateProfileSchema, type UpdateProfileDto } from "@/features/perfil/schemas";

export function ProfileForm() {
  const { profile, isLoading } = useProfile();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const displayName = profile?.nombre || user?.user_metadata?.full_name || "Prestador de Servicios";
  const email = user?.email || "";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(UpdateProfileSchema),
    defaultValues: {
      nombre: displayName,
      cuit: profile?.cuit || "",
      matricula: profile?.matricula || "",
      rubro: profile?.rubro || "",
      direccion: profile?.direccion || "",
    },
  });

  useEffect(() => {
    if (profile) {
      reset({
        nombre: profile.nombre || user?.user_metadata?.full_name || "Prestador de Servicios",
        cuit: profile.cuit || "",
        matricula: profile.matricula || "",
        rubro: profile.rubro || "",
        direccion: profile.direccion || "",
      });
    }
  }, [profile, user?.user_metadata?.full_name, reset]);

  const mutation = useMutation({
    mutationFn: async (data: UpdateProfileDto) => {
      await profileService_upsert(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (err) => {
      console.error(err);
    },
  });

  const onSubmit = (data: UpdateProfileDto) => {
    mutation.mutate(data);
  };

  if (isLoading) {
    return (
      <section className="animate-pulse space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-[72px] bg-surface-variant/20 rounded-xl" />
          <div className="h-[72px] bg-surface-variant/20 rounded-xl" />
          <div className="h-[72px] bg-surface-variant/20 rounded-xl" />
          <div className="h-[72px] bg-surface-variant/20 rounded-xl" />
        </div>
      </section>
    );
  }

  return (
    <form id="profile-form" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField label="Nombre" htmlFor="profile-nombre" required error={errors.nombre?.message}>
          <Input
            id="profile-nombre"
            type="text"
            {...register("nombre")}
            autoComplete="name"
            error={!!errors.nombre}
            className="w-full bg-surface-container border-outline-variant/30"
          />
        </FormField>
        <FormField label="Correo" htmlFor="profile-email">
          <Input
            id="profile-email"
            type="email"
            defaultValue={email}
            disabled
            autoComplete="email"
            className="w-full bg-surface-container/50 border-outline-variant/20 text-on-surface-variant cursor-not-allowed"
          />
        </FormField>
        <FormField label="CUIT" htmlFor="profile-cuit">
          <Input
            id="profile-cuit"
            type="text"
            {...register("cuit")}
            placeholder="Opcional"
            className="w-full bg-surface-container border-outline-variant/30"
          />
        </FormField>
        <FormField label="Número de Matrícula" htmlFor="profile-matricula">
          <Input
            id="profile-matricula"
            type="text"
            {...register("matricula")}
            placeholder="Opcional"
            className="w-full bg-surface-container border-outline-variant/30"
          />
        </FormField>
        <FormField label="Rubro" htmlFor="profile-rubro">
          <Input
            id="profile-rubro"
            type="text"
            {...register("rubro")}
            placeholder="Tu rubro de trabajo"
            className="w-full bg-surface-container border-outline-variant/30"
          />
        </FormField>
        <FormField label="Dirección para la factura" htmlFor="profile-direccion" className="md:col-span-2">
          <Input
            id="profile-direccion"
            type="text"
            {...register("direccion")}
            placeholder="Ej: Av. Corrientes 1234, CABA"
            autoComplete="street-address"
            className="w-full bg-surface-container border-outline-variant/30"
          />
        </FormField>
      </div>
      <p className="mt-4 text-sm text-on-surface-variant/80 font-medium">
        Estos detalles serán visibles en los presupuestos que generes.{" "}
        {mutation.isPending && <span className="text-primary animate-pulse ml-2">Guardando...</span>}
      </p>
    </form>
  );
}
