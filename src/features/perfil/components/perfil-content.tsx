"use client";

import { Suspense } from "react";
import { AuroraBackground } from "@/components/ui/aurora-background";
import Link from "next/link";
import { ProfilePicture } from "./profile-picture";
import { ProfileForm } from "./profile-form";

function ProfileFallback() {
  return (
    <div className="space-y-6">
      <div className="flex justify-center">
        <div className="w-24 h-24 rounded-full bg-outline-variant/10 animate-pulse" />
      </div>
      <div className="space-y-4">
        {[1, 2, 3].map((_, i) => (
          <div key={i} className="space-y-1.5">
            <div className="w-24 h-3 bg-outline-variant/10 rounded animate-pulse" />
            <div className="w-full h-10 bg-outline-variant/10 rounded-lg animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function EditarPerfilContent() {
  return (
    <div className="relative w-full min-h-screen">
      <AuroraBackground preset="perfil" />

      <main className="relative flex-1 px-5 md:px-8 lg:px-12 pt-14 pb-32 max-w-7xl mx-auto w-full space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/ajustes"
            className="text-on-surface-variant font-medium hover:text-on-surface transition-colors pb-1 text-[15px] select-none"
          >
            Cancelar
          </Link>
          <h1 className="text-[20px] leading-tight font-bold text-on-surface tracking-tight absolute left-1/2 -translate-x-1/2">
            Editar Perfil
          </h1>
          <button
            type="submit"
            form="profile-form"
            className="text-primary font-semibold hover:opacity-80 transition-opacity pb-1 text-[15px] select-none"
          >
            Guardar
          </button>
        </div>

        <Suspense fallback={<ProfileFallback />}>
          <div className="mt-8">
            <div className="bg-surface border border-outline-variant/20 rounded-[32px] p-8 shadow-sm">
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-on-surface">General</h2>
                  <p className="text-on-surface-variant mb-6">Administra tus datos personales y de la empresa.</p>
                </div>

                <div className="max-w-2xl">
                  <ProfilePicture />
                </div>

                <div className="max-w-2xl">
                  <ProfileForm />
                </div>
              </div>
            </div>
          </div>
        </Suspense>
      </main>
    </div>
  );
}
