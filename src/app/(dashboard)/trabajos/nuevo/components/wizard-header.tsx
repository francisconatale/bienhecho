"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { NavBar } from "@/components/ui/nav-bar";

export function WizardHeader() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectId = searchParams.get("clienteId");

  return (
    <NavBar
      title="Nuevo Trabajo"
      subtitle="Respondé paso a paso para crear un nuevo trabajo."
      backLabel="Volver"
      onBack={() =>
        router.push(preselectId ? `/clientes?clienteId=${preselectId}` : "/trabajos")
      }
    />
  );
}
