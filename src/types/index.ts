import { z } from "zod";
import {
  ClientSchema,
  JobSchema,
  TaskSchema,
  TaskPhotoSchema,
  MaterialSchema,
  CobroSchema,
  TransaccionCuentaCorrienteSchema,
} from "@/lib/schemas";

// --- Tipos inferidos desde Zod ---

export type Client = z.infer<typeof ClientSchema>;
export type Job = z.infer<typeof JobSchema>;
export type Task = z.infer<typeof TaskSchema>;
export type TaskPhoto = z.infer<typeof TaskPhotoSchema>;
export type Material = z.infer<typeof MaterialSchema>;
export type Cobro = z.infer<typeof CobroSchema>;
export type TransaccionCuentaCorriente = z.infer<typeof TransaccionCuentaCorrienteSchema>;
