"use client";

import { useId, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChangePasswordModal({ isOpen, onClose }: ChangePasswordModalProps) {
  const { user, signIn, updatePassword } = useAuth();
  const baseId = useId();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const reset = () => {
    setCurrent("");
    setNext("");
    setConfirm("");
    setError("");
    setDone(false);
  };

  const handleClose = () => {
    if (loading) return;
    reset();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!user?.email) {
      setError("No se pudo identificar tu cuenta.");
      return;
    }
    if (next.length < 8) {
      setError("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (next !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    const { error: signInError } = await signIn(user.email, current);
    if (signInError) {
      setLoading(false);
      setError("La contraseña actual es incorrecta.");
      return;
    }

    const { error: updateError } = await updatePassword(next);
    setLoading(false);

    if (updateError) {
      setError(updateError);
      return;
    }
    setDone(true);
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Cambiar Contraseña" position="center">
      {done ? (
        <div className="flex flex-col items-center text-center space-y-4 py-6">
          <CheckCircle2 className="w-12 h-12 text-primary" strokeWidth={1.5} />
          <p className="text-sm font-medium text-on-surface-variant">
            Tu contraseña se actualizó correctamente.
          </p>
          <Button type="button" variant="primary" size="lg" onClick={handleClose} className="w-full">
            Listo
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 pt-2 pb-4">
          {error && (
            <div role="alert" className="bg-error-container text-on-error-container text-sm font-medium p-3 rounded-xl">
              {error}
            </div>
          )}

          <FormField label="Contraseña actual" htmlFor={`${baseId}-current`} required>
            <Input
              id={`${baseId}-current`}
              type="password"
              autoComplete="current-password"
              required
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              placeholder="••••••••"
              className="w-full"
            />
          </FormField>

          <FormField label="Nueva contraseña" htmlFor={`${baseId}-next`} required>
            <Input
              id={`${baseId}-next`}
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={next}
              onChange={(e) => setNext(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              className="w-full"
            />
          </FormField>

          <FormField label="Repetir nueva contraseña" htmlFor={`${baseId}-confirm`} required>
            <Input
              id={`${baseId}-confirm`}
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              className="w-full"
            />
          </FormField>

          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={handleClose}
              disabled={loading}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={!current || !next || !confirm}
              isLoading={loading}
              className="flex-1"
            >
              Actualizar contraseña
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
