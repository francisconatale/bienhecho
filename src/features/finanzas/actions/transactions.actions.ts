"use server";

import { transactionsService } from "@/features/finanzas/services/transactions.service";

export const transactionsService_getByJobId: typeof transactionsService.getByJobId = async (...args) =>
  transactionsService.getByJobId(...args);
