import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountSection } from "@/features/perfil/components/account-section";
import { PreferencesSection } from "@/features/perfil/components/preferences-section";
import { AccountActionsSection } from "@/features/perfil/components/account-actions-section";
import {
  AjustesSectionFallback,
  AjustesShell,
} from "@/features/perfil/components/ajustes-shell";
import { profileService_get } from "@/features/perfil/actions/profile.actions";
import { requireAuth } from "@/utils/supabase/require-auth";

export const metadata: Metadata = {
  title: "Ajustes",
  description: "Configurá tu cuenta y preferencias",
};

async function AccountSectionData() {
  const [profile, { user }] = await Promise.all([
    profileService_get(),
    requireAuth(),
  ]);

  return <AccountSection initialData={profile} email={user.email} />;
}

export default function AjustesPage() {
  return (
    <AjustesShell
      accountSlot={
        <Suspense fallback={<AjustesSectionFallback />}>
          <AccountSectionData />
        </Suspense>
      }
      preferencesSlot={
        <Suspense fallback={<AjustesSectionFallback />}>
          <PreferencesSection />
        </Suspense>
      }
      actionsSlot={
        <Suspense fallback={<AjustesSectionFallback />}>
          <AccountActionsSection />
        </Suspense>
      }
    />
  );
}
