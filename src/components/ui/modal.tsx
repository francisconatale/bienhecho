"use client";

import { X } from "lucide-react";
import { useCallback, useRef } from "react";
import {
  Button as AriaButton,
  Dialog,
  Heading,
  Modal as AriaModal,
  ModalOverlay,
} from "react-aria-components";
import { useBottomSheet } from "@/hooks/use-bottom-sheet";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  ariaLabel?: string;
  children: React.ReactNode;
  position?: "auto" | "center";
  size?: "sm" | "md" | "lg";
  footer?: React.ReactNode;
}

const SIZE_CLASSES = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
} as const;

const SM_SIZE_CLASSES = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
} as const;

export function Modal({
  isOpen,
  onClose,
  title,
  ariaLabel,
  children,
  position = "auto",
  size = "md",
  footer,
}: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  const { sheetRef, isClosing, isMobile, grabProps, playExit } = useBottomSheet({
    onDismiss: onClose,
    overlayRef,
    enabled: isOpen && position === "auto",
  });

  const isSheet = isOpen && position === "auto" && isMobile;

  const requestClose = useCallback(() => {
    if (isClosing) return;
    if (isSheet) playExit(onClose);
    else onClose();
  }, [isClosing, isSheet, playExit, onClose]);

  const sheetClasses =
    position === "center"
      ? `rounded-3xl border border-outline-variant/15 animate-in fade-in zoom-in-95 duration-200 ${SIZE_CLASSES[size]} max-h-[85vh] m-4 sm:m-0`
      : isSheet
        ? "rounded-t-[28px] rounded-b-none border-t border-outline-variant/15" +
          (isClosing ? " pointer-events-none" : "")
        : `rounded-t-[28px] rounded-b-none sm:rounded-3xl border-t sm:border border-outline-variant/15 animate-in fade-in-0 slide-in-from-bottom-[100%] sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-300 sm:duration-200 ${SM_SIZE_CLASSES[size]} sm:max-h-[85vh]`;

  return (
    <ModalOverlay
      ref={overlayRef}
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) requestClose();
      }}
      isDismissable
      className={`fixed inset-0 z-[100] flex bg-black/40 ${
        position === "center" ? "items-center" : "items-end sm:items-center"
      } justify-center sm:p-6 transition-opacity duration-[200ms]`}
    >
      <AriaModal
        ref={sheetRef}
        className={
          "relative w-full max-h-[95dvh] bg-surface flex flex-col outline-none overflow-hidden " +
          sheetClasses
        }
      >
        <Dialog className="flex flex-col max-h-[95dvh] outline-none">
          {position !== "center" && (
            <div
              {...(isSheet ? grabProps : {})}
              className={`w-full flex justify-center pt-3 pb-1 sm:hidden shrink-0 ${
                isSheet ? "cursor-grab active:cursor-grabbing touch-none select-none" : ""
              }`}
            >
              <div className="w-10 h-1.5 rounded-full bg-outline-variant/30" />
            </div>
          )}

          <div
            className={`flex items-center px-5 sm:px-6 shrink-0 ${
              title
                ? `justify-between pb-2 ${position === "center" ? "pt-6" : "pt-3 sm:pt-6"}`
                : `justify-end pb-0 ${position === "center" ? "pt-4" : "pt-1 sm:pt-4"}`
            }`}
          >
            <Heading
              slot="title"
              className={title ? "text-heading text-on-surface" : "sr-only"}
            >
              {title || ariaLabel || "Diálogo"}
            </Heading>
            <AriaButton
              onPress={requestClose}
              aria-label="Cerrar"
              className="p-2 -mr-2 rounded-full md:hover:bg-outline-variant/10 tap-press focus-ring text-on-surface-variant md:hover:text-on-surface hit-padding bg-surface/50 sm:bg-transparent"
            >
              <X className="w-5 h-5" />
            </AriaButton>
          </div>

          <div
            className={`px-5 sm:px-6 pt-2 overflow-y-auto custom-scrollbar flex-1 ${
              footer
                ? "pb-4"
                : "pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6"
            }`}
          >
            {children}
          </div>
          {footer && (
            <div className="shrink-0 border-t border-outline-variant/10 px-5 sm:px-6 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4 bg-surface">
              {footer}
            </div>
          )}
        </Dialog>
      </AriaModal>
    </ModalOverlay>
  );
}
