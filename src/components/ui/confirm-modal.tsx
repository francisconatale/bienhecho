"use client";

import { AlertTriangle, HelpCircle } from "lucide-react";
import { Modal } from "./modal";
import { Button } from "./button";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "primary";
  isLoading?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  variant = "danger",
  isLoading = false,
}: ConfirmModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      position="center"
      size="sm"
      footer={
        <div className="flex gap-3">
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={onClose}
            disabled={isLoading}
            className="shrink-0 whitespace-nowrap"
          >
            {cancelText}
          </Button>
          <Button
            type="button"
            variant={variant === "danger" ? "danger" : "primary"}
            size="md"
            isLoading={isLoading}
            onClick={() => {
              if (!isLoading) onConfirm();
            }}
            className={
              variant === "warning"
                ? "flex-1 whitespace-nowrap bg-warning text-on-primary md:hover:bg-warning/90"
                : "flex-1 whitespace-nowrap"
            }
          >
            {confirmText}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col items-center text-center pt-2 pb-4">
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${
            variant === "danger"
              ? "bg-error-container text-on-error-container"
              : variant === "warning"
                ? "bg-warning-container text-on-warning-container"
                : "bg-primary-container text-on-primary-container"
          }`}
        >
          {variant === "danger" || variant === "warning" ? (
            <AlertTriangle className="w-7 h-7" strokeWidth={2} />
          ) : (
            <HelpCircle className="w-7 h-7" strokeWidth={2} />
          )}
        </div>

        <p className="text-sm text-on-surface-variant leading-relaxed">
          {description}
        </p>
      </div>
    </Modal>
  );
}
