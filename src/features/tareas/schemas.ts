import { z } from "zod";

export const TaskSchema = z.object({
  id: z.string(),
  user_id: z.string().uuid().optional(),
  trabajo_id: z.string(),
  descripcion: z.string().min(1, "La descripción es obligatoria"),
  cantidad: z.number().min(0.01).optional(),
  precio_unitario: z.number().min(0).optional(),
  precio: z.number().nullable(),
  completada: z.boolean(),
  fecha_vencimiento: z.string().optional(),
  orden: z.number().int(),
});

export const TaskPhotoSchema = z.object({
  id: z.string(),
  user_id: z.string().uuid().optional(),
  tarea_id: z.string(),
  url: z.string().url(),
  descripcion: z.string(),
  orden: z.number().int(),
  created_at: z.string(),
});

export const MaterialSchema = z.object({
  id: z.string(),
  user_id: z.string().uuid().optional(),
  trabajo_id: z.string(),
  nombre_material: z.string().min(1),
  cantidad: z.number().min(0.01),
  precio_unitario: z.number().min(0),
  subtotal: z.number().min(0),
  comprado: z.boolean(),
  created_at: z.string(),
});

export type Task = z.infer<typeof TaskSchema>;
export type TaskPhoto = z.infer<typeof TaskPhotoSchema>;
export type Material = z.infer<typeof MaterialSchema>;
