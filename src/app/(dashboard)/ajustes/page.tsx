import type { Metadata } from "next";
import { AccountSection } from "@/features/perfil/components/account-section";
import { PreferencesSection } from "@/features/perfil/components/preferences-section";
import { AccountActionsSection } from "@/features/perfil/components/account-actions-section";
import { AjustesShell } from "@/features/perfil/components/ajustes-shell";

export const metadata: Metadata = {
  title: "Ajustes",
  description: "Configurá tu cuenta y preferencias",
};

export default function AjustesPage() {
  return (
    <AjustesShell
      accountSlot={<AccountSection />}
      preferencesSlot={<PreferencesSection />}
      actionsSlot={<AccountActionsSection />}
    />
  );
}
