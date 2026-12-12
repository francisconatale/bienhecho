import { z } from "zod";

export const UpdateProfileSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  rubro: z.string().trim().optional().default(""),
  matricula: z.string().trim().optional().default(""),
  cuit: z.string().trim().optional().default(""),
  direccion: z.string().trim().optional().default(""),
});

export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>;
