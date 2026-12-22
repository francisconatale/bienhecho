import { Cobro } from "@/types";
import { requireAuth } from "@/utils/supabase/require-auth";

interface TransaccionCobroRow {
  id: string;
  referencia_trabajo_id: string | null;
  monto: number;
  fecha: string;
  forma_pago: string | null;
  notas: string | null;
  created_at: string;
  user_id: string | null;
}

function mapRowToCobro(row: TransaccionCobroRow): Cobro {
  return {
    id: row.id,
    trabajo_id: row.referencia_trabajo_id ?? "",
    monto_cobrado: Number(row.monto),
    fecha_cobro: row.fecha,
    forma_pago: row.forma_pago ?? undefined,
    notas: row.notas ?? undefined,
    created_at: row.created_at,
    user_id: row.user_id ?? undefined,
  };
}

export const cobrosService = {
  getByJobId: async (jobId: string): Promise<Cobro[]> => {
    const { supabase, user } = await requireAuth();
    const { data, error } = await supabase
      .from("transacciones")
      .select("id, referencia_trabajo_id, monto, fecha, forma_pago, notas, created_at, user_id")
      .eq("referencia_trabajo_id", jobId)
      .eq("user_id", user.id)
      .eq("tipo", "abono")
      .eq("es_cobro", true)
      .order("fecha", { ascending: false });
    if (error) throw new Error(error.message);
    return (data as TransaccionCobroRow[]).map(mapRowToCobro);
  },

  create: async (cobroData: Omit<Cobro, "id" | "created_at" | "user_id">): Promise<Cobro> => {
    const { supabase, user } = await requireAuth();

    const { data: trabajo, error: trabajoError } = await supabase
      .from("trabajos")
      .select("cliente_id, titulo")
      .eq("id", cobroData.trabajo_id)
      .eq("user_id", user.id)
      .single();
    if (trabajoError || !trabajo) {
      throw new Error(trabajoError?.message ?? "Trabajo no encontrado");
    }

    const { data, error } = await supabase
      .from("transacciones")
      .insert({
        user_id: user.id,
        cliente_id: trabajo.cliente_id,
        tipo: "abono",
        es_cobro: true,
        origen: "automático",
        monto: cobroData.monto_cobrado,
        concepto: `Cobro registrado: ${trabajo.titulo}`,
        fecha: cobroData.fecha_cobro,
        forma_pago: cobroData.forma_pago ?? null,
        notas: cobroData.notas ?? null,
        referencia_trabajo_id: cobroData.trabajo_id,
      })
      .select("id, referencia_trabajo_id, monto, fecha, forma_pago, notas, created_at, user_id")
      .single();
    if (error) throw new Error(error.message);
    return mapRowToCobro(data as TransaccionCobroRow);
  },

  update: async (id: string, cobroData: Partial<Cobro>): Promise<Cobro> => {
    const { supabase, user } = await requireAuth();
    const updatePayload: Record<string, unknown> = {};
    if (cobroData.monto_cobrado !== undefined) updatePayload.monto = cobroData.monto_cobrado;
    if (cobroData.fecha_cobro !== undefined) updatePayload.fecha = cobroData.fecha_cobro;
    if (cobroData.forma_pago !== undefined) updatePayload.forma_pago = cobroData.forma_pago;
    if (cobroData.notas !== undefined) updatePayload.notas = cobroData.notas;

    const { data, error } = await supabase
      .from("transacciones")
      .update(updatePayload)
      .eq("id", id)
      .eq("user_id", user.id)
      .eq("tipo", "abono")
      .eq("es_cobro", true)
      .select("id, referencia_trabajo_id, monto, fecha, forma_pago, notas, created_at, user_id")
      .single();
    if (error) throw new Error(error.message);
    return mapRowToCobro(data as TransaccionCobroRow);
  },

  delete: async (id: string): Promise<void> => {
    const { supabase, user } = await requireAuth();
    const { error } = await supabase
      .from("transacciones")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .eq("tipo", "abono")
      .eq("es_cobro", true);
    if (error) throw new Error(error.message);
  },
};
