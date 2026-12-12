"use server";

import { transaccionesService } from "@/features/finanzas/services/transacciones.service";

export const transaccionesService_getByClientId: typeof transaccionesService.getByClientId = async (...args) =>
  transaccionesService.getByClientId(...args);

export const transaccionesService_createAjusteManual: typeof transaccionesService.createAjusteManual = async (...args) =>
  transaccionesService.createAjusteManual(...args);
