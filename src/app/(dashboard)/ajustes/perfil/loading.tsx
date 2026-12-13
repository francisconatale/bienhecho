import { NavBar } from "@/components/ui/nav-bar";

export default function EditarPerfilLoading() {
  return (
    <div className="relative w-full min-h-screen bg-transparent">
      <NavBar title="Editar Perfil" backLabel="Ajustes" />
      <div className="flex-1 w-full max-w-2xl mx-auto px-4 md:px-10 py-6 space-y-6">
        <div className="h-24 w-24 rounded-full surface-section animate-pulse mx-auto" />
        <div className="h-72 surface-section animate-pulse" />
      </div>
    </div>
  );
}
