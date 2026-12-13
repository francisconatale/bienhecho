"use client";

import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

export function EmitPdfDialog({
  show,
  onClose,
  generatingAction,
  onGuardar,
  onEmitir,
}: {
  show: boolean;
  onClose: () => void;
  generatingAction: "guardar" | "emitir" | null;
  onGuardar: () => void;
  onEmitir: () => void;
}) {
  return (
    <Modal
      isOpen={show}
      onClose={onClose}
      title="¿Emitir presupuesto?"
      position="center"
      size="sm"
      footer={
        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={onGuardar}
            disabled={generatingAction !== null}
            isLoading={generatingAction === "guardar"}
            className="flex-1"
          >
            Solo guardar PDF
          </Button>
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={onEmitir}
            disabled={generatingAction !== null}
            isLoading={generatingAction === "emitir"}
            className="flex-1 shadow-primary-glow"
          >
            Emitir
          </Button>
        </div>
      }
    >
      <p className="text-body text-on-surface-variant pb-4 leading-relaxed">
        Vas a generar el PDF del presupuesto para este trabajo. ¿Querés emitirlo formalmente o solo guardar el PDF?
      </p>
    </Modal>
  );
}
