"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Row } from "@/components/ui/row";
import { Lock } from "lucide-react";
import { SectionLabel } from "@/components/ui/section-label";
import { useConfirm } from "@/hooks/use-confirm";
import { ChangePasswordModal } from "./change-password-modal";

export function AccountActionsSection() {
  const router = useRouter();
  const { signOut } = useAuth();
  const [ConfirmDialog, confirm] = useConfirm();
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const handleLogout = async () => {
    confirm({
      title: "¿Cerrar sesión?",
      description: "¿Estás seguro que deseas cerrar sesión?",
      confirmText: "Cerrar sesión",
      variant: "danger",
      action: async () => {
        await signOut();
        router.push("/login");
        router.refresh();
      },
    });
  };

  return (
    <section>
      <SectionLabel label="Seguridad & Acciones" />
      <div className="bg-surface/80 rounded-xl shadow-sheet border border-outline-variant/20 overflow-hidden mb-6">
        <Row
          type="nav"
          icon={<Lock className="w-4 h-4 text-primary" strokeWidth={2} />}
          iconBg="bg-primary/10"
          label="Cambiar Contraseña"
          onClick={() => setPasswordModalOpen(true)}
        />
      </div>

      <div className="bg-surface/80 rounded-xl shadow-sheet border border-error/20 overflow-hidden">
        <Row type="destructive" label="Cerrar Sesión" onClick={handleLogout} />
      </div>

      <ConfirmDialog />
      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
    </section>
  );
}
