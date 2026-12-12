import { TransaccionCuentaCorriente } from "@/types";
import { requireAuth } from "@/utils/supabase/require-auth";

export interface CreateAjusteManualDTO {
  clienteId: string;
  tipo: "cargo" | "abono";
  monto: number;
  concepto: string;
}

export const transaccionesService = {
  getByClientId: async (clientId: string): Promise<TransaccionCuentaCorriente[]> => {
    const { supabase, user } = await requireAuth();
    const { data, error } = await supabase.from("transacciones").select("*").eq("cliente_id", clientId).eq("user_id", user.id).order("fecha", { ascending: false });
    if (error) throw new Error(error.message);
    return data as TransaccionCuentaCorriente[];
  },

  create: async (txData: Omit<TransaccionCuentaCorriente, "id" | "created_at" | "user_id">): Promise<TransaccionCuentaCorriente> => {
    const { supabase, user } = await requireAuth();

    const { data, error } = await supabase
      .from("transacciones")
      .insert({ ...txData, user_id: user.id })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as TransaccionCuentaCorriente;
  },

  createAjusteManual: async (dto: CreateAjusteManualDTO): Promise<TransaccionCuentaCorriente> => {
    return transaccionesService.create({
      cliente_id: dto.clienteId,
      tipo: dto.tipo,
      monto: dto.monto,
      concepto: dto.concepto.trim(),
      fecha: new Date().toISOString().slice(0, 10),
      referencia_trabajo_id: null,
      referencia_cobro_id: null,
      origen: "manual",
    });
  },
};
