import { z } from "zod";

export const TransaccionTipoSchema = z.enum(["cargo", "abono"]);
export const TransaccionOrigenSchema = z.enum(["automático", "manual"]);

export const CobroSchema = z.object({
  id: z.string(),
  user_id: z.string().uuid().optional(),
  trabajo_id: z.string(),
  monto_cobrado: z.number().min(0.01),
  fecha_cobro: z.string(),
  forma_pago: z.string().optional(),
  notas: z.string().optional(),
  created_at: z.string(),
});

export const TransaccionCuentaCorrienteSchema = z.object({
  id: z.string(),
  user_id: z.string().uuid().optional(),
  cliente_id: z.string(),
  tipo: TransaccionTipoSchema,
  monto: z.number().min(0.01),
  concepto: z.string().min(1),
  fecha: z.string(),
  referencia_trabajo_id: z.string().nullable(),
  referencia_cobro_id: z.string().nullable(),
  origen: TransaccionOrigenSchema,
  created_at: z.string(),
});

export type TransaccionTipo = z.infer<typeof TransaccionTipoSchema>;
export type TransaccionOrigen = z.infer<typeof TransaccionOrigenSchema>;
export type Cobro = z.infer<typeof CobroSchema>;
export type TransaccionCuentaCorriente = z.infer<typeof TransaccionCuentaCorrienteSchema>;
