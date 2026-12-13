import { useState, useCallback, useRef } from "react";
import { ConfirmModal } from "@/components/ui/confirm-modal";

interface ConfirmOptions {
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "primary";
  action?: () => Promise<void> | void;
}

export function useConfirm() {
  const [promise, setPromise] = useState<{ resolve: (value: boolean) => void } | null>(null);
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const confirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setOptions(opts);
      setPromise({ resolve });
    });
  }, []);

  const handleClose = useCallback(() => {
    if (promise) {
      promise.resolve(false);
      setPromise(null);
      setOptions(null);
    }
  }, [promise]);

  const handleConfirm = useCallback(async () => {
    if (options?.action) {
      setIsLoading(true);
      try {
        await options.action();
      } finally {
        setIsLoading(false);
        if (promise) {
          promise.resolve(true);
          setPromise(null);
          setOptions(null);
        }
      }
    } else if (promise) {
      promise.resolve(true);
      setPromise(null);
      setOptions(null);
    }
  }, [options, promise]);

  const stateRef = useRef({
    options,
    isOpen: promise !== null,
    isLoading,
    handleClose,
    handleConfirm,
  });
  stateRef.current = {
    options,
    isOpen: promise !== null,
    isLoading,
    handleClose,
    handleConfirm,
  };

  // Keep a stable component identity so parent re-renders never unmount the open modal.
  const ConfirmDialog = useCallback(() => {
    const current = stateRef.current;
    if (!current.options) return null;
    return (
      <ConfirmModal
        isOpen={current.isOpen}
        onClose={current.handleClose}
        onConfirm={current.handleConfirm}
        title={current.options.title}
        description={current.options.description}
        confirmText={current.options.confirmText}
        cancelText={current.options.cancelText}
        variant={current.options.variant}
        isLoading={current.isLoading}
      />
    );
  }, []);

  return [ConfirmDialog, confirm] as const;
}
