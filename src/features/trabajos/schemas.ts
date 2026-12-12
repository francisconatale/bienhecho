import { z } from "zod";
import { ClientSchema } from "@/features/clientes/schemas";

export const JobStatusSchema = z.enum(["borrador", "presupuestado", "pagado"]);

export const JobSchema = z.object({
  id: z.string(),
  user_id: z.string().uuid().optional(),
  cliente_id: z.string(),
  titulo: z.string().min(1, "El título es obligatorio"),
  direccion: z.string().min(1, "La dirección es obligatoria"),
  descripcion: z.string().optional(),
  presupuesto: z.number().min(0),
  total_estimado: z.number().min(0).default(0),
  total_cobrado: z.number().min(0).default(0),
  saldo_pendiente: z.number().default(0),
  estado: JobStatusSchema,
  fecha_inicio: z.string().optional(),
  fecha_fin_estimada: z.string().optional(),
  created_at: z.string(),
  clientes: ClientSchema.nullable().optional(),
});

export type JobStatus = z.infer<typeof JobStatusSchema>;
export type Job = z.infer<typeof JobSchema>;
