"use client";

import { useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Plus, Trash2 } from "lucide-react";
import { usePayments } from "../hooks/use-payments";
import { useTransactions } from "../hooks/use-transactions";
import { CobroForm } from "./cobro-form";
import { cn } from "@/lib/utils";
import { Cobro, TransaccionCuentaCorriente } from "@/types";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { useConfirm } from "@/hooks/use-confirm";

interface PaymentsDashboardProps {
  jobId: string;
}

const columns: Column<TransaccionCuentaCorriente>[] = [
  { label: "Movimiento" },
  { label: "Monto", headerClassName: "text-right" },
];

export function PaymentsDashboard({ jobId }: PaymentsDashboardProps) {
  const {
    cobros,
    saldoPendiente,
    addCobro,
    updateCobro,
    removeCobro,
    isSaving,
  } = usePayments(jobId);

  const { transacciones, isLoading: isLoadingTransactions } = useTransactions(jobId);
  const [ConfirmDialog, confirm] = useConfirm();

  const [isAddingCobro, setIsAddingCobro] = useState(false);
  const [editingCobro, setEditingCobro] = useState<Cobro | null>(null);

  const handleSaveCobro = async (data: any) => {
    try {
      if (editingCobro) {
        await updateCobro(editingCobro.id, data);
        setEditingCobro(null);
      } else {
        await addCobro(data);
        setIsAddingCobro(false);
      }
    } catch {
      // Modal stays open; error is surfaced by the hook toast
    }
  };

  const handleDeleteEditingCobro = () => {
    if (!editingCobro) return;
    const cobroId = editingCobro.id;
    confirm({
      title: "Eliminar cobro",
      description: "¿Estás seguro de eliminar este cobro? Esta acción no se puede deshacer.",
      confirmText: "Eliminar",
      variant: "danger",
      action: async () => {
        await removeCobro(cobroId);
        setEditingCobro(null);
      },
    });
  };

  const summaryHint =
    saldoPendiente < 0
      ? "Saldo a favor"
      : `${cobros.length} ${cobros.length === 1 ? "cobro registrado" : "cobros registrados"}`;

  return (
    <div className="space-y-4 relative z-10">
      <div className="surface-section p-4 md:p-5 flex flex-col">
        <span className="text-xs font-medium text-on-surface-variant/70">
          Saldo pendiente
        </span>
        <span
          className={cn(
            "text-[28px] leading-none font-bold tracking-tight mt-1 tabular-nums",
            saldoPendiente <= 0 ? "text-primary" : "text-on-surface"
          )}
        >
          ${Math.max(0, saldoPendiente).toLocaleString("es-AR")}
        </span>
        <span className="text-xs font-medium text-on-surface-variant/60 mt-2">
          {summaryHint}
        </span>
      </div>

      {isLoadingTransactions ? (
        <div className="py-12 flex justify-center">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : transacciones.length === 0 ? (
        <div className="surface-section p-6 text-center space-y-4">
          <p className="text-sm font-medium text-on-surface-variant/60">
            No hay movimientos registrados
          </p>
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={() => setIsAddingCobro(true)}
            className="w-full"
          >
            <Plus className="w-4 h-4" aria-hidden="true" /> Registrar cobro
          </Button>
        </div>
      ) : (
        <>
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={() => setIsAddingCobro(true)}
            className="w-full"
          >
            <Plus className="w-4 h-4" aria-hidden="true" /> Registrar cobro
          </Button>

          <DataTable
            columns={columns}
            items={transacciones}
            keyExtractor={(t) => t.id}
            title="Cuenta Corriente"
            renderRow={(t) => {
              const isCargo = t.tipo === "cargo";
              const associatedCobro = t.referencia_cobro_id
                ? cobros.find((c) => c.id === t.referencia_cobro_id)
                : null;
              const dateLabel = format(new Date(t.fecha), "d MMM yyyy", { locale: es });
              const detailText = associatedCobro?.forma_pago
                ? `${dateLabel} · ${associatedCobro.forma_pago}`
                : dateLabel;

              return (
                <div
                  role={associatedCobro ? "button" : undefined}
                  tabIndex={associatedCobro ? 0 : undefined}
                  onClick={associatedCobro ? () => setEditingCobro(associatedCobro) : undefined}
                  onKeyDown={
                    associatedCobro
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setEditingCobro(associatedCobro);
                          }
                        }
                      : undefined
                  }
                  className={cn(
                    "px-3 py-2.5 md:px-4 md:py-3 flex items-center justify-between gap-3",
                    associatedCobro && "tap-surface md:hover:bg-primary/5 cursor-pointer"
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-bold text-on-surface truncate">
                      {t.concepto}
                    </p>
                    <p className="text-xs text-on-surface-variant/60 truncate mt-0.5">
                      {detailText}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "text-[14px] font-semibold tabular-nums shrink-0",
                      isCargo ? "text-on-surface" : "text-primary"
                    )}
                  >
                    {isCargo ? "+" : "-"}${t.monto.toLocaleString("es-AR")}
                  </span>
                </div>
              );
            }}
          />
        </>
      )}

      <Modal
        isOpen={isAddingCobro}
        onClose={() => setIsAddingCobro(false)}
        title="Registrar Cobro"
      >
        <CobroForm
          onSave={handleSaveCobro}
          onCancel={() => setIsAddingCobro(false)}
          isSaving={isSaving}
        />
      </Modal>

      <Modal
        isOpen={editingCobro !== null}
        onClose={() => setEditingCobro(null)}
        title="Editar Cobro"
      >
        {editingCobro && (
          <div className="space-y-4">
            <CobroForm
              initialData={editingCobro}
              onSave={handleSaveCobro}
              onCancel={() => setEditingCobro(null)}
              isSaving={isSaving}
            />
            <div className="pt-2 border-t border-outline-variant/15">
              <Button
                type="button"
                variant="danger"
                size="md"
                onClick={handleDeleteEditingCobro}
                disabled={isSaving}
                className="w-full"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" /> Eliminar cobro
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog />
    </div>
  );
}
