import {
  AjustesSectionFallback,
  AjustesShell,
} from "@/features/perfil/components/ajustes-shell";

export default function AjustesLoading() {
  return (
    <AjustesShell
      accountSlot={<AjustesSectionFallback />}
      preferencesSlot={<AjustesSectionFallback />}
      actionsSlot={<AjustesSectionFallback />}
    />
  );
}
