"use client";

import { useEffect } from "react";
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
        <div>
          <label className="block text-sm font-semibold text-on-surface mb-2">Nombre</label>
          <input
            type="text"
            {...register("nombre")}
            autoComplete="name"
            className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
          {errors.nombre && (
            <p className="mt-1 text-xs text-red-500 font-medium">{errors.nombre.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-semibold text-on-surface mb-2">Correo</label>
          <input
            type="email"
            defaultValue={email}
            disabled
            autoComplete="email"
            className="w-full bg-surface-container/50 border border-outline-variant/20 rounded-xl px-4 py-3 text-on-surface-variant cursor-not-allowed focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-on-surface mb-2">CUIT</label>
          <input
            type="text"
            {...register("cuit")}
            placeholder="Opcional"
            className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-on-surface mb-2">Número de Matrícula</label>
          <input
            type="text"
            {...register("matricula")}
            placeholder="Opcional"
            className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-on-surface mb-2">Rubro</label>
          <input
            type="text"
            {...register("rubro")}
            placeholder="Tu rubro de trabajo"
            className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-on-surface mb-2">Dirección para la factura</label>
          <input
            type="text"
            {...register("direccion")}
            placeholder="Ej: Av. Corrientes 1234, CABA"
            autoComplete="street-address"
            className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
      </div>
      <p className="mt-4 text-sm text-on-surface-variant/80 font-medium">
        Estos detalles serán visibles en los presupuestos que generes.{" "}
        {mutation.isPending && <span className="text-primary animate-pulse ml-2">Guardando...</span>}
      </p>
    </form>
  );
}
